/* Builds docs/demo/demo-office-services.storeybook: a two-storey office with all ten service systems, drawn through the app's own commands (no AI calls). Run after node build.js; writes the plan file next to this script's scratch output. */
const {chromium}=require('playwright');const fs=require('fs');const D=__dirname;
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1600,height:1000},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
await p.goto('file:///mnt/user-data/outputs/StoreyBook%20v5.0.0.html#osp-debug');await p.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await p.waitForTimeout(800);
const out=await p.evaluate(()=>{const o=window.__osp,log=[];o.newTab(o.blankPlan());
 const run=c=>{const r=o.aiRun(c);(r&&r.info||[]).forEach(x=>log.push(x));if(r&&r.errors&&r.errors.length)log.push('ERR '+JSON.stringify(r.errors));return r};
 run([{do:'plan',name:'Demo office: services',north:0},{do:'add_floor',total:2},{do:'floor',floor:'L1',unique:true},{do:'floor',floor:'L2',unique:true}]);
 const ids=o.S().bld.levels.map(l=>l.id);
 const shell=(lv,north)=>{o.switchFloor(ids[lv]);
  const R=[['Corridor',0,5000,18000,1800],...north,['Stair',15200,6800,2800,6200]];
  run(R.map(([n,x,y,w,h])=>({do:'room',name:n,x,y,w,h})));
  run([{do:'door',x:16600,y:6800},{do:'door',x:2250,y:6800},{do:'door',x:6250,y:6800},{do:'door',x:11500,y:6800},
   {do:'place',code:'ST2654',x:16600,y:9900},{do:'place',code:'SH2010',x:9000,y:7500}]);
 };
 const NORTH1=[['Meeting',0,6800,4500,6200],['Toilets',4500,6800,3500,6200],['Plant room',8000,6800,7200,6200]];
 shell(0,[['Reception',0,0,6000,5000],['Open office',6000,0,12000,5000],...NORTH1]);
 run([{do:'door',x:3000,y:5000},{do:'door',x:12000,y:5000},{do:'door',x:3000,y:0,exit:true},
  {do:'array',code:'WS1470',x:8000,y:1200,rows:2,cols:6,dx:1600,dy:2200},{do:'place',code:'SF3',x:2000,y:2000},{do:'place',code:'MTS1890',x:2250,y:9900,rotation:90},
  {do:'place',code:'AHU',x:12600,y:10600},{do:'place',code:'SWB',x:14600,y:12400},{do:'place',code:'PUMP',x:10500,y:12200}]);
 const svc=(lv,risers)=>{o.switchFloor(ids[lv]);const L=[],DL=[];const id=s=>'L'+(lv+1)+'-'+s;
  const R=(nm,sys,pts,lvl)=>{for(let i=0;i+1<pts.length;i++){const r=o.svcNew([pts[i],pts[i+1]],sys);r.id=id(nm+(pts.length>2?'-'+i:''));if(lvl)Object.assign(r,lvl);L.push(r)}};
  const RS=(nm,sys,pt)=>{const r=o.svcRiserNew(pt,sys);r.id=nm;L.push(r)};
  const DV=(nm,code,x,y)=>DL.push([id(nm),code,x,y]);
  /* risers once, on L1: a riser runs up through the floors */
  if(risers){RS('rs-chw','chw',[8250,7500]);RS('rs-spm','spm',[8600,7500]);RS('rs-dw','dw',[8950,7500]);RS('rs-dr','dr',[9300,7500]);RS('rs-ea','ea',[9700,7500])}
  R('sa-feed','sa',[[13800,10000],[13800,5450]]);R('sa-main','sa',[[16000,5450],[1000,5450]]);
  [3000,9000,15000].forEach(x=>{R('sa-b'+x,'sa',[[x,5450],[x,1500]]);DV('dif'+x,'DIFS',x,2400)});
  R('sa-mtg','sa',[[2250,5450],[2250,10500]]);DV('dif-mtg','DIFS',2250,9600);
  /* return air through the open ceiling to one grille at the plant room */
  R('ra','ra',[[13000,7300],[13000,10000]]);DV('grl','GRLR',13000,7700);
  R('ea','ea',[[5000,8300],[9700,8300],[9700,7500]]);DV('egr1','GRLE',5800,8300);DV('egr2','GRLE',7200,8300);
  R('chw','chw',[[8250,7500],[8250,9800],[11400,9800]]);
  R('spm-up','spm',[[8600,7500],[8600,5800]]);R('spm','spm',[[16500,5800],[1000,5800]]);
  [1500,4500,7500,10500,13500,16500].forEach(x=>{R('spb'+x,'spb',[[x,5800],[x,1000]]);DV('h'+x+'a','SPRH',x,1500);DV('h'+x+'b','SPRH',x,3600)});
  R('spb-mtg','spb',[[1000,5800],[1000,11800]]);DV('hm1','SPRH',1000,8500);DV('hm2','SPRH',1000,11000);
  R('dw','dw',[[8950,7500],[8950,8800],[5200,8800]]);R('dr','dr',[[9300,7500],[9300,12200],[5200,12200]]);DV('ft1','FTRP',5800,12200);DV('ft2','FTRP',7200,12200);
  R('ct','ct',[[14600,11800],[14600,6550],[1000,6550]]);
  o.addObjs(L,false);
  /* devices after their runs are on the plan, so each snaps onto its run */
  const D2=DL.map(([i,c,x,y])=>{const d=o.devFromLib(c,x,y);d.id=i;return d});o.addObjs(D2,false);o.devSync();return L.length+D2.length};
 const n1=svc(0,true);
 shell(1,[['Open office',0,0,18000,5000],['Conference',0,6800,4500,6200],['Toilets',4500,6800,3500,6200],['Plant room',8000,6800,7200,6200]]);
 run([{do:'door',x:3000,y:5000},{do:'door',x:12000,y:5000},{do:'array',code:'WS1470',x:2000,y:1200,rows:2,cols:9,dx:1600,dy:2200},{do:'place',code:'MTS2412',x:2250,y:9900,rotation:90},{do:'place',code:'AHU',x:12600,y:10600}]);
 const n2=svc(1,false);
 /* the water pipe to the toilets crosses the chilled water pipe at the same level: Pass under, as a person would */
 const passed=[];[0,1].forEach(lv=>{o.switchFloor(ids[lv]);const P='L'+(lv+1)+'-';try{passed.push(P+'dw:'+o.svcPass(P+'dw-1',P+'chw-0',0,-1))}catch(e){passed.push(P+'dw:'+e.message)}});
 const dev=[0,1].map(lv=>{o.switchFloor(ids[lv]);return o.S().objs.filter(x=>x.t==='item'&&/^(ddf|drg|deg|dsp)$/.test(x.shape)).map(x=>x.id+'>'+(x.on||'-'))});
 o.switchFloor(ids[0]);o.fit();o.draw();
 return {log:log.slice(0,40),n1,n2,passed,devOn:dev.map(f=>f.filter(x=>/>-$/.test(x))),clashes:o.svcClashAll().map(f=>[f.name,f.list.map(c=>c.txt+" | "+c.a+" x "+c.b+" @"+Math.round(c.x)+","+Math.round(c.y)+" z"+Math.round(c.z||0))]),ra:(()=>{o.switchFloor(ids[0]);return o.S().objs.filter(x=>x.t==="trunk"&&/ra/.test(x.sys)).map(x=>x.id+" "+JSON.stringify(x.pts)+" sd"+x.sd+" z"+x.z)})(),json:o.planJSON()}});
fs.writeFileSync(require('path').join(__dirname,'../../docs/demo/demo-office-services.storeybook'),typeof out.json==='string'?out.json:JSON.stringify(out.json));delete out.json;
console.log(JSON.stringify(out,null,1));console.log('errs',errs);await b.close()})();
