/* smoke checks: the platform (security, speed, data safety; 22 Dec 2026). Each gets its own fresh page (see the folder runner in ../smoke.mjs).
   s-csp-*       the web build under the Content-Security-Policy that build.js writes (served by ../../serve-deploy.mjs with deploy/_headers)
   s-proxy-*     the AI service: which deployment is answering, and a daily count that cannot be written. Nothing leaves this machine
   s-cap-pieces  a file with a hostile number of pieces is refused or asked about, never frozen on
   s-example*    the example on the start card opens with no passcode, sends nothing, and the AI still needs the passcode
   *-ai-fold     Accept folds the AI window away on a phone, and leaves it on a computer
   *-ask-3d*     a very full floor is asked about before it is drawn in 3D
   s-big-*       the savings in 3D: like pieces share one model, a big building is drawn in few calls and looks the same
   s-label-undo  Undo straight after placing a label
   s-twin-*      one plan file open in two tabs, or older than the copy in My plans */
import {MAKE} from '../../bigplan.mjs';
import {serveDeploy} from '../../serve-deploy.mjs';
import {ev,drawn,fakeOllama,fakeAnthropic,fakeProxy} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);const safe=fn=>async(pg,H)=>{const d={};try{return{pass:!!(await fn(pg,d,H)),detail:d}}catch(e){d.err=String(e&&e.stack||e).slice(0,500);return{pass:false,detail:d}}};
/* a one-page PDF with a line of text, small enough to write here */
const PDF=(()=>{const o=['<</Type/Catalog/Pages 2 0 R>>','<</Type/Pages/Kids[3 0 R]/Count 1>>','<</Type/Page/Parent 2 0 R/MediaBox[0 0 400 300]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>','<</Length 58>>stream\nBT /F1 24 Tf 60 150 Td (Plan) Tj ET 40 40 m 360 40 l 360 260 l S\nendstream','<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>'];
  let s='%PDF-1.4\n';const at=o.map((x,i)=>{const p=s.length;s+=`${i+1} 0 obj\n${x}\nendobj\n`;return p});const x=s.length;s+=`xref\n0 ${o.length+1}\n0000000000 65535 f \n`+at.map(p=>String(p).padStart(10,'0')+' 00000 n \n').join('')+`trailer<</Size ${o.length+1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;return Buffer.from(s)})();
/* the AI service called directly, at the address given, as Cloudflare would call it */
const H0={'content-type':'application/json','x-app-pass':'letmein'},LIVE='https://storeybook.pages.dev',PREV='https://main.storeybook.pages.dev';
const ask=(X,host,origin,ip,p,body)=>X.call(new Request(host+'/api/ai'+p,{method:'POST',headers:{...H0,origin,'cf-connecting-ip':ip},body:JSON.stringify(body||{})}));
const plan=(name,objs,more)=>Object.assign({app:'layout-planner',v:8,name,objs},more||{});
const room=(id,x,nm)=>({id,t:'room',name:nm||'Office',pts:[[x,0],[x+6000,0],[x+6000,4000],[x,4000]],gid:null});
const label=(id,t)=>({id,t:'text',x:1000,y:6000,text:t,size:250});
/* every text label in the open tabs and in My plans */
const holds=pg=>ev(pg,async()=>{const o=window.__osp;await new Promise(r=>setTimeout(r,2600));o.PLANS.flush();await new Promise(r=>setTimeout(r,400));const T=S=>S.objs.filter(x=>x.t==='text').map(x=>x.text);
  const tabs=o.tabsRaw().map(t=>{const S=t===o.curTab()?o.S():t.S;return{pid:S.pid,texts:T(S),twin:o.twinOf(t)}});const store=[];for(const r of await o.PLANS.list()){const g=await o.PLANS.get(r.pid);store.push({pid:r.pid,name:r.name,texts:T(JSON.parse(g.data))})}return{tabs,store}});
const addText=(pg,id,t)=>ev(pg,([id,t])=>{window.__osp.addObjs([{id,t:'text',x:2000,y:7000,text:t,size:250,gid:null}],false)},[id,t]);
/* "See an example" on the web build, as a visitor with no passcode: every request the page makes is written down from the click on. Then the AI is asked, still with no passcode */
const exampleRun=o=>safe(async(_,d,H)=>{const srv=await serveDeploy();const ctx=await H.b.newContext(o);
  try{const pg=await ctx.newPage(),errs=[],net=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('request',q=>{if(/^(https?|wss?):/.test(q.url()))net.push(q.method()+' '+q.url().replace(srv.url,''))});
   await pg.goto(srv.url+'/?first',{waitUntil:'load'});await pg.waitForSelector('#su-modal [data-st-go]',{timeout:15000});
   d.btn=await pg.evaluate(()=>{const b=[...document.querySelectorAll('#su-modal .st-go')].find(b=>/See an example/.test(b.textContent));if(!b)return null;const r=b.getBoundingClientRect();return{h:r.height,on:r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth}});if(!d.btn)return false;
   net.length=0;await pg.click('#su-modal [data-st-go="eg"]');await pg.waitForFunction(()=>document.querySelector('#v3 canvas')&&/Example/.test(document.querySelector('#pname').value),null,{timeout:40000});await w(pg,1500);
   d.open=await pg.evaluate(()=>({card:document.querySelector('#su-modal').hidden,bld:document.querySelector('#vbld').classList.contains('on'),pass:(document.querySelector('#ai-pass')||{}).value||'',ai:!document.querySelector('#ai-panel').hidden}));
   await pg.evaluate(()=>document.querySelector('#v2d').click());await w(pg,500);d.plan=await pg.evaluate(()=>({n:document.querySelectorAll('#plan [data-id]').length,floors:(document.querySelector('#b-floor').click(),document.querySelectorAll('#pop-floor [data-fl]').length),txt:document.querySelector('#plan').textContent.includes('Reception'),clash:document.querySelectorAll('#plan .clash').length}));await pg.keyboard.press('Escape');
   /* a change is kept in this browser: it is there after a reload, and still nothing was sent */await pg.fill('#pname','Example, changed');await pg.dispatchEvent('#pname','change');await w(pg,3500);
   /* the AI, with no passcode: opened and asked */await pg.evaluate(()=>{const b=[...document.querySelectorAll('#ai-dot,#b-ai')].find(e=>e.getClientRects().length);b.click()});await w(pg,500);
   await pg.evaluate(()=>{const c=document.querySelector('#ai-tabs [data-prov="claude"]');if(c)c.click();const t=document.querySelector('#ai-in');t.value='add a floor';t.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('#ai-send').click()});await w(pg,1500);
   d.said=await pg.evaluate(()=>/passcode/i.test(document.querySelector('#ai-panel').textContent));d.net=net.slice();
   net.length=0;await pg.goto(srv.url+'/',{waitUntil:'load'});await pg.waitForFunction(()=>document.querySelector('#pname')&&/changed/.test(document.querySelector('#pname').value),null,{timeout:15000});d.kept=true;await w(pg,800);d.net2=net.filter(x=>!/^GET /.test(x)||/\/api\//.test(x));d.errs=errs.slice(0,3);
   const out=d.net.filter(x=>!/^GET \/(vendor|version\.json|fonts|icons|assets|img)/.test(x));d.out=out;
   return d.btn.h>=44&&d.btn.on&&d.open.card&&d.open.bld&&!d.open.pass&&!d.open.ai&&d.plan.n>300&&d.plan.floors===7&&!d.plan.clash&&d.said&&!out.length&&!d.net2.length&&!errs.length}finally{await ctx.close();srv.close()}});
/* an AI answer, given by hand (no AI is called), and a press on Accept by finger or mouse in the assistant's own window */
const FOLD=JSON.stringify({reply:'A test office.',commands:[{do:'room',name:'Office',x:0,y:0,w:9000,h:6000}]});
const foldRun=phone=>safe(async(pg,d)=>{const win=()=>ev(pg,()=>({open:!document.querySelector('#ai-panel').hidden,pending:!!window.__osp.AI().pending,rooms:window.__osp.S().objs.filter(o=>o.t==='room').length}));
  const at=q=>ev(pg,q=>{const e=[...document.querySelectorAll(q)].find(e=>e.getClientRects().length);if(!e)return null;const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,t=document.elementFromPoint(x,y);return t===e||e.contains(t)?[x,y,Math.min(r.width,r.height)]:null},q),press=async q=>{const p=await at(q);if(!p)throw new Error('cannot press '+q);if(phone)await pg.touchscreen.tap(p[0],p[1]);else await pg.mouse.click(p[0],p[1]);await w(pg,700);return p};
  const answer=async()=>{await ev(pg,a=>{const s=q=>document.querySelector(q);if(s('#ai-panel').hidden)s('#ai-dot').click();s('#ai-tabs [data-prov="paste"]').click();s('#ai-pr').value=a;s('[data-ai="papply"]').click()},FOLD);await w(pg,900)};
  await pg.waitForSelector('#ai-dot:not([hidden])',{state:'attached',timeout:8000});await w(pg,600);
  await answer();if(phone)await press('#ai-wstrip [data-ws="read"]');d.read=await win();await press('#ai-pend [data-aip="accept"]');d.after=await win();
  if(phone){d.dot=(await press('#ai-dot'))[2];d.back=await win()}
  /* a second answer that arrives while one is waiting keeps the first by itself: that is not a press, so an open window stays open */
  await answer();if(phone)await press('#ai-wstrip [data-ws="read"]');d.r0=await win();await ev(pg,()=>{window.__osp.aiAccept()});await w(pg,300);d.auto=await win();
  return d.read.open&&d.read.pending&&!d.after.pending&&d.after.rooms===1&&d.after.open===!phone&&(!phone||d.back.open&&d.dot>=44)&&d.r0.open&&d.auto.open&&!pg.errs.length});
/* the question before a very large floor is drawn in 3D. The pieces are text labels: they count like any other, and cost nothing to draw in 3D, so a yes is quick to test */
const ask3Run=(phone,lim)=>safe(async(pg,d)=>{pg.on('dialog',x=>x.accept().catch(()=>{}));
  const st=()=>ev(pg,()=>{const m=document.querySelector('#d3-ask'),on=!!m&&!m.hidden&&m.getClientRects().length>0,b=on?[...m.querySelectorAll('button')]:[];return{ask:on,d3:window.__osp.is3D(),walk:document.querySelector('#main').classList.contains('walking'),b:b.map(x=>x.textContent),small:b.filter(x=>x.getBoundingClientRect().height<43.9).length,h:b.map(x=>x.getBoundingClientRect().height),over:document.documentElement.scrollWidth-innerWidth,txt:on?m.textContent:''}});
  const big=(n,name)=>ev(pg,([n,name])=>window.__osp.openPlanText(JSON.stringify({app:'layout-planner',v:8,name,pid:'pid'+name,objs:[{id:'r',t:'room',name:'Hall',pts:[[0,0],[9000,0],[9000,9000],[0,9000]],gid:null}].concat(Array.from({length:n-1},(_,i)=>({id:'t'+i,t:'text',x:i%90*100,y:Math.floor(i/90)*100,text:'a',size:200})))}),name+'.json'),[n,name]);
  /* the question, or 3D, whichever comes: a busy machine takes longer than any fixed wait */const come=(f='1')=>pg.waitForFunction(f=>{const m=document.querySelector('#d3-ask'),a=!!m&&!m.hidden;return f==='ask'?a:f==='3d'?window.__osp.is3D()&&!a:a||window.__osp.is3D()},f,{timeout:8000}).catch(()=>{});
  const press=async q=>{await ev(pg,q=>document.querySelector(q).click(),q);await w(pg,350)},no=async()=>{await press('#d3-ask [data-d3a="no"]')},find=async q=>{await ev(pg,q=>{const o=window.__osp;o.cmdkOpen();const e=document.querySelector('#cmdk input');e.value=q;e.dispatchEvent(new Event('input',{bubbles:true}))},q);await w(pg,250);await pg.keyboard.press('Enter');await w(pg,350)};
  /* a plan with no building stored in it still opens in Building (the first version of this question threw there) */await big(20,'Bare');await ev(pg,()=>{delete window.__osp.S().bld});await press('#vbld');await pg.waitForFunction(()=>window.__osp.is3D(),null,{timeout:20000});await press('#v2d');
  /* at the limit there is no question, in any view */await big(lim,'Fits');d.free=[];for(const q of['#v3d','#vbld']){await press(q);await pg.waitForFunction(()=>window.__osp.is3D(),null,{timeout:20000}).catch(()=>{});await w(pg,600);d.free.push(await st())}await press('#v2d');
  await big(lim+200,'Over');await w(pg,300);d.opened=await st();
  const ways={v3d:()=>press('#v3d'),bld:()=>press('#vbld'),view:()=>press('#b-view'),tab:async()=>{await ev(pg,()=>{if(document.activeElement)document.activeElement.blur()});await pg.keyboard.press('Tab');await w(pg,350)},key1:async()=>{await pg.keyboard.press('1');await w(pg,350)},key3:async()=>{await pg.keyboard.press('3');await w(pg,350)},search:()=>find('building view'),
    walk:()=>ev(pg,()=>window.__osp.walkStart({pos:[4000,4000],yaw:0})),ai3d:()=>ev(pg,()=>{window.__log=window.__osp.aiRun([{do:'view',mode:'3d'}]).log.join()}),aibld:()=>ev(pg,()=>{window.__osp.aiRun([{do:'view',mode:'building'}])}),aisun:()=>ev(pg,()=>{window.__osp.aiRun([{do:'sun',on:true}])}),std:()=>ev(pg,()=>window.__osp.suView('iso'))};
  if(phone){delete ways.tab;delete ways.key1;delete ways.key3}
  d.ways={};for(const k in ways){await ways[k]();await come();await w(pg,150);const a=await st();if(a.ask)await no();await w(pg,k==='std'?600:100);const b=await st();d.ways[k]=[a.ask,a.d3,b.ask,b.d3];d.sample=a.ask?a:d.sample;if(!a.ask)return false}
  d.log=await ev(pg,()=>window.__log);
  /* the plan arrives while 3D is on: from a file, by its tab, or grown by an AI answer */
  await big(50,'Small');await press('#v3d');await come();await w(pg,500);d.small=await st();const in3=async(k,f)=>{await come('3d');await f();await come('ask');await w(pg,200);const a=await st();if(a.ask)await no();d.ways[k]=[a.ask,a.d3,false,(await st()).d3]};
  await in3('switch',()=>ev(pg,()=>{const o=window.__osp;document.querySelector(`#ptabs [data-tab="${o.tabsRaw().find(t=>t.S.name==='Over').id}"]`).click()}));
  await ev(pg,()=>{const o=window.__osp;document.querySelector(`#ptabs [data-tab="${o.tabsRaw().find(t=>t.S.name==='Small').id}"]`).click()});await press('#v3d');await w(pg,400);
  await in3('file',()=>big(lim+300,'Second'));
  await ev(pg,()=>{const o=window.__osp;document.querySelector(`#ptabs [data-tab="${o.tabsRaw().find(t=>t.S.name==='Small').id}"]`).click()});await press('#v3d');await w(pg,400);
  await in3('grown',()=>ev(pg,n=>{const o=window.__osp;o.addObjs(Array.from({length:n},(_,i)=>({id:'g'+i,t:'text',x:i%90*100,y:0,text:'a',size:200,gid:null})),false);o.render&&o.render();o.build3D&&o.build3D()},lim));
  /* yes: it opens, in Walk when Walk was asked for, and the plan is not asked about again until it is closed */
  await ev(pg,()=>{const o=window.__osp;document.querySelector(`#ptabs [data-tab="${o.tabsRaw().find(t=>t.S.name==='Over').id}"]`).click()});await w(pg,300);
  await ways.walk();await come('ask');await press('#d3-ask [data-d3a="yes"]');await pg.waitForFunction(()=>document.querySelector('#main').classList.contains('walking'),null,{timeout:15000}).catch(()=>{});await w(pg,400);d.yes=await st();await press('#v2d');await press('#vbld');await come();await w(pg,900);d.again=await st();await press('#v2d');await press('#v3d');await come();await w(pg,600);d.again2=await st();await press('#v2d');
  await ev(pg,()=>{const o=window.__osp;window.confirm=()=>true;o.closeTab(o.curTab())});await big(lim+200,'Over');await w(pg,300);await press('#v3d');await come();d.reopened=await st();
  const W=Object.values(d.ways),s=d.sample;return d.free.every(x=>x.d3&&!x.ask)&&!d.opened.ask&&W.every(x=>x[0]&&!x[1]&&!x[2]&&!x[3])&&W.length===(phone?12:15)&&s.b.join()==='Stay in 2D,Open 3D anyway'&&!s.small&&s.over<=0&&/pieces/.test(s.txt)&&/seconds/.test(s.txt)&&/waits for the user/.test(d.log)&&d.small.d3&&!d.small.ask&&d.yes.walk&&!d.yes.ask&&d.again.d3&&!d.again.ask&&d.again2.d3&&!d.again2.ask&&d.reopened.ask&&!d.reopened.d3&&!pg.errs.length});
