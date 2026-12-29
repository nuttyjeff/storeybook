/* smoke checks: the website's page while the app's main script is still on its way (src/landing/wait.js, 29 Dec 2026). Each opens its own pages on the web build, deploy/, with
   its own headers (so the site's rule for scripts is in force), and holds the script back until the check lets it go */
import {serveDeploy} from '../../serve-deploy.mjs';
import {ev,devices} from './_lib.mjs';
let SRV=null;
/* o.phone, o.dark, o.reduced; o.book: the opening book too (its CSS form); o.send: what is answered for the script in the end ('ok', 'none' or 'page'); o.late: the 40 s are one */
async function held(b,o={}){SRV=SRV||await serveDeploy();const ctx=await b.newContext({...(o.phone?devices['iPhone 13']:{viewport:{width:1400,height:900}}),colorScheme:o.dark?'dark':'light'}),pg=await ctx.newPage();
  let free;const gate=new Promise(r=>free=r);pg.errs=[];pg.reqs=[];pg.on('pageerror',e=>pg.errs.push(e.message));pg.on('request',r=>pg.reqs.push(new URL(r.url()).pathname));pg.on('download',()=>pg.errs.push('a download'));
  await ctx.route(/\/app\.[0-9a-f]+\.js$/,async r=>{await gate;try{if(o.send==='none')await r.abort();else if(o.send==='page')await r.fulfill({status:200,contentType:'text/javascript',body:'<!doctype html><html></html>'});else await r.continue()}catch(e){}});
  await pg.addInitScript(([book,theme,late])=>{localStorage.setItem('osk-prefs',JSON.stringify({suWelcome:1,theme}));if(late){const st=window.setTimeout;window.setTimeout=(f,ms,...a)=>st.call(window,f,ms===40000?1000:ms,...a)}
    if(book){localStorage.setItem('storeybook.forceBook','1');window.__SB_PROFILE='lite'}
    /* what a screen reader is told: every change of the words in the status line */
    window.SAID=[];new MutationObserver(ms=>{for(const m of ms){const t=m.target.nodeType===1?m.target:m.target.parentElement,s=t&&t.closest('#sb-wait [role=status]');if(s)SAID.push(s.textContent)}}).observe(document,{subtree:true,childList:true,characterData:true})},[!!o.book,o.dark?'dark':'light',!!o.late]);
  await pg.goto(SRV.url+'/',{waitUntil:'commit'});await pg.waitForSelector('#ai-panel',{state:'attached'});
  pg.free=async()=>{free();if(!o.send)await pg.waitForFunction(()=>window.SB_PART&&document.querySelector('#lib-list').children.length);await pg.waitForTimeout(400)};pg.done=async()=>{free();await ctx.close()};return pg}
