/* Run a real reference build on a deployed StoreyBook: open the site, attach reference pictures, send the request to the shared AI, wait for the
   preview, and save what it said and photographs of what it built. For tuning reference builds against the real model (owner's request, 11 Dec 2026).
   The passcode is never in this script: the environment's network layer adds it to requests to the site.
     node test/tools/ref-ai.mjs <site url> <out dir> "<request>" [picture ...]     (REF_MODEL=<model id> to choose the model)
   Each run spends real AI requests. */
import fs from 'fs';import path from 'path';import {createRequire} from 'module';
const req=createRequire(path.join(process.env.SB_TOOLS||path.resolve('node_modules'),'x.js'));const {chromium}=req('playwright');
const [,,site,out,ask,...pics]=process.argv;if(!site||!out||!ask){console.error('usage: ref-ai.mjs <site> <out dir> "<request>" [pictures]');process.exit(2)}
fs.mkdirSync(out,{recursive:true});const proxy=process.env.HTTPS_PROXY||process.env.https_proxy;
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader',/* the app looks up photos only when it is not under an automated test */'--disable-blink-features=AutomationControlled'],proxy:proxy?{server:proxy}:undefined});
const ctx=await b.newContext({viewport:{width:1400,height:800},acceptDownloads:true});/* Save then gives a download this script can read, not the browser's own file dialog */await ctx.addInitScript(()=>{try{Object.defineProperty(window,'showSaveFilePicker',{value:undefined,configurable:true})}catch(e){}});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',d=>d.accept().catch(()=>{}));
/* what each AI request used, read from the answer the service streams back (no content kept): for cost per build */
const use={requests:0,input:0,output:0,cache_read:0,cache_write:0,web_searches:0},pend=[];
pg.on('response',r=>{if(!/\/api\/ai\/v1\/messages/.test(r.url())||r.request().method()!=='POST')return;pend.push(r.text().then(t=>{use.requests++;let out=0;for(const line of t.split('\n')){if(!line.startsWith('data:'))continue;let j;try{j=JSON.parse(line.slice(5))}catch(e){continue}const u=(j.message&&j.message.usage)||j.usage;if(!u)continue;if(j.type==='message_start'){/* the model that really answered, as the service reports it */if(j.message&&j.message.model){use.models=use.models||[];if(!use.models.includes(j.message.model))use.models.push(j.message.model)}use.input+=u.input_tokens||0;use.cache_read+=u.cache_read_input_tokens||0;use.cache_write+=u.cache_creation_input_tokens||0}if(u.output_tokens!=null)out=Math.max(out,u.output_tokens);if(j.type==='message_delta'){const w=u.server_tool_use&&u.server_tool_use.web_search_requests;if(w)use.web_searches+=w}}use.output+=out}).catch(()=>{}))});
await pg.goto(site.replace(/\/+$/,'')+'/#osp-debug',{waitUntil:'load',timeout:90000});
const hook=await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000}).then(()=>true).catch(()=>false);
if(!hook){/* the deployed build has no test hook: drive it by its own controls only */}
const imgs=pics.map(f=>'data:image/jpeg;base64,'+fs.readFileSync(f).toString('base64'));
await pg.evaluate(async([imgs,names])=>{const P=JSON.parse(localStorage.getItem('osk-prefs')||'{}');},[imgs,pics.map(f=>path.basename(f))]);
/* connect: Claude tab, a placeholder passcode (the real one rides in a header the network adds) */
await pg.click('#ai-dot');await pg.waitForTimeout(800);await pg.click('#ai-tabs [data-prov=claude]');await pg.waitForTimeout(300);
await pg.click('#ai-panel [data-ai=set]');await pg.waitForTimeout(300);await pg.fill('#ai-pass','proxy-injected');await pg.dispatchEvent('#ai-pass','change');await pg.waitForTimeout(200);
{const c=await pg.$('#ai-panel [data-ai=test]');/* greyed out once connected */if(c&&await c.isEnabled())await c.click()}await pg.waitForTimeout(400);{const d=await pg.$('#ai-panel [data-ai=setdone]');if(d)await d.click()}
for(let i=0;i<40;i++){const t=await pg.textContent('#ai-conn');if(/Connected/.test(t||''))break;await pg.waitForTimeout(500)}
const conn=await pg.textContent('#ai-conn');
/* REF_MODEL=<model id> builds with that model, where the site offers it */let model='';if(process.env.REF_MODEL){model=await pg.evaluate(m=>{const s=document.querySelector('#ai-model');if(!s||![...s.options].some(o=>o.value===m))return 'not offered: '+[...(s?s.options:[])].map(o=>o.value).join(',');s.value=m;s.dispatchEvent(new Event('change',{bubbles:true}));return s.value},process.env.REF_MODEL);await pg.waitForTimeout(300)}
if(/^not offered/.test(model)){console.error('REF_MODEL '+process.env.REF_MODEL+' is '+model+'. Nothing was built.');await b.close();process.exit(3)}
if(pics.length){const inp=await pg.$('#ai-file,input[type=file]#ai-attach,#ai-panel input[type=file]');await inp.setInputFiles(pics);await pg.waitForTimeout(2500)}
/* a site plan (REF_SITE='{"area_m2":..,"setback_m":..}'): "Is this a site plan?" is answered yes, and the site dialog is given the plot's area and the setback, then Place site */
if(process.env.REF_SITE){const st=JSON.parse(process.env.REF_SITE);if(await pg.waitForSelector('#sp-ask:not([hidden])',{timeout:15000}).then(()=>true).catch(()=>false)){await pg.click('[data-spa=yes]');await pg.waitForSelector('#sp-modal:not([hidden])',{timeout:10000});
  if(st.area_m2){await pg.fill('#sp-area',String(st.area_m2));await pg.click('[data-sp=setarea]')}if(st.setback_m)await pg.fill('#sp-sb',String(st.setback_m));if(st.north!=null)await pg.fill('#sp-north',String(st.north));await pg.click('[data-sp=place]');await pg.waitForTimeout(800)}else console.error('REF_SITE: the site question did not come up')}