/* Building at its own points: all the furniture of a large building, and a building past the whole-building line. Walls on a typical floor, so few are stored and many are counted */
const askBldRun=(phone,W,furn,all)=>safe(async(pg,d)=>{pg.on('dialog',x=>x.accept().catch(()=>{}));
  const tall=n=>ev(pg,([W,n])=>{const ty=Array.from({length:W},(_,i)=>({id:'w'+i,t:'wall',pts:[[i%40*300,Math.floor(i/40)*300],[i%40*300+200,Math.floor(i/40)*300]],th:100,closed:false,gid:null}));window.__osp.openPlanText(JSON.stringify({app:'layout-planner',v:8,name:'T'+n,pid:'pidT'+n,objs:ty,bld:{active:'L0',typical:ty,levels:Array.from({length:n},(_,i)=>({id:'L'+i,kind:'L',unique:false,fit:[],names:{}}))}}),'t.json')},[W,n]);
  const st=()=>ev(pg,()=>{const m=document.querySelector('#d3-ask'),on=!!m&&!m.hidden;return{ask:on,d3:window.__osp.is3D(),furn:document.querySelector('#v3-furn').value,txt:on?m.textContent:''}}),press=async q=>{await ev(pg,q=>document.querySelector(q).click(),q);await w(pg,500)},all3=()=>ev(pg,()=>{const e=document.querySelector('#v3-furn');e.value='all';e.dispatchEvent(new Event('change'))});
  await tall(furn);await press('#vbld');await pg.waitForFunction(()=>window.__osp.is3D(),null,{timeout:30000}).catch(()=>{});await w(pg,800);d.bld=await st();await all3();await w(pg,400);d.furn=await st();if(!d.furn.ask)return false;await press('#d3-ask [data-d3a="no"]');d.left=await st();await all3();await w(pg,300);await press('#d3-ask [data-d3a="yes"]');await w(pg,1200);d.yes=await st();await press('#v2d');
  await tall(all);await ev(pg,()=>window.__osp.addObjs(Array.from({length:700},(_,i)=>({id:'t'+i,t:'text',x:i*50,y:-500,text:'a',size:200,gid:null})),false));await w(pg,300);await ev(pg,()=>{const e=document.querySelector('#v3-furn');e.value='active'});await press('#vbld');d.all=await st();
  return d.bld.d3&&!d.bld.ask&&d.furn.d3&&d.furn.furn==='active'&&/Leave it as it is/.test(d.furn.txt)&&d.left.d3&&!d.left.ask&&d.left.furn==='active'&&d.yes.d3&&!d.yes.ask&&d.yes.furn==='all'&&d.all.ask&&!d.all.d3&&/building/.test(d.all.txt)&&/Stay in 2D/.test(d.all.txt)&&!pg.errs.length});