const line=pg=>pg.waitForFunction(()=>{const s=document.querySelector('#sb-wait [role=status]');return s&&s.textContent},null,{timeout:8000});
const press=async(pg,sel,phone)=>{const r=await ev(pg,s=>{const r=document.querySelector(s).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},sel);if(phone)await pg.touchscreen.tap(...r);else await pg.mouse.click(...r);await pg.waitForTimeout(60)};
const open=pg=>ev(pg,()=>({lib:!document.querySelector('#d-lib').hidden,insp:!document.querySelector('#d-insp').hidden,more:!document.querySelector('#pop-more').hidden||!document.querySelector('#msheet').hidden,set:!document.querySelector('#pop-set').hidden,line:!!document.querySelector('#sb-wait'),marks:document.querySelectorAll('[data-next]').length}));
const T=(id,name,f)=>({id,solo:true,open:false,timeout:90000,run:async(_,{b})=>{const d={},P=[];const page=async o=>{const p=await held(b,o);P.push(p);return p};try{return{name,pass:!!await f(page,d),detail:d}}catch(e){return{name,pass:false,detail:{...d,err:String(e.message||e).slice(0,300)}}}finally{for(const p of P)await p.done()}}});
export const checks=[
T('s-wait-line','while the script is on its way: Library and Details are away, a thin line says Getting ready inside the screen and clear of the buttons, a screen reader is told once, and the line goes when the app is there; light and dark, phone and desktop',async(page,d)=>{let ok=true;
  for(const [phone,dark] of [[true,false],[true,true],[false,false],[false,true]]){const pg=await page({phone,dark});const a=await open(pg);await line(pg);await press(pg,phone?'#mbar [data-m=more]':'#t-lib',phone);await pg.waitForTimeout(300);
    const s=await ev(pg,()=>{const e=document.querySelector('#sb-wait'),r=e.getBoundingClientRect(),c=getComputedStyle(e),L=s=>{const[r,g,b]=s.match(/[\d.]+/g).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*r+.7152*g+.0722*b},x=[L(c.color),L(c.backgroundColor)].sort((p,q)=>q-p);
      const hit=[...document.querySelectorAll('#mbar button,.dock button,header button')].filter(b=>{const q=b.getBoundingClientRect();return q.width&&q.left<r.right&&q.right>r.left&&q.top<r.bottom&&q.bottom>r.top}).length;
      return{in:r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight,h:Math.round(r.height),hit,contrast:Math.round((x[0]+.05)/(x[1]+.05)*10)/10,bgL:L(c.backgroundColor),said:window.SAID,all:e.textContent}});
    await pg.free();const z=await open(pg);d[(phone?'phone':'desktop')+(dark?' dark':'')]={a,s,z,errs:pg.errs};
    ok=ok&&!a.lib&&!a.insp&&s.in&&s.h<=36&&!s.hit&&s.contrast>=4.5&&(dark?s.bgL<.2:s.bgL>.6)&&s.said.length===1&&s.said[0]==='Getting ready'&&s.all===(phone?'Getting ready, then More':'Getting ready, then Library')&&!z.line&&!z.marks&&!pg.errs.length}return ok}),
T('s-wait-tap','the first press is kept and done when the app is there: only that one, the button itself wherever it then stands, never Save, Undo or Delete; what is already open is not shut',async(page,d)=>{
  const p=await page({phone:true});await line(p);await press(p,'#b-save',1);await press(p,'#b-undo',1);d.none=(await open(p)).marks;await press(p,'#mbar [data-m=lib]',1);await press(p,'#mbar [data-m=more]',1);d.marks=(await open(p)).marks;
  /* it moves while it is waited for: another button now stands where it was pressed */await ev(p,()=>{const m=document.querySelector('#mbar');m.prepend(m.querySelector('[data-m=lib]'))});await p.free();d.phone=await open(p);d.e1=p.errs;
  const q=await page({});await press(q,'#b-set');await line(q);d.word=await ev(q,()=>document.querySelector('#sb-wait').textContent);await q.free();d.desk=await open(q);d.e2=q.errs;
  /* the desktop opens with its Library: pressed for, it stays */const r=await page({});await press(r,'#t-lib');await r.free();d.lib=await open(r);
  /* a button that can be kept is not one the app then takes away */const all=()=>[...document.querySelectorAll('#mbar button,.dock button,header button')].filter(b=>b.getBoundingClientRect().width).map(b=>b.id||b.dataset.m||b.dataset.tool);
  d.away=[];for(const phone of [true,false]){const g=await page({phone}),a=await ev(g,all);await g.free();const z=await ev(g,all);d.away.push(a.length>9?a.filter(x=>!z.includes(x)).join():'few')}
  /* by the keyboard */const k=await page({});await k.focus('#b-set');await k.keyboard.press('Enter');await k.free();d.key=await open(k);
  return d.none===0&&d.marks===1&&d.phone.lib&&!d.phone.more&&!d.phone.marks&&!d.e1.length&&d.word==='Getting ready, then Settings'&&d.desk.set&&!d.e2.length&&d.lib.lib&&d.away.join('')===''&&d.key.set&&!d.key.marks}),
T('s-wait-drop','a kept press is dropped when its button is hidden, switched off, gone or covered by the time the app is there',async(page,d)=>{let ok=true;
  for(const [k,f] of [['hidden',b=>b.style.display='none'],['off',b=>b.disabled=true],['gone',b=>document.addEventListener('load',()=>b.remove(),true)],['covered',()=>{const v=document.createElement('div');v.style.cssText='position:fixed;inset:0;z-index:9999';document.body.appendChild(v)}]]){
    const p=await page({});await press(p,'#b-set');await ev(p,`(${f})(document.querySelector('#b-set'))`);await p.free();d[k]=await ev(p,()=>!document.querySelector('#pop-set').hidden);ok=ok&&d[k]===false}
  const p=await page({});await press(p,'#b-set');await p.free();d.plain=await ev(p,()=>!document.querySelector('#pop-set').hidden);return ok&&d.plain}),
T('s-wait-fail','the script never comes, or a page of the site comes in its place: the line says so and offers Reload, which loads the page again; no press is kept',async(page,d)=>{let ok=true;
  for(const send of ['none','page']){const p=await page({phone:true,send});await line(p);await press(p,'#mbar [data-m=lib]',1);await p.free();await p.waitForSelector('#sb-wait button');
    const s=await ev(p,()=>{const e=document.querySelector('#sb-wait'),r=e.getBoundingClientRect(),b=e.querySelector('button'),q=b.getBoundingClientRect();return{t:e.textContent,said:window.SAID,in:r.left>=0&&r.right<=innerWidth,top:b===document.elementFromPoint(q.left+q.width/2,q.top+q.height/2),marks:document.querySelectorAll('[data-next]').length}});
    const n=p.reqs.filter(u=>u==='/').length;await press(p,'#sb-wait button',1);await p.waitForTimeout(800);s.again=p.reqs.filter(u=>u==='/').length-n;d[send]=s;
    ok=ok&&/could not be loaded. Check the connection\.Reload$/.test(s.t)&&s.said.length===2&&s.in&&s.top&&!s.marks&&s.again===1}
  /* 40 s, made one here: only slow. The press is still kept, and the line goes when the script comes after all */
  const p=await page({phone:true,late:1});await line(p);await press(p,'#mbar [data-m=lib]',1);await p.waitForSelector('#sb-wait button');await p.waitForTimeout(100);d.late=await ev(p,()=>document.querySelector('#sb-wait').textContent);await p.free();d.came=await open(p);
  return ok&&d.late==='Still getting ready. The connection is slow.Reload'&&d.came.lib&&!d.came.line}),
T('s-wait-book','with the opening book: the still picture is asked for at once, the rug only when the script is in; no line lies over the book; Straight to the app goes at once to the page with its line',async(page,d)=>{
  const p=await page({book:1,phone:true});await p.waitForFunction(()=>window.sbLanding&&window.sbLanding.marks.scene,null,{timeout:30000});await p.waitForTimeout(900);const rug=()=>p.reqs.filter(u=>/rug-(albedo|normal)/.test(u)).length;
  d.before={rug:rug(),still:p.reqs.filter(u=>/poster/.test(u)).length,line:(await open(p)).line,errs:p.errs.slice()};await p.free();await p.waitForTimeout(500);d.after=rug();
  const q=await page({book:1,phone:true});await q.waitForFunction(()=>window.sbLanding&&window.sbLanding.marks.scene,null,{timeout:30000});await press(q,'#sbl-skip',1);await q.waitForFunction(()=>window.sbLanding.gone,null,{timeout:5000});await line(q);await press(q,'#mbar [data-m=lib]',1);await q.free();d.skip=await open(q);d.errs=q.errs;
  return d.before.rug===0&&d.before.still>=1&&!d.before.line&&!d.before.errs.length&&d.after>=1&&d.skip.lib&&!d.skip.line&&!d.errs.length}),
];
