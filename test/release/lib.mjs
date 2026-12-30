/* shared helpers for the release checks */
import { createRequire } from 'module'; import fs from 'fs'; import os from 'os'; import path from 'path'; import {fileURLToPath} from 'url';
/* paths: this machine's defaults, or SB_ROOT / SB_OUT / SB_TOOLS (CI sets them; the repo's own node_modules when /opt/npm-tools is absent) */
export const ROOT=process.env.SB_ROOT||path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
export const TOOLS=process.env.SB_TOOLS||(fs.existsSync('/opt/npm-tools/node_modules')?'/opt/npm-tools/':ROOT+'/');
/* SB_ENGINE=webkit runs the same checks in Safari's engine (GitHub only: this container has Chromium alone) */
export const ENGINE=process.env.SB_ENGINE||'chromium';
/* where a file of a test package is: in the tools folder, else in this checkout's own node_modules (or a folder above it). In neither, the check that needs
   it says so in plain words: the machine lacks a package, the app is not at fault */
export function toolFile(file){for(const d of [TOOLS,ROOT+'/'])try{return createRequire(d).resolve(file)}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e}
  const p=file.split('/')[0];throw new Error(`NOT TESTED, this machine is not set up for it: the test package "${p}" is not installed in ${TOOLS} or in ${ROOT}. It is in package.json: run npm ci, or set SB_TOOLS to a folder that has it. Nothing is known to be wrong with the app`)}
const require=createRequire(TOOLS);const PW=require('playwright');export const { devices } = PW;export const chromium=PW[ENGINE];
/* as build.js decides it: the shared outputs folder only for the main checkout, else the checkout's own out/ */
const MAIN_CHECKOUT=(()=>{try{return fs.statSync(path.join(ROOT,'.git')).isDirectory()}catch(e){return false}})();
export const OUT=process.env.SB_OUT||(MAIN_CHECKOUT&&fs.existsSync('/mnt/user-data/outputs')?'/mnt/user-data/outputs':path.join(ROOT,'out'));
/* the app's source: src/app/NNN-name.js joined in order (build.js does the same) */
export const appSource=()=>{const d=path.join(ROOT,'src','app');return fs.readdirSync(d).filter(f=>/^\d{3}-[a-z0-9-]+\.js$/.test(f)).sort().map(f=>fs.readFileSync(path.join(d,f),'utf8')).join('')};
export const appVersion=()=>(appSource().match(/APP_VERSION='([0-9.]+)'/)||[])[1];
/* SB_SUKEYS=1 opens the app with SketchUp keys on (#osp-debug-su); otherwise StoreyBook keys, as before */
/* SB_HOOKS=1: the website's own cut, the app and its parts apart, with the hook left in (node build.js --hooks, docs/parts.md) */
export const devFile=()=>`file://${OUT}/${process.env.SB_HOOKS?'hooks/index':'StoreyBook v'+appVersion()}.html${process.env.SB_OLD?"?newchat=0":""}#osp-debug${process.env.SB_SUKEYS?'-su':''}`;
/* with SB_HOOKS=1, for a check that plays the site itself: the scripts and rules the page asks for, or null */
export const cutFile=p=>{if(!process.env.SB_HOOKS)return null;const f=path.join(OUT,'hooks',path.normalize(p));return /\.(?:js|txt)$/.test(f)&&fs.existsSync(f)?{path:f,contentType:/js$/.test(f)?'text/javascript':'text/plain'}:null};
export const GL=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'];
/* every page opened through this browser is watched, so a failing check can leave a picture of the page that was in use (see row()) */
const PAGES=new Set();const SHOTS=[];let shotN=0;
export const SHOT_DIR=path.join(ROOT,'test/release/out/shots');
function watch(p){p.__act=0;PAGES.add(p);p.on('close',()=>PAGES.delete(p));const mark=(o,ms)=>{for(const m of ms){const f=o&&o[m];if(typeof f==='function')o[m]=function(...a){p.__act=Date.now();return f.apply(this,a)}}};
  mark(p,['evaluate','waitForFunction','goto','click','tap','fill','dblclick','hover','waitForTimeout']);mark(p.mouse,['click','dblclick','down','up','move','wheel']);mark(p.keyboard,['press','type','down','up']);mark(p.touchscreen,['tap']);return p}