/* the largest test tower is never asked about, whatever Building shows */
const tower3Run=safe(async(pg,d)=>{const tw=await ev(pg,MAKE,20);await ev(pg,t=>window.__osp.openPlanText(t,'tower.json'),tw.txt);await w(pg,400);d.n=await ev(pg,()=>window.__osp.planPieces(JSON.parse(window.__osp.planJSON())).n);d.r={};for(const [k,q]of[['v3d','#v3d'],['bld','#vbld'],['all','']]){await ev(pg,q=>{if(q)document.querySelector(q).click();else{const e=document.querySelector('#v3-furn');e.value='all';e.dispatchEvent(new Event('change'))}},q);await pg.waitForFunction(()=>window.__osp.is3D(),null,{timeout:30000});await w(pg,1500);d.r[k]=await ev(pg,()=>[window.__osp.is3D(),!(document.querySelector('#d3-ask')||{hidden:true}).hidden,document.querySelector('#v3-furn').value])}
  return d.n>11000&&Object.values(d.r).every(x=>x[0]&&!x[1])&&d.r.all[2]==='all'&&!pg.errs.length});
export const checks=[
{id:'s-csp-app',name:'The web build runs under its Content-Security-Policy: no violation while a PDF is loaded, 3D and Building view open, a picture is exported, and the assistant talks to Ollama on this computer; script written into the page does not run; the policy allows no eval and no inline script',
 open:false,timeout:180000,
 run:safe(async(_,d,H)=>{const srv=await serveDeploy(),F=await fakeOllama();const ctx=await H.b.newContext({viewport:{width:1400,height:900}});
  try{const pg=await ctx.newPage(),errs=[];pg.on('pageerror',e=>errs.push('PE:'+e.message));pg.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
   await pg.addInitScript(()=>{window.__csp=[];document.addEventListener('securitypolicyviolation',e=>window.__csp.push(e.violatedDirective+' '+e.blockedURI+' '+(e.sample||'')))});
   const r=await pg.goto(srv.url+'/',{waitUntil:'load'});d.csp=r.headers()['content-security-policy']||'';await pg.waitForFunction(()=>document.querySelector('#lib-list')&&document.querySelector('#plan'));await w(pg,500);
   await pg.setInputFiles('#f-plan',{name:'small.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(plan('Small',[room('r1',0)])))});await w(pg,400);
   await pg.setInputFiles('#f-under',{name:'plan.pdf',mimeType:'application/pdf',buffer:PDF});await pg.waitForFunction(()=>/^data:image/.test(document.querySelector('#under-img').getAttribute('href')||''),null,{timeout:20000});d.pdf=true;
   await pg.evaluate(()=>document.querySelector('#v3d').click());await pg.waitForFunction(()=>!!window.THREE&&document.querySelector('#v3 canvas'),null,{timeout:30000});await w(pg,600);await pg.evaluate(()=>document.querySelector('#vbld').click());await w(pg,1200);await pg.evaluate(()=>document.querySelector('#v2d').click());await w(pg,300);
   const dl=pg.waitForEvent('download',{timeout:15000}).catch(()=>null);await pg.evaluate(()=>{window.showSaveFilePicker=undefined;document.querySelector('#m-png').click()});const D=await dl;d.png=D&&D.suggestedFilename();
   d.ollama=await pg.evaluate(async u=>{const r=await fetch(u.replace('127.0.0.1','localhost')+'/api/tags');return(await r.json()).models.length},F.url);
   d.before=await pg.evaluate(()=>window.__csp.splice(0));
   d.inject=await pg.evaluate(async()=>{const e=document.createElement('div');e.innerHTML='<img src="x:" onerror="window.__pwned=1">';document.body.appendChild(e);const s=document.createElement('script');s.textContent='window.__pwned=2';document.body.appendChild(s);/* from a timer: code the test tool runs itself is let through */let ev='';setTimeout(()=>{try{ev=new Function('return 1')()}catch(x){ev='blocked'}},0);await new Promise(r=>setTimeout(r,300));return{pwned:window.__pwned||0,ev,seen:window.__csp.length}});
   d.errs=errs.filter(e=>!/Content Security Policy|x:/.test(e)).slice(0,4);
   const src=(d.csp.match(/script-src ([^;]*)/)||[])[1]||'';
   return d.pdf&&/\.png$/.test(d.png||'')&&d.ollama>0&&!d.before.length&&!d.errs.length&&d.inject.pwned===0&&d.inject.ev==='blocked'&&d.inject.seen>=2&&/^'self'( 'sha256-[^']+')+$/.test(src)&&/object-src 'none'/.test(d.csp)&&/base-uri 'none'/.test(d.csp)&&/frame-ancestors 'self'/.test(d.csp)}
  finally{await ctx.close();F.close();srv.close()}})},
{id:'s-csp-landing',name:'The book landing page and its handover to the app run under the Content-Security-Policy with no violation, with the fonts, rug and script it loads',
 open:false,solo:true,timeout:120000,
 run:safe(async(_,d,H)=>{const srv=await serveDeploy();const ctx=await H.b.newContext({viewport:{width:1400,height:900}});
  try{const pg=await ctx.newPage(),errs=[];pg.on('pageerror',e=>errs.push('PE:'+e.message));
   await pg.addInitScript(()=>{window.__csp=[];document.addEventListener('securitypolicyviolation',e=>window.__csp.push(e.violatedDirective+' '+e.blockedURI));/* as landing.mjs does: the 3D book, small, on the test machine's software graphics */window.__SB_PROFILE='high';window.__SB_TIER='low';try{localStorage.setItem('storeybook.forceBook','1')}catch(e){}});
   await pg.goto(srv.url+'/',{waitUntil:'load'});await pg.waitForFunction(()=>window.sbLanding&&window.sbLanding.state&&window.sbLanding.state.fade>=1&&document.querySelector('#sbl-root'),null,{timeout:80000});await w(pg,1500);
   d.v=await pg.evaluate(()=>window.__csp);d.root=await pg.evaluate(()=>!!document.querySelector('#sbl-root'));d.errs=errs.slice(0,3);return d.root&&!d.v.length&&!errs.length}
  finally{await ctx.close();srv.close()}})},
{id:'s-proxy-where',name:'AI service: the models, the specialists and the daily allowance come from the deployment that answers, not from the Origin the caller writes: the live site gives live ones to a preview Origin; a preview address, or SB_DEPLOYMENT = preview, gives preview ones; SB_DEPLOYMENT = live and the release branch are always live',
 open:false,timeout:60000,
 run:safe(async(_,d)=>{const F=await fakeAnthropic(),X=await fakeProxy(F.url);try{let n=0;const chk=async(host,origin)=>{const j=await(await ask(X,host,origin,'192.0.2.'+(++n),'/check')).json();return{m:(j.models||[]).length,s:(j.specialists||[]).length,q:j.left&&j.left.quick,a:j.left&&j.left.import}};
   const model=async(host,origin)=>{const k=F.got.length;const r=await ask(X,host,origin,'192.0.2.'+(++n),'/v1/messages',{model:'claude-opus-5-5',messages:[{role:'user',content:'hi'}]});await r.text();return((F.got[k]||{}).b||{}).model};
   d.liveLive=await chk(LIVE,LIVE);d.livePrev=await chk(LIVE,PREV);d.prevPrev=await chk(PREV,PREV);d.prevLive=await chk(PREV,LIVE);d.other=await chk('https://proxy',PREV);
   d.mLive=await model(LIVE,PREV);d.mPrev=await model(PREV,PREV);
   X.env.SB_DEPLOYMENT='live';d.setLive=await chk('https://abc123.storeybook.pages.dev',PREV);X.env.SB_DEPLOYMENT='preview';d.setPrev=await chk(LIVE,LIVE);X.env.SB_DEPLOYMENT='typo';d.setBad=await chk(PREV,PREV);delete X.env.SB_DEPLOYMENT;X.env.CF_PAGES_BRANCH='release';d.branch=await chk(PREV,PREV);
   /* agent jobs (drawing imports, designs from requirements): 5 live, 20 on a preview (owner, 22 Dec 2026) */const L=x=>x.m===2&&x.s===4&&x.q===50&&x.a===5,P=x=>x.m===3&&x.s===5&&x.q===300&&x.a===20;
   return L(d.liveLive)&&L(d.livePrev)&&P(d.prevPrev)&&P(d.prevLive)&&L(d.other)&&d.mLive==='claude-sonnet-5-5'&&d.mPrev==='claude-opus-5-5'&&L(d.setLive)&&P(d.setPrev)&&L(d.setBad)&&L(d.branch)}finally{F.close();X.close()}})},
{id:'s-proxy-count',name:'AI service: a request whose daily count cannot be written is refused with a clear message and never reaches Claude; one refused write is tried again; side-by-side requests are all counted while the store takes one write a second; the 51st is still refused',
 open:false,timeout:90000,
 run:safe(async(_,d)=>{const F=await fakeAnthropic(),X=await fakeProxy(F.url);try{const L=X.env.LIMITS,put0=L.put;const msg={messages:[{role:'user',content:'hi'}]},go=async ip=>{const r=await ask(X,LIVE,LIVE,ip,'/v1/messages',msg);const t=await r.text();return{st:r.status,t}};
   L.put=async()=>{throw new Error('KV put() limit exceeded for the day.')};const k=F.got.length;const a=await go('198.18.0.1');d.full={st:a.st,type:(()=>{try{return JSON.parse(a.t).error.type}catch(e){return''}})(),sent:F.got.length-k};
   let fails=1;L.put=async(...q)=>{if(fails-->0)throw new Error('429');return put0(...q)};d.again=(await go('198.18.0.2')).st;
   /* one write a second for a key, as Cloudflare allows */let last=0;L.put=async(...q)=>{const now=Date.now();if(now-last<1000)throw new Error('KV PUT failed: 429 Too Many Requests');last=now;return put0(...q)};
   const five=await Promise.all([1,2,3,4,5].map(()=>go('198.18.0.3')));d.five=five.map(x=>x.st);await new Promise(r=>setTimeout(r,1100));L.put=put0;d.left=(await(await ask(X,LIVE,LIVE,'198.18.0.3','/check')).json()).left.quick;
   for(let i=0;i<45;i++)await go('198.18.0.3');d.n51=(await go('198.18.0.3')).st;
   return d.full.st===503&&d.full.type==='limit_unavailable'&&d.full.sent===0&&d.again===200&&d.five.every(x=>x===200)&&d.left===45&&d.n51===429}finally{F.close();X.close()}})},
{id:'s-example',name:'See an example, on the start card of the web build, with no passcode: it opens a five-storey office in the Building view; the page sends nothing (no call to the AI service, no upload), a change to it is kept in this browser, and asking the AI from there still asks for the passcode and sends nothing',open:false,timeout:120000,run:exampleRun({viewport:{width:1400,height:900}})},
{id:'s-example-phone',name:'The same on a phone, with a button 44 px or more',open:false,timeout:120000,run:exampleRun({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2})},
{id:'s-proxy-shut',name:'AI service with no passcode, or a wrong one: every address it answers refuses with 401, nothing is written to its store and Claude is never called',open:false,timeout:60000,
 run:safe(async(_,d)=>{const F=await fakeAnthropic(),X=await fakeProxy(F.url);let puts=0;const p0=X.env.LIMITS.put;X.env.LIMITS.put=async(...a)=>{puts++;return p0(...a)};
  try{const k=F.got.length;d.st={};for(const p of['/check','/v1/messages','/import','/import/status','/import/stop','/upload','/design','/design/status','/design/reply','/photos'])for(const pass of['','wrong']){const r=await X.call(new Request(LIVE+'/api/ai'+p,{method:'POST',headers:{'content-type':'application/json',origin:LIVE,'cf-connecting-ip':'198.18.1.1',...(pass?{'x-app-pass':pass}:{})},body:'{}'}));await r.text();d.st[p+' '+pass]=r.status}
   d.puts=puts;d.sent=F.got.length-k;return Object.values(d.st).every(x=>x===401)&&!d.puts&&!d.sent}finally{F.close();X.close()}})},
{id:'p-ai-fold',name:'Phone: pressing Accept in the AI window folds the window away, so the accepted plan is in view; one tap on its bubble brings it back; an answer kept without a press leaves an open window open',open:{phone:true,sample:false},timeout:90000,run:foldRun(true)},
{id:'s-ai-fold',name:'Computer: pressing Accept leaves the AI window open beside the plan, as before',open:{sample:false,viewport:{width:1400,height:900}},timeout:90000,run:foldRun(false)},
{id:'s-cap-pieces',name:'A plan file with a hostile number of pieces does not freeze the app: 5,000 floors, or two million pieces made by repeating a typical floor, are refused with a message that says how many; a floor of 70,000 pieces is refused too; a floor of 10,000, or a building of 120,000, asks first, and No opens nothing; an ordinary plan and a 20-storey tower of 11,000 open without a question. The limits are the measured ones (493-plan-guard.js)',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:120000,
 run:safe(async(pg,d)=>{const asks=[];pg.on('dialog',x=>{if(/pieces/.test(x.message()))asks.push(x.message());x.dismiss().catch(()=>{})});
   const open=async(nm,mk)=>{const t0=Date.now();const r=await ev(pg,([nm,mk])=>{const o=window.__osp;o.toastOff&&o.toastOff();const n0=o.tabsRaw().length;const t=performance.now();o.openPlanText((new Function('return ('+mk+')()'))(),nm);return{ms:Math.round(performance.now()-t),toast:document.querySelector('#toast').textContent,n:o.S().objs.length,tabs:o.tabsRaw().length-n0}},[nm,mk.toString()]);return{...r,wall:Date.now()-t0}};
   d.lim=await ev(pg,()=>window.__osp.planLimits());
   d.floors=await open('floors.json',()=>JSON.stringify({app:'layout-planner',v:8,name:'F',objs:[],bld:{active:'L0',typical:[],levels:Array.from({length:5000},(_,i)=>({id:'L'+i,kind:'L',unique:false,fit:[],names:{}}))}}));
   d.rep=await open('rep.json',()=>{const ty=Array.from({length:4000},(_,i)=>({id:'w'+i,t:'wall',pts:[[i*10,0],[i*10,500]],th:100}));return JSON.stringify({app:'layout-planner',v:8,name:'R',objs:ty,bld:{active:'L0',typical:ty,levels:Array.from({length:500},(_,i)=>({id:'L'+i,kind:'L',unique:false,fit:[],names:{}}))}})});
   d.many=await open('many.json',()=>JSON.stringify({app:'layout-planner',v:8,name:'Many',objs:Array.from({length:70000},(_,i)=>({id:'t'+i,t:'text',x:i,y:0,text:'a'}))}));
   d.n0=asks.length;
   d.big=await open('big.json',()=>JSON.stringify({app:'layout-planner',v:8,name:'Big floor',objs:Array.from({length:10000},(_,i)=>({id:'t'+i,t:'text',x:i,y:0,text:'a'}))}));
   d.tall=await open('tall.json',()=>{const ty=Array.from({length:1000},(_,i)=>({id:'t'+i,t:'text',x:i,y:0,text:'a'}));return JSON.stringify({app:'layout-planner',v:8,name:'Tall',objs:ty,bld:{active:'L0',typical:ty,levels:Array.from({length:120},(_,i)=>({id:'L'+i,kind:'L',unique:false,fit:[],names:{}}))}})});
   d.asks=asks.slice();const tw=await ev(pg,MAKE,20);d.tower=await ev(pg,t=>window.__osp.planPieces(JSON.parse(t)),tw.txt);
   d.pts=await ev(pg,()=>window.__osp.planPieces({objs:[{t:'wall',pts:Array.from({length:50000},(_,i)=>[i,0])}]}).n);
   d.ok=await open('ok.json',()=>JSON.stringify({app:'layout-planner',v:8,name:'Fine',objs:[{id:'a',t:'text',x:0,y:0,text:'a'}]}));
   return/5,000 floors/.test(d.floors.toast)&&d.floors.n===0&&/2,400,000 pieces/.test(d.rep.toast)&&d.rep.n===0&&d.rep.ms<3000&&d.many.n===0&&/70,000 pieces on one floor/.test(d.many.toast)&&d.n0===0&&d.asks.length===2&&/10,000 pieces on one floor/.test(d.asks[0])&&/120,000 pieces\./.test(d.asks[1])&&d.big.n===0&&d.tall.n===0&&d.tower.n>11000&&d.tower.n<d.lim.ask.all&&d.tower.floor<2000&&d.lim.ask.floor===8000&&d.lim.max.all===300000&&d.pts>=5000&&d.ok.n===1&&asks.length===2})},
{id:'p-cap-phone',name:'A phone has lower limits than a computer: a floor of 3,000 pieces asks first, one of 9,000 is refused with advice to open it on a computer, and the example office opens without a question; but a plan already kept in My plans in this browser is never refused, only asked about',
 open:{phone:true,sample:false},timeout:120000,
 run:safe(async(pg,d)=>{const asks=[];pg.on('dialog',x=>{asks.push(x.message());x.accept().catch(()=>{})});
   const open=n=>ev(pg,n=>{const o=window.__osp;o.openPlanText(JSON.stringify({app:'layout-planner',v:8,name:'P'+n,pid:'pid'+n,objs:Array.from({length:n},(_,i)=>({id:'t'+i,t:'text',x:i,y:0,text:'a'}))}),'p.json');return{n:o.S().objs.length,toast:document.querySelector('#toast').textContent}},n);
   d.lim=await ev(pg,()=>window.__osp.planLimits());d.no=await open(9000);d.asked0=asks.length;d.ask=await open(3000);d.asked1=asks.length;
   await ev(pg,()=>window.__osp.exampleOpen());await w(pg,400);d.eg=await ev(pg,()=>{const o=window.__osp;return{...o.planPieces(o.S()),name:o.S().name}});d.asked2=asks.length;
   await ev(pg,async()=>{const o=window.__osp;const p=JSON.parse(o.planJSON());p.pid='pidMine';p.name='Mine';p.bld=null;p.objs=Array.from({length:9000},(_,i)=>({id:'t'+i,t:'text',x:i,y:0,text:'a'}));o.PLANS.put(p);o.PLANS.flush();await new Promise(r=>setTimeout(r,800));await o.openStoredPlan('pidMine')});await w(pg,500);d.mine=await ev(pg,()=>({n:window.__osp.S().objs.length,name:window.__osp.S().name}));d.asked3=asks.length;
   return d.lim.max.floor===7500&&d.no.n===0&&/9,000 pieces on one floor/.test(d.no.toast)&&/on a computer/.test(d.no.toast)&&d.asked0===0&&d.ask.n===3000&&d.asked1===1&&d.eg.name==='Example office'&&d.eg.floor<2000&&d.asked2===1&&d.mine.n===9000&&d.mine.name==='Mine'&&d.asked3===2&&!pg.errs.length})},
{id:'s-ask-3d',name:'Computer: a floor of more than 8,000 pieces is not drawn in 3D before a question with "Stay in 2D" first and "Open 3D anyway" second, by every way in: the 3D, Building and view buttons, Tab, 1 and 3, Search, Walk, the AI commands, a standard view, and a file, a tab or an edit that arrives while 3D is on; a yes opens what was asked for and is remembered until the plan is closed; 8,000 pieces are not asked about',open:{sample:false,viewport:{width:1400,height:900}},timeout:180000,run:ask3Run(false,8000)},
{id:'p-ask-3d',name:'The same on a phone, over 2,000 pieces, with buttons 44 px tall',open:{phone:true,sample:false},timeout:180000,run:ask3Run(true,2000)},
{id:'s-ask-3d-building',name:'Computer: Building asks before it draws all the furniture of a building of more than 16,000 pieces (a no leaves Building as it was, a yes shows it), and before a building of more than 300,000 pieces',open:{sample:false,viewport:{width:1400,height:900}},timeout:180000,run:askBldRun(false,1000,14,250)},
{id:'p-ask-3d-building',name:'The same on a phone, over 14,000 and 80,000 pieces',open:{phone:true,sample:false},timeout:180000,run:askBldRun(true,500,24,133)},
{id:'s-ask-3d-tower',name:'The largest test tower (about 11,000 pieces) is never asked about in 3D or Building, with all its furniture on show too',open:{sample:false,viewport:{width:1400,height:900}},timeout:180000,run:tower3Run},
{id:'p-ask-3d-tower',name:'The same on a phone',open:{phone:true,sample:false},timeout:180000,run:tower3Run},
{id:'s-twin-file',name:'The same plan file opened twice: both tabs keep the id until one is changed; the changed copy becomes a plan of its own, so after edits in both, the tabs, My plans and a reload hold both edits, and neither has written over the other; Undo in the copy still works',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:120000,
 run:safe(async(pg,d)=>{const txt=JSON.stringify(plan('Twice',[room('r1',0),label('t0','start')],{pid:'pidTwice'}));
   await ev(pg,t=>window.__osp.openPlanText(t,'twice.json'),txt);await w(pg,300);await addText(pg,'e1','edit in one');await w(pg,2600);
   await ev(pg,t=>window.__osp.openPlanText(t,'twice.json'),txt);await w(pg,300);d.opened=await ev(pg,()=>{const o=window.__osp;return{pid:o.S().pid,twin:o.twinOf(o.curTab()),n:o.tabsRaw().length}});
   d.look=await holds(pg);await addText(pg,'e2','edit in two');d.both=await holds(pg);
   await ev(pg,()=>window.__osp.undo());await w(pg,100);d.undone=await ev(pg,()=>window.__osp.S().objs.filter(x=>x.t==='text').length);await ev(pg,()=>window.__osp.redo());
   /* back in the first tab, one more edit there */await ev(pg,()=>{const o=window.__osp;document.querySelector(`#ptabs [data-tab="${o.tabsRaw().find(t=>t!==o.curTab()).id}"]`).click()});await addText(pg,'e3','more in one');d.end=await holds(pg);
   await pg.reload({waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S);d.re=await holds(pg);
   const good=h=>{const S=h.store.map(x=>x.texts.join('|')),T=h.tabs.map(x=>x.texts.join('|'));return T.length===2&&new Set(h.tabs.map(x=>x.pid)).size===2&&[S,T].every(L=>L.some(x=>/edit in one/.test(x)&&!/edit in two/.test(x))&&L.some(x=>/edit in two/.test(x)&&!/edit in one/.test(x)))};
   return d.opened.pid==='pidTwice'&&d.opened.twin&&d.opened.n===2&&d.look.store.some(x=>x.pid==='pidTwice'&&x.texts.includes('edit in one'))&&good(d.both)&&d.undone===1&&good(d.end)&&good(d.re)&&d.re.store.some(x=>x.pid==='pidTwice'&&x.texts.includes('more in one'))&&!pg.errs.length})},
{id:'s-twin-stored',name:'A plan file older than the copy My plans kept: opening and changing it leaves the newer work in My plans and becomes a plan of its own; a file that matches the kept copy goes on as the same plan',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:90000,
 run:safe(async(pg,d)=>{const close=()=>ev(pg,()=>{window.confirm=()=>true;const o=window.__osp;o.closeTab(o.curTab())});
   const t0=JSON.stringify(plan('Kept',[room('r1',0),label('t0','start')],{pid:'pidKept',saved:new Date(Date.now()-3600e3).toISOString()}));
   await ev(pg,t=>window.__osp.openPlanText(t,'kept.json'),t0);await w(pg,200);await addText(pg,'e1','newer work');const now=await ev(pg,()=>window.__osp.planJSON());await w(pg,2600);await close();
   await ev(pg,t=>window.__osp.openPlanText(t,'kept.json'),t0);await w(pg,500);d.toast=await ev(pg,()=>document.querySelector('#toast').textContent);await addText(pg,'e2','older file edited');d.a=await holds(pg);await close();
   await ev(pg,t=>window.__osp.openPlanText(t,'kept.json'),now);await w(pg,500);d.same=await ev(pg,()=>window.__osp.twinOf(window.__osp.curTab()));await addText(pg,'e3','carried on');d.b=await holds(pg);
   const A=d.a.store.find(x=>x.pid==='pidKept'),B=d.b.store.find(x=>x.pid==='pidKept');
   return/newer work/.test(d.toast)&&A&&A.texts.includes('newer work')&&!A.texts.includes('older file edited')&&d.a.store.some(x=>x.pid!=='pidKept'&&x.texts.includes('older file edited'))&&!d.same&&B.texts.includes('newer work')&&B.texts.includes('carried on')&&!pg.errs.length})},
{id:'s-twin-windows',name:'One plan file open twice, with two windows on the same tabs: an edit to the copy in each window at the same time gives the copy one id in both, and both edits are kept in both windows',
 open:false,timeout:120000,
 run:safe(async(_,d,H)=>{const ctx=await H.b.newContext({viewport:{width:1400,height:900}});try{const go=async()=>{const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(H.devFile(),{waitUntil:'load'});await p.waitForFunction(()=>window.__osp&&window.__osp.S);return p};
   const A=await go();const txt=JSON.stringify(plan('Win',[room('r1',0),label('t0','start')],{pid:'pidWin'}));for(let i=0;i<2;i++){await ev(A,t=>window.__osp.openPlanText(t,'win.json'),txt);await w(A,900)}
   const B=await go();await w(B,900);d.start=await ev(B,()=>({n:window.__osp.tabsRaw().length,twin:window.__osp.twinOf(window.__osp.curTab()),pid:window.__osp.S().pid}));
   await Promise.all([addText(A,'a1','from A'),addText(B,'b1','from B')]);await w(A,4000);
   const st=p=>ev(p,()=>{const o=window.__osp;return{pid:o.S().pid,t:o.S().objs.filter(x=>x.t==='text').map(x=>x.text).sort(),n:o.tabsRaw().length}});d.A=await st(A);d.B=await st(B);
   return d.start.n===2&&d.start.twin&&d.A.pid===d.B.pid&&d.A.pid!=='pidWin'&&[d.A,d.B].every(x=>x.n===2&&x.t.includes('from A')&&x.t.includes('from B'))&&!A.errs.length&&!B.errs.length}finally{await ctx.close()}})},
{id:'s-label-undo',name:'Undo straight after placing a text label, with the cursor still in its text box, takes the label off the plan; Redo brings it back; once something is typed Undo belongs to the text box; the box does not take the keyboard back after another press',
 open:true,timeout:60000,
 run:safe(async(pg,d)=>{await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.setTool('text')});const n=()=>ev(pg,()=>window.__osp.S().objs.filter(x=>x.t==='text').length),box=()=>ev(pg,()=>document.activeElement&&document.activeElement.id==='f-text');
   await pg.mouse.click(700,420);await w(pg,250);d.placed=[await n(),await box()];await pg.keyboard.press('Control+z');await w(pg,150);d.undone=await n();await pg.keyboard.press('Control+y');await w(pg,150);d.redone=await n();
   await ev(pg,()=>window.__osp.setTool('text'));await pg.mouse.click(640,520);await w(pg,250);await pg.keyboard.type('ab');await pg.keyboard.press('Control+z');await w(pg,150);d.typed=await n();
   /* a press elsewhere in the first moments keeps the keyboard */await ev(pg,()=>{window.__osp.setTool('text');document.activeElement.blur()});d.kept=await ev(pg,async()=>{const svg=document.querySelector('#plan'),r=svg.getBoundingClientRect(),f=(t,x,y)=>svg.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerId:1,button:0,buttons:t==='pointerup'?0:1,isPrimary:true}));
     f('pointerdown',r.left+600,r.top+300);f('pointerup',r.left+600,r.top+300);const q=document.querySelector('#pname');q.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1,button:0,isPrimary:true}));q.focus();await new Promise(r=>setTimeout(r,300));return document.activeElement.id});
   return d.placed[0]===1&&d.placed[1]&&d.undone===0&&d.redone===1&&d.typed===2&&d.kept==='pname'&&!pg.errs.length})},
{id:'s-big-share',name:'3D view: pieces of furniture that are the same share one model; a painted one and a different size keep their own, painting one leaves its twins alone, and each still takes its own click',
 open:true,timeout:90000,
 run:safe(async(pg,d)=>{await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());const A=[0,1,2,3].map(i=>Object.assign(o.devFromLib('CH-MTG',i*1500,0),{id:'c'+i,r:i*30}));A[2].faces={0:'#ff0000'};A[3].w+=100;o.addObjs(A,false);document.querySelector('#v3d').click()});await w(pg,1500);
   d.r=await ev(pg,()=>{const o=window.__osp,T=o.T3(),of=id=>{const l=[];T.group.children.find(g=>g.userData.id===id).traverse(m=>{if(m.isMesh)l.push([m.geometry.uuid,m.material.color.getHexString()])});return l};const a=['c0','c1','c2','c3'].map(of),shared=(x,y)=>x.length===y.length&&x.every((m,i)=>m[0]===y[i][0]);
     const place=['c0','c1'].map(id=>T.group.children.find(g=>g.userData.id===id).position.x);return{parts:a.map(x=>x.length),twin:shared(a[0],a[1]),painted:shared(a[0],a[2]),wide:shared(a[0],a[3]),red:a.map(l=>l.filter(m=>m[1]==='ff0000').length),place}});
   return d.r.twin&&!d.r.painted&&!d.r.wide&&d.r.red[0]===0&&d.r.red[1]===0&&d.r.red[2]===1&&Math.abs(d.r.place[1]-d.r.place[0]-1.5)<1e-6&&!pg.errs.length})},
{id:'s-big-building',name:'Building view of a big building: drawn in few calls, the picture is the same as drawn piece by piece, a window selected afterwards is still highlighted, and an edit does not make the graphics card compile its programs again',
 open:true,timeout:170000,
 run:safe(async(pg,d)=>{const r=await pg.evaluate(MAKE,10);await ev(pg,t=>{const o=window.__osp;o.openPlanText(t,'big.json');document.querySelector('#v3d').click()},r.txt);await w(pg,1500);await ev(pg,()=>document.querySelector('#vbld').click());await w(pg,2500);
   d.r=await ev(pg,()=>{const o=window.__osp,T=o.T3(),R=T.renderer,gl=R.getContext(),W=gl.drawingBufferWidth,H=gl.drawingBufferHeight;const shot=()=>{o.build3D();R.shadowMap.needsUpdate=true;R.render(T.scene,T.camera);const b=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,b);return{b,calls:R.info.render.calls,tris:R.info.render.triangles,merged:o.bldMerged()}};
     const A=shot();o.bldMergeAt(1e9);const B=shot();o.bldMergeAt(2000);let n=0;for(let i=0;i<A.b.length;i+=4)if(Math.abs(A.b[i]-B.b[i])+Math.abs(A.b[i+1]-B.b[i+1])+Math.abs(A.b[i+2]-B.b[i+2])>24)n++;let ink=0;for(let i=0;i<A.b.length;i+=4)if(A.b[i]!==A.b[0])ink++;
     shot();let links=0;const f=gl.linkProgram;gl.linkProgram=function(p){links++;return f.call(gl,p)};shot();gl.linkProgram=f;
     const win=o.S().objs.find(x=>x.code==='WN1800').id;o.setSel([win]);o.draw();let lit=0;T.group.traverse(m=>{let p=m;while(p&&!p.userData.id)p=p.parent;if(m.isMesh&&p&&p.userData.id===win&&m.material.emissive&&m.material.emissive.getHex())lit++});
     return{calls:A.calls,was:B.calls,merged:A.merged,mergedOff:B.merged,tris:[A.tris,B.tris],differ:+(n/(W*H)).toFixed(5),ink:+(ink/(W*H)).toFixed(3),links,lit}});
   return d.r.merged>2000&&d.r.mergedOff===0&&d.r.calls<d.r.was/4&&d.r.tris[0]===d.r.tris[1]&&d.r.differ<0.002&&d.r.ink>0.1&&d.r.links===0&&d.r.lit>0&&!pg.errs.length})},
{id:'s-redo-hand',name:'Undo and Redo with a Move copy still in hand (SketchUp keys): Undo puts the copy down and nothing else, the step that could be redone is still there, and Redo brings back exactly that step',
 open:true,timeout:60000,
 run:safe(async(pg,d)=>{await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs([Object.assign(o.devFromLib('WS1470',0,0),{id:'d1'})],false);o.addObjs([{id:'t',t:'text',x:0,y:3000,text:'x',size:250,gid:null}],false);o.fit();o.undo();o.setTool('su-move')});await w(pg,300);await drawn(pg);/* the desk is on the plan before it is clicked */
   const st=()=>ev(pg,()=>window.__osp.S().objs.map(o=>o.id+':'+Math.round(o.x))),p=await ev(pg,()=>{const V=window.__osp.V,r=document.querySelector('#plan').getBoundingClientRect();return[r.left-V.x*V.k,r.top-V.y*V.k]});
   await pg.mouse.click(p[0],p[1]);await pg.keyboard.press('Control');await pg.mouse.move(p[0]+90,p[1]+40);await w(pg,150);d.hand=await st();d.held=await ev(pg,()=>window.__osp.suHeld());await pg.click('#b-undo');await w(pg,150);d.undo=await st();await pg.click('#b-redo');await w(pg,150);d.redo=await st();
   return d.held&&d.hand.length===2&&d.undo.join()==='d1:0'&&d.redo.join()==='d1:0,t:0'&&!pg.errs.length})},
];