/* a photo that is not a site plan but has a strong closed outline (a painted shophouse front, 15 Dec 2026) is asked about too: answered no, as a person would, and counted */
let siteAsked=0;for(let i=0;i<pics.length&&!process.env.REF_SITE&&await pg.isVisible('#sp-ask').catch(()=>false);i++){siteAsked++;console.error('a reference photo was asked about as a site plan: answered no');await pg.click('#sp-ask [data-spa=no]');await pg.waitForTimeout(800)}
const chips=await pg.$$eval('#ai-files .ai-chip',e=>e.map(x=>x.textContent));
await pg.fill('#ai-in',ask);const t0=Date.now();await pg.click('#ai-send');
let state='';for(;;){await pg.waitForTimeout(3000);const s=await pg.evaluate(()=>({busy:!document.querySelector('#ai-stop').hidden,st:(document.querySelector('#ai-state')||{}).textContent||'',bar:!document.querySelector('#ai-bar').hidden}));if(s.st!==state){state=s.st;console.log(`${Math.round((Date.now()-t0)/1000)}s  ${state}`)}if(!s.busy||Date.now()-t0>600000)break}
await pg.waitForTimeout(1500);
await Promise.all(pend);fs.writeFileSync(out+'/usage.json',JSON.stringify(use));
const msgs=await pg.$$eval('#ai-log > *',e=>e.map(x=>x.innerText));fs.writeFileSync(out+'/reply.txt',msgs.join('\n\n-----\n\n'));fs.writeFileSync(out+'/model.txt',await pg.evaluate(()=>(document.querySelector('#ai-model')||{}).value||''));
const plan=await pg.evaluate(()=>window.__osp?window.__osp.planJSON():null);if(plan)fs.writeFileSync(out+'/plan.json',plan);
/* photographs of the result */
await pg.evaluate(()=>{const c=document.querySelector('[data-ai=close]');if(c)c.click()});await pg.waitForTimeout(600);
if(!(await pg.evaluate(()=>window.__osp&&window.__osp.bldView&&window.__osp.bldView()))){await pg.click('#vbld');await pg.waitForTimeout(3000)}
if(hook)for(const [nm,az,el,zoom] of [['front-right',24,11,2.3],['front-left',-38,6,2.6],['top',10,58,2]]){await pg.evaluate(([az,el,zoom])=>{document.querySelectorAll('.drawer,.hint,.dock,#ai-dot,.credit,#ai-bar,.cmpbar').forEach(e=>e.style.visibility='hidden');const T=window.__osp.T3(),c=T.controls.target.clone(),d0=T.d0||(T.d0=T.camera.position.distanceTo(c)),d=d0/zoom,a=az*Math.PI/180,e=el*Math.PI/180;T.camera.position.set(c.x+d*Math.cos(e)*Math.sin(a),c.y+d*Math.sin(e),c.z+d*Math.cos(e)*Math.cos(a));T.camera.lookAt(c);T.controls.update();T.renderer.render(T.scene,T.camera)},[az,el,zoom]);await pg.waitForTimeout(500);await pg.screenshot({path:`${out}/${nm}.png`})}
else{/* a deployed build has no test hook: put the panels away, then zoom and orbit with the mouse as a person would */
  await pg.evaluate(()=>{document.querySelectorAll('.drawer,.hint,.dock,#ai-dot,.credit,#ai-bar,#v3-bar,.blabs').forEach(e=>e.style.visibility='hidden');document.querySelectorAll('#v3 [class*=lab]').forEach(e=>e.style.visibility='hidden')});
  const bx=await pg.evaluate(()=>{const r=document.querySelector('#v3c').getBoundingClientRect();return{x:r.left,y:r.top,width:r.width,height:r.height}}),cx=bx.x+bx.width/2,cy=bx.y+bx.height/2;
  /* frame the whole building first, as a person would with Perspective (15 Dec 2026: the view had been framed on the empty plan, so a tall tower's top, crown and spire were out of every picture and the judge marked "roof missing"). REF_FRAME=0 keeps the old framing, to compare with runs before this */
  if(process.env.REF_FRAME!=='0'){await pg.evaluate(()=>{const b=document.querySelector('#v3-persp');if(b)b.click()});await pg.waitForTimeout(900)}
  await pg.mouse.move(cx,cy);/* zoom in on a low building only: a tower already fills the view */const tall=await pg.evaluate(()=>document.querySelectorAll('.blabs > *, #v3 [class*=lab] > *').length>20).catch(()=>false);for(let i=0;i<(tall?0:7);i++){await pg.mouse.wheel(0,-300);await pg.waitForTimeout(120)}/* a tower: step back so its top is in the picture (not needed once framed) */for(let i=0;i<(tall&&process.env.REF_FRAME==='0'?3:0);i++){await pg.mouse.wheel(0,300);await pg.waitForTimeout(120)}await pg.waitForTimeout(900);await pg.screenshot({path:out+'/view-1.png',clip:bx});
  const orbit=async(dx,dy)=>{await pg.mouse.move(cx,cy+150);await pg.mouse.down();for(let i=1;i<=10;i++){await pg.mouse.move(cx+dx*i/10,cy+150+dy*i/10);await pg.waitForTimeout(30)}await pg.mouse.up();await pg.waitForTimeout(900)};
  await orbit(260,60);await pg.screenshot({path:out+'/view-2.png',clip:bx});await orbit(-520,-40);await pg.screenshot({path:out+'/view-3.png',clip:bx})}
/* a deployed build has no test hook: accept the result and press Save, so the plan itself can be measured (test/tools/ref-score.mjs) */
if(!plan){try{await pg.evaluate(()=>{const a=document.querySelector('[data-ai=accept]');if(a)a.click()});await pg.waitForTimeout(800);const [dl]=await Promise.all([pg.waitForEvent('download',{timeout:15000}).catch(()=>null),pg.evaluate(()=>document.querySelector('#b-save').click())]);if(dl)fs.copyFileSync(await dl.path(),out+'/plan.json')}catch(e){}}
console.log(JSON.stringify({plan:fs.existsSync(out+'/plan.json'),model,conn,chips,secs:Math.round((Date.now()-t0)/1000),msgs:msgs.length,errs:errs.slice(0,3)}));await b.close();
