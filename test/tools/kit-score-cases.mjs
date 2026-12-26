/* The checks of test/tools/kit-score.mjs on an invented kit (test/tools/kit-fixture): no browser, no AI, no real kit.
     node test/tools/kit-score-cases.mjs
   The right plan has every mark. Each way of spoiling it loses the marks named here and no others. The build layer of the release gate runs these through cases(). */
import fs from 'fs';import os from 'os';import path from 'path';import {spawnSync} from 'child_process';import {fileURLToPath,pathToFileURL} from 'url';
import {score,readKit,outside,runAll,fell,brief,Refused,FIXTURE} from './kit-score.mjs';
const TOOL=path.join(path.dirname(fileURLToPath(import.meta.url)),'kit-score.mjs'),F=f=>path.join(FIXTURE,f),J=f=>JSON.parse(fs.readFileSync(F(f),'utf8')),copy=o=>JSON.parse(JSON.stringify(o));
const lost=s=>Object.entries(s.parts).filter(([,p])=>p.score!==100).map(([k])=>k).sort().join(' ');
const wall=(P,axis,from,to,among)=>P.forEach(o=>{if(among.includes(o.name))o.pts.forEach(q=>{if(q[axis]===from)q[axis]=to})});
/* [what is spoilt, the marks that must fall, how]; T: the typical floor's objects, B: the building, at: a thing by its name */
const SPOIL=[
  ['the top floor is missing','homes',(T,B)=>{B.levels.pop()}],
  ['one home too many','homes',(T,B)=>{const l=B.levels[1];T.filter(o=>/^01 /.test(o.name)||(o.t==='item'&&o.x<=38000&&o.y<=30000)).forEach(o=>l.base.push(Object.assign(copy(o),{id:'x'+o.id})))}],
  ['a home is not mirrored','stacks',(T,B,at)=>{for(const n of['Living','Kitchen','Bath','Bedroom','Balcony'])at('02 '+n).pts=at('01 '+n).pts.map(q=>[q[0]+8000,q[1]]);const mv=T.filter(o=>o.t==='item'&&o.x>38000&&o.x<46000&&o.y<30200);T.splice(0,T.length,...T.filter(o=>!mv.includes(o)),...T.filter(o=>o.t==='item'&&o.x<38000&&o.y<30200).map(o=>Object.assign(copy(o),{id:'x'+o.id,x:o.x+8000})))}],
  ['a home stands 3 m from its place','outlines stacks',T=>{T.forEach(o=>{if(/^03 /.test(o.name))o.pts=o.pts.map(q=>[q[0]+3000,q[1]]);else if(o.t==='item'&&o.x>=50000&&o.y<30000)o.x+=3000})}],
  ['two rooms share their floor wrongly','rooms',T=>wall(T,1,23000,23300,['01 Kitchen','01 Bath'])],
  ['a room is 120 mm too deep','sizes',T=>wall(T,1,26000,26120,['01 Living','01 Bedroom','01 Balcony','01 Bath'])],
  ['a wall is in the wrong place','rooms sizes',T=>{wall(T,1,26000,26400,['01 Living','01 Bedroom','01 Balcony','01 Bath']);T.forEach(o=>{if(o.t==='item'&&o.x<38000&&o.y===26000)o.y=26400})}],
  ['a sliding door is drawn as a swing door','doors',T=>{delete T.find(o=>o.leaf==='slide').leaf}],
  ['a double door is drawn as a single one','doors',T=>{T.find(o=>o.shape==='door2').shape='door'}],
  ['a door is missing','doors',T=>{T.splice(T.findIndex(o=>o.leaf==='slide'),1)}],
  ['a door is drawn that the kit does not show','doors',T=>{const d=copy(T.find(o=>o.shape==='door'));T.push(Object.assign(d,{id:'extra1',x:36500,y:23000,r:0}))}],
  ['a door is hinged on the other side','hinges',T=>{const d=T.find(o=>o.shape==='door'&&!o.leaf);d.flip=!d.flip}],
  ['a door opens into the wrong room','hinges',T=>{const d=T.find(o=>o.shape==='door'&&!o.leaf);d.r=(d.r+180)%360;d.flip=!d.flip}],
  ['a window is missing','windows',T=>{T.splice(T.findIndex(o=>o.shape==='window'),1)}],
  ['a window is drawn that the kit does not show','windows',T=>{T.push(Object.assign(copy(T.find(o=>o.shape==='window')),{id:'extra2',x:30000,y:23000,r:90}))}],
  ['a ledge stands out that the kit does not show','outlines',(T,B,at)=>{T.push(Object.assign(copy(at('01 Living')),{id:'extra3',name:'01 AC ledge',pts:[[28500,21000],[30000,21000],[30000,29000],[28500,29000]]}))}],
  ['the plot line is 3 m out','distances',(T,B)=>{B.cores.find(o=>o.site==='boundary').pts.forEach(q=>{if(q[1]<20000)q[1]-=3000})}],
  ['a facility is on another floor','facilities',(T,B)=>{B.levels[0].base.push(B.levels[1].base.shift())}],
  ['a facility is far from its place','facilities',(T,B)=>{B.cores.find(o=>o.name==='Central lawn').x+=20000}],
  ['a pool is too large','pools',(T,B)=>{B.cores.find(o=>o.name==='Kids pool').w+=1000}],
  ['a car space is under a lift','parking',(T,B)=>{const l=B.cores.find(o=>o.shape==='lift');Object.assign(B.levels[0].fit[3],{x:l.x,y:l.y})}],
  ['two car spaces are on one spot','parking',(T,B)=>{B.levels[0].fit[3].x=B.levels[0].fit[4].x}],
  ['no space is for a disabled person','parking',(T,B)=>{B.levels[0].fit.forEach(o=>o.name='Car park lot')}]];
