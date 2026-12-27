/* the website's own cut: the part for sales kits runs as a script of its own, beside the app, and does what it does in one piece (src/kit-split.js, src/app/013-kit-part.js). No browser. node test/tools/kit-part.mjs */
import fs from 'fs';import path from 'path';import vm from 'vm';import {createRequire} from 'module';import {fileURLToPath} from 'url';import {load} from './node-app.mjs';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),P=R+'/src/app',rd=f=>fs.readFileSync(P+'/'+f,'utf8'),strip=s=>s.replace(/\/\*@dev-only\*\/[\s\S]*?\/\*@end-dev-only\*\//g,'');
export async function cases(){const rq=createRequire(R+'/build.js');let eb;try{eb=rq('/opt/npm-tools/node_modules/esbuild')}catch(e){eb=rq('esbuild')}const cut=rq('./src/kit-split.js')(eb),F=fs.readdirSync(P).filter(f=>/^\d{3}-[a-z0-9-]+\.js$/.test(f)).sort(),out=[],T=(id,name,ok,d)=>out.push({id,name,ok:!!ok,d});
  const main=strip(F.filter(f=>!cut.is(f)).map(rd).join('\n')),kit=strip(F.filter(cut.is).map(rd).join('\n')),K=cut.split(main,kit);let leak='';try{cut.split(main+'\nfunction leakTry(){return kitMake}',kit)}catch(e){leak=e.message}
  T('leak','a name of the part used in the app stops the build, and is named',/kitMake/.test(leak),leak);
  const E=load(R,{pre:src=>{let s=src;for(const f of F.filter(cut.is)){const t=rd(f);if(!s.includes(t))throw new Error('not found: '+f);s=s.replace(t,()=>'')}return strip(s)+'\n'+K.bridge}});
  const words='a condominium of 12 storeys with 4 homes a floor and a pool',look=()=>E(()=>({cmds:['condominium','home_change','kit_form','furnish'].map(d=>+!!FEAT.cmds[d]+AIC_CAN.has(d)).join(' '),fields:['kit','kitd'].map(k=>FEAT.bldKeys.includes(k)).join(' ')}));
  const w0=E(()=>{newTab(blankPlan(),true);S.bld.kit={v:1,bad:'<script>'};const r=aiRun([{do:'room',name:'Hall',x:0,y:0,w:8000,h:6000},{do:'condominium',storeys:5,homes:10}]);return{room:S.objs.length,no:r.err.length}}),a=look();
  vm.runInContext(K.kit,E.w,{filename:'kit.js'});const b=look(),kept=E(()=>JSON.stringify(S.bld.kit||null));
  T('before','without the part the app works, and says it does not know its commands',w0.room>=1&&w0.no===1&&a.cmds==='0 0 0 2',[w0,a]);
  T('after','the part brings its commands, its fields and its rules for plans that are open',b.cmds==='2 2 2 2'&&b.fields==='true true'&&!/script/.test(kept),[b,kept]);
  const c=E(()=>{newTab(blankPlan(),true);const r=aiRun([{do:'condominium',storeys:10,homes:40}]);return{err:r.err,floors:S.bld.levels.length,homes:(S.bld.homes||[]).length,iss:aiIssues([]).length}});T('draw','it draws a condominium with nothing wrong in it',!c.err.length&&c.floors>=10&&c.homes>=4&&!c.iss,c);
  const s=E(w=>{newTab(blankPlan(),true);return[startNo(w),!!AI.pending]},words);T('words','a condominium in a sentence is drawn',s.join()==='true,true',s);
  const errs=(E.w.__errs||[]).slice(0,3);T('quiet','nothing was reported as an error',!errs.length,errs);return out}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){let bad=0;for(const c of await cases()){if(!c.ok)bad++;console.log((c.ok?'ok   ':'FAIL ')+c.id+(c.ok?'':' '+JSON.stringify(c.d)))}process.exit(bad?1:0)}