/* no check opens the feedback form (src/app/345-feedback.js, FEEDBACK_URL): the sweeps that press every menu item, every More tile and every link would
   otherwise ask the form's site for a page on each run. In every page a test opens, window.open to that site and a click on a link to it are stopped
   before anything leaves and listed in window.__sbNoFeedback; everything else about the button runs as it does for a person */
const FB_HOST=(()=>{try{return new URL((appSource().match(/const FEEDBACK_URL='([^']+)'/)||[])[1]).hostname}catch(e){return''}})();
const NO_FEEDBACK=host=>{const L=window.__sbNoFeedback=[],o=window.open;window.open=function(u,...a){try{if(new URL(String(u),location.href).hostname===host){L.push(['open',String(u),...a]);return null}}catch(e){}return o.call(this,u,...a)};
  addEventListener('click',e=>{const a=e.target&&e.target.closest&&e.target.closest('a[href]');if(a&&a.hostname===host){e.preventDefault();L.push(['link',a.getAttribute('href'),a.target,a.rel])}},true)};
/* the checks were written against the sample plan of 2025 and count things in it. The app's sample is a new office since 22 Dec 2026, so every page a test opens is
   handed the old one, which More > Load sample then opens (loadSample, src/app/410-sample-floor.js). smoke/office.mjs takes it away again to test the new one */
const SAMPLE_2025=JSON.parse(fs.readFileSync(path.join(ROOT,'test/release/fixtures/sample-plan-2025.json'),'utf8'));
/* SB_FONT=windows|wide|narrow: every page is opened with letters of another shape in place of the app's own, so that labels and buttons can be tried here as on
   another computer. windows: as wide and as tall as Segoe UI (a line is 1.33 of the size, Inter's here is 1.21), which is not on Linux; wide: as wide as Verdana and
   taller still; narrow: a tenth narrower than Calibri. Made from fonts of the test machine (Carlito, DejaVu Sans); where they are missing the page reports an error, which fails the check */
const FONTS={windows:['Carlito Regular','Carlito Bold','106%','102%','23.7%'],wide:['DejaVu Sans','DejaVu Sans Bold','100%','110%','30%'],narrow:['Carlito Regular','Carlito Bold','90%','100%','25%']};
const FONT_ON=async([l,bold,sizeAdjust,ascentOverride,descentOverride])=>{for(const[n,weight]of[[l,'1 500'],[bold,'501 1000']])for(const f of['Segoe UI Variable Text','Segoe UI']){const F=new FontFace(f,`local("${n}")`,{weight,sizeAdjust,ascentOverride,descentOverride});document.fonts.add(F);F.load().catch(()=>{window.__noFont=n;console.error('SB_FONT: '+n+' is not on this machine')})}};
if(process.env.SB_FONT&&!FONTS[process.env.SB_FONT])throw new Error('SB_FONT is one of '+Object.keys(FONTS).join(', '));
export async function browser(){const b=await PW[ENGINE].launch(ENGINE==='chromium'?{args:GL}:{});
  const wctx=c=>{const np=c.newPage.bind(c);c.newPage=async(...a)=>watch(await np(...a));const cs=c.newCDPSession.bind(c);c.newCDPSession=async t=>finger(t,await cs(t));return c};
  const nc=b.newContext.bind(b);b.newContext=async(...a)=>{const c=wctx(await nc(...a));if(FB_HOST)await c.addInitScript(NO_FEEDBACK,FB_HOST);await c.addInitScript(l=>{window.__sbSample=l},SAMPLE_2025);if(process.env.SB_FONT)await c.addInitScript(FONT_ON,FONTS[process.env.SB_FONT]);return c};const bp=b.newPage.bind(b);b.newPage=async(...a)=>watch(await bp(...a));return b}
/* the scripted finger, kept to what a person's does where a busy computer showed the difference (a Windows PC with nine jobs, 26 Dec 2026: taps after a drag did
   nothing, and a drag stopped after its first step). A drag comes to rest before it lifts: lifted at full speed it is a flick, and the browser takes the next tap
   as the one that stops it. And a finger comes down on what is on screen: after a pause or a drag it waits until the page has drawn (half a second at most, so that
   slow 3D is not held up); before that the browser still goes by the page as it was, a sheet that has just closed over the plan, say. The second tap of a double
   tap waits for nothing. Events keep their order. SB_RAWTOUCH=1 leaves all this out */
function finger(pg,cdp){if(process.env.SB_RAWTOUCH)return cdp;const raw=cdp.send.bind(cdp),nap=ms=>new Promise(r=>setTimeout(r,ms));let q=Promise.resolve(),from=null,last=null,far=false,flew=true,endAt=0;
  const one=async p=>{const t=p.touchPoints||[];
    if(p.type==='touchStart'){if(!from){if(!p.timestamp&&(flew||Date.now()-endAt>250)&&typeof pg.evaluate==='function')await Promise.race([drawn(pg).catch(()=>{}),nap(500)]);from=t[0];far=false}last=t}
    else if(p.type==='touchMove'){last=t;if(from&&t[0]&&Math.hypot(t[0].x-from.x,t[0].y-from.y)>10)far=true}
    else{if(far&&last&&p.type==='touchEnd'&&!t.length)for(let i=0;i<2;i++){await nap(50);await raw('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:last})}if(!t.length){flew=far;from=null;endAt=Date.now()}}
    return raw('Input.dispatchTouchEvent',p)};
  cdp.send=(m,p)=>{if(m!=='Input.dispatchTouchEvent')return raw(m,p);const r=q.then(()=>one(p));q=r.catch(()=>{});return r};return cdp}
/* how busy this computer is, over ms: 0 idle, 1 all of it at work. From the processor's own counters, since the load average is always 0 on Windows (a check that went
   by it took a PC with nine jobs on it for a quiet one: 26 Dec 2026) */
export const busy=async(ms=2000)=>{const at=()=>os.cpus().reduce((a,c)=>{const t=c.times,all=t.user+t.nice+t.sys+t.idle+t.irq;return[a[0]+all-t.idle,a[1]+all]},[0,0]),a=at();await new Promise(r=>setTimeout(r,ms));const b=at();return Math.round((b[0]-a[0])/Math.max(1,b[1]-a[1])*100)/100};
/* a picture of the one page used in the last 3 s. When several pages were busy at once (slices that run devices side by side) no picture is taken
   rather than a wrong one. The runner waits for the pictures at the end of each layer (flushShots). At most 80 per run */
function shoot(r,page){if(process.env.SB_SHOTS==='0')return;const now=Date.now(),live=page&&!page.isClosed()?[page]:[...PAGES].filter(p=>!p.isClosed()&&now-p.__act<3000);
  if(live.length!==1){r.shotNote=live.length?'several pages were in use at once, so no picture':'no page was in use';return}if(shotN>=80){r.shotNote='picture limit reached';return}
  const f=String(r.id).replace(/[^a-z0-9@.-]+/gi,'_').slice(0,90)+'-'+(++shotN)+'.png';fs.mkdirSync(SHOT_DIR,{recursive:true});r.shot='shots/'+f;
  SHOTS.push(live[0].screenshot({path:path.join(SHOT_DIR,f),timeout:8000}).catch(()=>{r.shot=null;r.shotNote='the picture could not be taken'}))}
export async function flushShots(){const a=SHOTS.splice(0);await Promise.all(a)}
/* open the app in a page; collects console errors and page errors into page.errs */
export async function openApp(b,{phone=false,url=devFile(),sample=true}={}){
  const ctx=phone?await b.newContext({...devices['iPhone 13']}):await b.newContext({viewport:{width:1400,height:900}});
  const pg=await ctx.newPage();pg.errs=[];pg.on('pageerror',e=>pg.errs.push('PE:'+e.message));pg.on('console',m=>{if(m.type()==='error')pg.errs.push(m.text())});
  await pg.goto(url,{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});
  if(sample){await pg.evaluate(()=>{const b=document.querySelector('#m-sample');if(b)b.click()});await pg.waitForTimeout(400)}
  pg.ctx=ctx;return pg}
/* fingers: Chrome's own touch input; in Safari's engine (no such channel) each finger is sent as the events a phone sends, to the element under it:
   a pointer event, then a touch event where the page has touch events (Safari's engine with a touch screen, as on an iPhone or iPad: made with
   document.createTouch, its own way). The fingers down are kept in the page, so a sequence behaves as Chrome's channel does: touchStart and touchMove
   list the fingers now down, and a finger not down before is pressed, one already down is moved; touchEnd and touchCancel lift the fingers they list,
   or all of them when they list none. As on a phone, a finger's moves and its lift go to the element it pressed (a touch is held by what it pressed
   while that is on the page), and a tap ends with a click: touchEnd (not touchEndDrag), one finger alone, moved less than 10 px */
const SYNTH=([type,pts])=>{const kind={touchStart:'start',touchMove:'move',touchEnd:'end',touchEndDrag:'end',touchCancel:'cancel'}[type];const F=window.__sbFingers||(window.__sbFingers=new Map());
  const TOUCH=typeof TouchEvent==='function'&&typeof document.createTouch==='function';const held=f=>f.target.isConnected?f.target:document.elementFromPoint(f.x,f.y)||document.body;const idOf=(p,i)=>(p.length>2?p[2]:i)+1;
  const ptr=(t,ty,f,i,down)=>t.dispatchEvent(new PointerEvent(ty,{bubbles:true,cancelable:true,composed:true,pointerId:f.id,pointerType:'touch',isPrimary:f.primary,clientX:f.x,clientY:f.y,button:ty==='pointermove'?-1:0,buttons:down?1:0}));
  const tev=(ty,changed)=>{if(!TOUCH||!changed.length)return;try{const mk=f=>document.createTouch(window,f.target,f.id,f.x+scrollX,f.y+scrollY,f.x,f.y);const all=[...F.values()].map(mk),ch=changed.map(mk);
    const tl=l=>document.createTouchList(...l);const tgt=changed[0].target;const tt=all.filter((t,i)=>[...F.values()][i].target===tgt);
    tgt.dispatchEvent(new TouchEvent(ty,{bubbles:true,cancelable:true,composed:true,touches:tl(all),targetTouches:tl(tt),changedTouches:tl(ch)}))}catch(e){}};
  if(kind==='start'||kind==='move'){const pressed=[],moved=[];pts.forEach((p,i)=>{const id=idOf(p,i),x=p[0],y=p[1],f=F.get(id);
      if(!f){const t=document.elementFromPoint(x,y)||document.body,nf={id,x,y,sx:x,sy:y,target:t,primary:!F.size,alone:!F.size};F.forEach(g=>{g.alone=false});F.set(id,nf);ptr(t,'pointerdown',nf,i,true);pressed.push(nf)}
      else if(f.x!==x||f.y!==y){f.x=x;f.y=y;ptr(held(f),'pointermove',f,i,true);moved.push(f)}});
    pressed.forEach(f=>tev('touchstart',[f]));const by=new Map();moved.forEach(f=>{if(!by.has(f.target))by.set(f.target,[]);by.get(f.target).push(f)});by.forEach(g=>tev('touchmove',g));return}
  const ids=pts&&pts.length?pts.map(idOf):[...F.keys()];for(const id of ids){const f=F.get(id);if(!f)continue;
    ptr(held(f),kind==='end'?'pointerup':'pointercancel',f,0,false);F.delete(id);tev(kind==='end'?'touchend':'touchcancel',[f]);
    if(kind==='end'&&type!=='touchEndDrag'&&f.alone&&Math.hypot(f.x-f.sx,f.y-f.sy)<10)(document.elementFromPoint(f.x,f.y)||document.body).dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:f.x,clientY:f.y}))}};
export async function touch(pg){let T;if(ENGINE==='chromium'&&!process.env.SB_SYNTH){const cdp=await pg.ctx.newCDPSession(pg);T=(type,pts,at)=>cdp.send('Input.dispatchTouchEvent',{type:type==='touchEndDrag'?'touchEnd':type,touchPoints:pts.map(p=>Object.assign({x:p[0],y:p[1]},p.length>2?{id:p[2]}:{})),...(at?{timestamp:at}:{})})}
  else T=(type,pts)=>pg.evaluate(SYNTH,[type,pts])
  /* a drag ends without a click, as a finger that scrolled or dragged does (the made-up touch of the other engines sent one) */
  /* a tap in Safari's engine on a touch screen is its own real tap (Playwright's touchscreen), which also gives a field the focus as a finger does;
     the made-up one above cannot (a page cannot focus a field from its own events). Without a touch screen, the made-up tap */
  const real=ENGINE==='webkit'&&!process.env.SB_SYNTH;
  /* a double tap as a person makes it: the second tap comes 180 ms after the first whether or not the page has dealt with the first (tap() waits for the page, so
     on a busy machine two taps were more than half a second apart and were no double tap) */
  const dbl=async(x,y)=>{if(ENGINE!=='chromium'||process.env.SB_SYNTH){await R.tap(x,y);await pg.waitForTimeout(120);await R.tap(x,y);return}const t0=Date.now()/1000,P=[[x,y]],S=[['touchStart',P,0],['touchEnd',[],0.06],['touchStart',P,0.18],['touchEnd',[],0.24]],W=[];
    for(const [k,p,d] of S){const ms=(t0+d)*1000-Date.now();if(ms>0)await new Promise(r=>setTimeout(r,ms));W.push(T(k,p,t0+d))}await Promise.all(W)};
  const R={T,dbl,tap:async(x,y)=>{if(real){try{await pg.touchscreen.tap(x,y);return}catch(e){if(!/touch/i.test(String(e&&e.message)))throw e}}await T('touchStart',[[x,y]]);await T('touchEnd',[])},drag:async(a,b,n=12)=>{await T('touchStart',[a]);for(let i=1;i<=n;i++){await T('touchMove',[[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]]);await pg.waitForTimeout(16)}await T(Math.hypot(b[0]-a[0],b[1]-a[1])>10?'touchEndDrag':'touchEnd',[])}};return R}
/* world -> screen */
export const scr=(pg,wx,wy)=>pg.evaluate(([wx,wy])=>{const o=window.__osp,V=o.V,r=document.querySelector('#plan').getBoundingClientRect();return [r.left+(wx-V.x)*V.k,r.top+(wy-V.y)*V.k]},[wx,wy]);
/* wait until the page has drawn: a busy neighbour page (software 3D in the same browser) can hold a page's frames back for longer than a fixed wait, so what a
   check is about to click is not there yet. No limit of its own: a page that never draws runs into the check's time limit */
export const drawn=(pg,n=2)=>pg.evaluate(n=>new Promise(r=>{const f=()=>n-->0?requestAnimationFrame(f):r();f()}),n);
export const click=(pg,sel)=>pg.evaluate(s=>{const e=document.querySelector(s);if(!e)throw new Error('no element '+s);e.click()},sel);
export const to3D=async pg=>{await click(pg,'#v3d');await pg.waitForFunction(()=>window.__osp.T3()&&window.__osp.T3().renderer,{timeout:30000});await pg.waitForTimeout(800)};
export const to2D=async pg=>{await click(pg,'#v2d');await pg.waitForTimeout(200)};
/* SketchUp keys (SB_SUKEYS=1): a check that presses a key whose meaning differs asks which set is on */
export const SUKEYS=()=>!!process.env.SB_SUKEYS;
/* a 90° turn the way a user makes one. StoreyBook keys: R / Shift+R. SketchUp keys (R draws a rectangle there): on the plan, right-click an empty
   spot and pick Rotate 90° from the menu (it keeps the selection and is offered for every kind of object); in 3D, the Details panel's 90° buttons */
export async function turn90(pg,ccw){if(!SUKEYS())return pg.keyboard.press(ccw?'Shift+R':'r');
  const p=await pg.evaluate(()=>{const v=document.querySelector('#v3');if(v&&!v.hidden)return null;const r=document.querySelector('#plan').getBoundingClientRect();
    for(let y=r.top+30;y<r.bottom-30;y+=17)for(let x=r.left+30;x<r.right-30;x+=17){const t=document.elementFromPoint(x,y);if(t&&t.closest('#plan')&&!t.closest('[data-id],[data-pin],[data-vh],[data-bh],[data-roth],[data-aim]'))return[x,y]}return null});
  if(p){await pg.mouse.click(p[0],p[1],{button:'right'});const s=`#ctxmenu [data-cm="${ccw?'rotccw':'rotcw'}"]`;await pg.waitForSelector(s,{state:'visible',timeout:3000});await pg.click(s);await pg.mouse.move(5,5);return}
  await pg.evaluate(()=>{if(!window.__osp.P().insp)document.querySelector('#t-insp').click();if(document.querySelector('#p-sel').hidden)document.querySelector('#tab-sel').click()});
  const s=`#p-sel [data-act="${ccw?'ccw':'cw'}"]`;await pg.waitForSelector(s,{state:'visible',timeout:3000});await pg.click(s);await pg.mouse.move(5,5)}
/* result row. opt.ms: how long the check took (the runner estimates it from the gaps between rows when a layer does not say);
   opt.page: the page the check used, pictured on a failure even when other pages are busy at the same time */
export const row=(id,name,pass,detail='',opt={})=>{const r={id,name,pass:!!pass,detail:typeof detail==='string'?detail:JSON.stringify(detail)};if(opt.ms!=null)r.ms=Math.round(opt.ms);r.at=Date.now();if(!r.pass)shoot(r,opt.page);return r};
