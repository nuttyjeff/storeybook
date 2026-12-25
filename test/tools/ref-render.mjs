/* Build a building from a file of StoreyBook commands and photograph it, to compare with reference pictures of a real building.
   Used to tune reference builds without spending AI requests (owner's request, 11 Dec 2026).
     node test/tools/ref-render.mjs <commands.json> <out.png> [azimuth° [elevation° [zoom]]]
   commands.json: an array of commands, or {commands:[...]}. Azimuth 0 looks from the south (plan's bottom edge) towards north; 90 from the east. */
import {fileURLToPath} from 'node:url';import fs from 'fs';import path from 'path';import {createRequire} from 'module';
const req=createRequire(path.join(process.env.SB_TOOLS||path.resolve('node_modules'),'x.js'));const {chromium}=req('playwright');
const [,,file,out='ref.png',az='30',el='22',zoom='1']=process.argv;if(!file){console.error('usage: ref-render.mjs <commands.json> <out.png> [az el zoom]');process.exit(2)}
const raw=JSON.parse(fs.readFileSync(file,'utf8')),cmds=Array.isArray(raw)?raw:raw.commands;
/* the dev build: SB_APP, or where build.js puts it for this checkout */const here=path.resolve(path.dirname(fileURLToPath(new URL(import.meta.url))),'../..'),mainCheckout=(()=>{try{return fs.statSync(path.join(here,'.git')).isDirectory()}catch(e){return false}})(),outDir=process.env.SB_OUT||(mainCheckout&&fs.existsSync('/mnt/user-data/outputs')?'/mnt/user-data/outputs':path.join(here,'out')),app=process.env.SB_APP||path.join(outDir,fs.readdirSync(outDir).find(f=>/^StoreyBook v[\d.]+\.html$/.test(f))||'StoreyBook.html');
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const pg=await(await b.newContext({viewport:{width:1400,height:800}})).newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+app+'#osp-debug');await pg.waitForFunction(()=>window.__osp&&window.__osp.S);await pg.waitForTimeout(700);
const res=await pg.evaluate(cmds=>{const r=window.__osp.aiRun(cmds);return {err:r.err,n:r.log.length}},cmds);
await pg.click('#vbld');await pg.waitForTimeout(2500);
await pg.evaluate(([az,el,zoom])=>{document.querySelectorAll('.drawer,.hint,#v3-bar,.dock,#ai-dot,.credit,.blabs,.compass,header.top,#ptabs').forEach(e=>e.style.visibility='hidden');document.querySelectorAll('[class*=lab]').forEach(e=>{if(e.closest('#v3'))e.style.visibility='hidden'});
  const T=window.__osp.T3(),c=T.controls.target.clone(),d=T.camera.position.distanceTo(c)/zoom,a=az*Math.PI/180,e=el*Math.PI/180;T.camera.position.set(c.x+d*Math.cos(e)*Math.sin(a),c.y+d*Math.sin(e),c.z+d*Math.cos(e)*Math.cos(a));T.camera.lookAt(c);T.controls.update();T.renderer.render(T.scene,T.camera)},[+az,+el,+zoom]);
await pg.waitForTimeout(600);const box=await pg.evaluate(()=>{const r=document.querySelector('#v3c').getBoundingClientRect();return {x:r.left,y:r.top,width:r.width,height:r.height}});
await pg.screenshot({path:out,clip:box});console.log(JSON.stringify({out,...res,errs:errs.slice(0,3)}));await b.close();
