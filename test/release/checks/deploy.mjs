/* layer 7: the deploy folder works when served over http: blank start, lazy vendors, version banner wiring, no console errors */
import {serveDeploy} from '../serve-deploy.mjs';import {row,appVersion,devices} from '../lib.mjs';import {runParts} from './deploy-parts.mjs';
export const name='deploy';
export async function run(b){
  const R=[];/* served with the headers in deploy/_headers, as Cloudflare does, so everything here runs under the Content-Security-Policy */const srv=await serveDeploy();
  try{
    for(const phone of [false,true]){
      const ctx=phone?await b.newContext({...devices['iPhone 13']}):await b.newContext({viewport:{width:1400,height:900}});const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push('PE:'+e.message));/* this folder is served with no AI Connector: the page asks for it once, is told 404, and says so. The browser's own line about that is no fault */pg.on('console',m=>{if(m.type()==='error'&&!/oauth-protected-resource$/.test(m.location().url))errs.push(m.text())});
      const reqs=[];pg.on('request',r=>reqs.push(new URL(r.url()).pathname));
      const resp=await pg.goto(srv.url+'/',{waitUntil:'load'});await pg.waitForFunction(()=>document.querySelector('#plan')&&document.querySelector('#lib-list'),{timeout:20000});await pg.waitForTimeout(600);
      const L=phone?'phone':'desktop';
      const st=await pg.evaluate(()=>({sample:!!document.querySelector('#m-sample'),debug:!!window.__osp,rooms:document.querySelectorAll('#L-rooms *').length,title:document.title,three:!!window.THREE,pdf:!!window.pdfjsLib}));
      R.push(row(`dep-start-${L}`,`${L}: served page starts blank, no sample, no debug hook, titled StoreyBook`,resp.ok()&&!st.sample&&!st.debug&&st.rooms===0&&/^StoreyBook/.test(st.title),st));
      R.push(row(`dep-lazy-${L}`,`${L}: three.js and pdf.js are not loaded at start`,!st.three&&!st.pdf&&!reqs.some(p=>/vendor\//.test(p)),reqs.filter(p=>/vendor/.test(p))));
      await pg.evaluate(()=>document.querySelector('#v3d').click());await pg.waitForFunction(()=>!!window.THREE,{timeout:30000});await pg.waitForTimeout(800);
      R.push(row(`dep-3d-${L}`,`${L}: 3D loads three.js on demand`,reqs.some(p=>/vendor\/three\./.test(p))&&!reqs.some(p=>/vendor\/pdf\./.test(p))));
      /* the part for sales kits is a script of its own (src/app/013-kit-part.js): it comes when it is asked for, and works with the app's own names cut short */
      {const kit=()=>reqs.filter(p=>/^\/parts\/kit\.[0-9a-f]{8}\.js$/.test(p)).length;if(!phone){/* from the start card, as a first visitor does */await pg.evaluate(()=>{const b=document.querySelector('#su-modal [data-st-go="kit"]');if(b)b.click()})}
        else for(let i=0;i<60&&!kit();i++)await pg.waitForTimeout(500);
        if(!phone)await pg.waitForSelector('#kit-modal:not([hidden])',{timeout:20000}).catch(()=>{});const open=await pg.evaluate(()=>{const m=document.querySelector('#kit-modal');return!!m&&!m.hidden&&m.innerText.length>80});await pg.keyboard.press('Escape');await pg.waitForTimeout(200);const shut=await pg.evaluate(()=>{const m=document.querySelector('#kit-modal');return!m||m.hidden});
        R.push(row(`dep-kit-${L}`,phone?`${L}: the part for sales kits is fetched once, after the page is up`:`${L}: the part for sales kits comes when it is asked for, once, opens and closes`,kit()===1&&(phone||open)&&shut,{asked:kit(),open,shut}))}
      const vj=await pg.evaluate(async()=>{const r=await fetch('version.json',{cache:'no-store'});return r.ok?await r.json():null});
      R.push(row(`dep-version-${L}`,`${L}: version.json served and matches ${appVersion()}`,vj&&vj.v===appVersion(),vj));
      R.push(row(`dep-clean-${L}`,`${L}: no console errors on the served build`,errs.length===0,errs.slice(0,5)));
      await ctx.close()}
    R.push(...await runParts(b,srv));
  }finally{srv.close()}
  return R}