const spoil=(plan,fn)=>{const p=copy(plan),T=p.bld.typical;fn(T,p.bld,n=>T.find(o=>o.name===n));p.objs=copy(T);return p};
/* the same building set down elsewhere, turned */
const moved=(plan,deg,x,y)=>{const p=copy(plan),c=Math.cos(deg*Math.PI/180),s=Math.sin(deg*Math.PI/180),to=q=>[q[0]*c-q[1]*s+x,q[0]*s+q[1]*c+y],go=L=>L.forEach(o=>{if(o.pts)o.pts=o.pts.map(to);else{[o.x,o.y]=to([o.x,o.y]);o.r=(o.r||0)+deg}});go(p.bld.typical);go(p.bld.cores);p.bld.levels.forEach(l=>{go(l.base||[]);go(l.fit)});p.objs=copy(p.bld.typical);return p};
/* the same building with a home as one thing: bld.homes and room.home, no stack in a room's name */
const withIds=plan=>{const p=copy(plan),kit=J('measured.json');p.bld.homes=kit.stacks.map(s=>({id:'h'+s.stack,stack:s.stack,type:s.type,beds:1}));p.bld.typical.forEach(o=>{if(o.t==='room'){o.home='h'+o.name.slice(0,2);o.name=o.name.slice(3)}});p.objs=copy(p.bld.typical);return p};
const throws=(fn,re)=>{try{fn()}catch(e){return re.test(e.message)&&e}return false};
export function cases(){const out=[],kit=readKit(F('measured.json')),plan=J('plan-right.json'),add=(id,name,fn)=>{let bad;try{bad=fn()}catch(e){bad=['did not run: '+e.message]}out.push({id,name,ok:!bad.length,d:bad.join(' · ')})},need=(p,want,what)=>{const g=lost(score(kit,p));return g===want?[]:[`${what}: fell ${g||'nothing'}, expected ${want||'nothing'}`]};
  add('right','kit scoring: the right plan of the invented kit has every mark, and every part has something to compare',()=>{const s=score(kit,plan);return Object.entries(s.parts).filter(([,p])=>p.score!==100||!p.of).map(([k,p])=>`${k} ${p.score}`)});
  add('spoil','kit scoring: each kind of fault loses its own marks and no others',()=>SPOIL.flatMap(([what,want,fn])=>need(spoil(plan,fn),want,what)));
  add('spoilt','kit scoring: the spoilt plan of the invented kit loses the marks it was spoilt in',()=>need(J('plan-spoilt.json'),'distances doors facilities homes parking pools rooms windows','the spoilt plan'));
  add('frame','kit scoring: a plan set down elsewhere and turned has the same marks',()=>[[90,1e5,-4e4],[33,-7e4,2e5]].flatMap(([d,x,y])=>{const a=JSON.stringify(brief(score(kit,plan))),q=moved(plan,d,x,y),b=JSON.stringify(brief(score(kit,q)));return a===b?[]:[`turned ${d}: ${lost(score(kit,q))}`]}));
  add('ids','kit scoring: homes are read from bld.homes and room.home when a plan has them, with the same marks',()=>{const q=withIds(plan),p=copy(q);p.bld.homes[0].type='B';return need(q,'','with home ids').concat(need(p,'homes','a home said to be another type'))});
  add('names','kit scoring: a name map brings a plan with other words to the same marks',()=>{const p=copy(plan);p.bld.typical.forEach(o=>{if(o.t==='room')o.name=o.name.replace(/^0(\d)/,'Unit$1').replace('Bath','Shower')});p.objs=copy(p.bld.typical);const names={homes:{Unit1:'01',Unit2:'02',Unit3:'03',Unit4:'04'},rooms:{A:{Bath:'Shower'},B:{Bath:'Shower'}}},g=lost(score(kit,p,{names}));return(g?['with the map: '+g]:[]).concat(lost(score(kit,p))?[]:['without the map nothing fell'])});
  add('water','kit scoring: a sunken pool is measured by its own outline, and a terrace named after a pool is not water',()=>{const p=copy(plan),o=p.bld.cores.find(q=>q.name==='Lap pool');Object.assign(o,{shape:'xpool',code:'OUTPOOL'});p.bld.cores.push(Object.assign(copy(o),{id:'zz1',name:'Lap pool terrace',shape:'xpave',code:'OUTPAVE',x:o.x+6000}));const bad=need(p,'','a pool with a terrace');o.ring=[[-0.5,-0.5],[0.5,-0.5],[0.5,0],[0,0],[0,0.5],[-0.5,0.5]];return bad.concat(need(p,'pools','a pool with a corner missing'))});
  add('silent','kit scoring: what the kit does not say, or was guessed, is not scored and never counts as right',()=>{const bad=[],off={homes:k=>{k.mix=[];k.stacks=[]},doors:k=>Object.values(k.types).forEach(t=>delete t.openings),distances:k=>delete k.distances,facilities:k=>k.facilities=[],pools:k=>k.pools.forEach(p=>p.how='guess'),parking:k=>k.parking.how='guess',outlines:k=>k.stacks.forEach(s=>delete s.outline)};
    for(const[p,fn]of Object.entries(off)){const k=copy(kit);fn(k);const s=score(k,plan).parts[p];if(s.score!==null||s.of)bad.push(`${p}: ${s.score}`)}const s=score(kit,Object.assign(copy(plan),{objs:[],bld:{levels:[{id:'a',kind:'L',fit:[]}],typical:[],cores:[]}}));if(Object.values(s.parts).some(p=>p.score>0))bad.push('an empty plan has marks');
    const page=copy(plan);page.bld.levels=page.bld.levels.slice(-1);page.bld.cores=[];page.bld.typical=page.bld.typical.filter(o=>/^0[13] /.test(o.name)||(o.t==='item'&&o.y<30200&&(o.x<38000||o.x>49000)));page.bld.typical.forEach(o=>{if(o.t==='room')o.name=o.name.replace('01 ','A ').replace('03 ','B ')});page.objs=copy(page.bld.typical);const q=score(kit,page).parts;for(const k of['rooms','sizes','doors','hinges','windows'])if(q[k].score!==100)bad.push(`a page of home types: ${k} ${q[k].score}`);for(const k of['homes','stacks','outlines','distances','facilities','pools','parking'])if(q[k].score!==null)bad.push(`a page of home types is given ${k}`);return bad});
  add('look','kit scoring: the outside look is shown apart, with who gave it',()=>{const a=score(kit,plan,{look:{score:35,by:'a judge'}}),bad=[];if(a.look.score!==35||a.look.by!=='a judge'||a.parts.look)bad.push('not apart');if(!throws(()=>score(kit,plan,{look:{score:35}}),/who gave it/))bad.push('a mark from nobody is taken');return bad});
  add('same','kit scoring: two runs give the same bytes',()=>{const run=x=>spawnSync(process.execPath,[TOOL,F('measured.json'),F('plan-spoilt.json'),...x]).stdout.toString();return[[],['--json']].flatMap(x=>{const a=run(x);return a.length>500&&a===run(x)?[]:['they differ: '+(x[0]||'text')]})});
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kit-'));try{
    add('private','kit scoring: a kit inside a repository is refused, to read and to write',()=>{const bad=[],no=(what,fn)=>{let e;try{fn()}catch(x){e=x}if(!(e instanceof Refused))bad.push(what)};no('reads one',()=>readKit(path.join(FIXTURE,'../layouts/kit.json')));no('writes one',()=>outside(F('out.json'),true));no('writes one at the top',()=>outside(path.join(FIXTURE,'../../../kits.json'),true));
      fs.symlinkSync(FIXTURE,path.join(dir,'link'));no('writes one through a link',()=>outside(path.join(dir,'link','x.json'),true));fs.mkdirSync(path.join(dir,'other/.git'),{recursive:true});fs.writeFileSync(path.join(dir,'other/k.json'),'{}');no('reads one in another repository',()=>readKit(path.join(dir,'other/k.json')));
      const r=spawnSync(process.execPath,[TOOL,F('measured.json'),F('plan-right.json'),'--out='+F('out.json')]);if(r.status!==2||fs.existsSync(F('out.json')))bad.push('the command writes into the repository');return bad});
    add('all','kit scoring: the list is scored whole, and what fell since the last time is named',()=>{const bad=[],W=(f,o)=>fs.writeFileSync(path.join(dir,f),JSON.stringify(o)),L=path.join(dir,'kits.json');W('m.json',kit);W('p.json',plan);W('kits.json',{kits:[{name:'one',measured:'m.json',plan:'p.json',look:{score:50,by:'a judge'}},{name:'two',measured:'m.json',plan:'p.json'}]});
      if(runAll(L).down||runAll(L).down)bad.push('something fell when nothing changed');W('p.json',spoil(plan,SPOIL.find(x=>x[1]==='windows')[2]));W('kits.json',{kits:[{name:'one',measured:'m.json',plan:'p.json',look:{score:40,by:'a judge'}}]});const r=runAll(L);
      if(!/Windows: 100 to 75; newly wrong: A window Bedroom to outside/.test(r.text)||!/Outside look: 50 to 40/.test(r.text)||!/FELL OUT of the list, scored before: two/.test(r.text)||r.down!==3)bad.push(r.text.split('\n').filter(x=>/FELL|  - /.test(x)).join(' / ')||'nothing named');
      const a=brief(score(kit,plan)),b=copy(a);b.doors.score=null;b.doors.wrong=[];if(!/now not scored/.test(fell(a,b).join()))bad.push('a part no longer scored is not named');return bad});
  }finally{fs.rmSync(dir,{recursive:true,force:true})}
  return out}
if(process.argv[1]&&import.meta.url===pathToFileURL(fs.realpathSync(process.argv[1])).href){const L=cases();for(const c of L)console.log(`${c.ok?'pass':'FAIL'} ${c.id}: ${c.name}${c.ok?'':'\n       '+c.d}`);process.exit(L.every(c=>c.ok)?0:1)}
