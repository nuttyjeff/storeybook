/* Builds docs/demo/demo-office-services.storeybook: a two-storey office, 3,600 to the slab, every service in one zone with offsets at crossings, connected to plant, risers and fittings; toilet exhaust from MEC-50. Drawn through the app's own commands (no AI calls). Run after node build.js. */
const {chromium}=require('playwright');const fs=require('fs');const D=__dirname;
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:1600,height:1000},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
/* the app built by node build.js (SB_APP: another copy of it) */const APP=process.env.SB_APP||require('url').pathToFileURL(require('path').join(D,'../../out/StoreyBook v5.0.0.html')).href;
await p.goto(APP+'#osp-debug');await p.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await p.waitForTimeout(800);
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
 const SAN=()=>run([{do:'place',code:'WC4070',x:5200,y:12650,rotation:180},{do:'place',code:'WC4070',x:6300,y:12650,rotation:180},{do:'place',code:'WB6045',x:7775,y:9900,rotation:90},{do:'place',code:'UR4035',x:7825,y:11200,rotation:90}]);
 shell(0,[['Reception',0,0,6000,5000],['Open office',6000,0,12000,5000],...NORTH1]);
 run([{do:'door',x:3000,y:5000},{do:'door',x:12000,y:5000},{do:'door',x:3000,y:0,exit:true},
  {do:'array',code:'WS1470',x:8000,y:1200,rows:2,cols:6,dx:1600,dy:2200},{do:'place',code:'SF3',x:2000,y:2000},{do:'place',code:'MTS1890',x:2250,y:9900,rotation:90},
  {do:'place',code:'AHU',x:12600,y:10600},{do:'place',code:'SWB',x:14600,y:12400},{do:'place',code:'PUMP',x:10500,y:12200},{do:'place',code:'DB',x:1600,y:6550}]);SAN();
 /* toilet exhaust from the approved rule MEC-50 (NEA COPEH 2025 cl. 2.6): at least 20 air changes an hour; toilet 3.5 x 6.2 m, 3.6 m to the slab */
 const EAQ=Math.round(3.5*6.2*3.6*20/3.6);
 const svc=(lv,risers)=>{o.switchFloor(ids[lv]);o.svcZoneSet('one');const L=[],DL=[];const id=s=>'L'+(lv+1)+'-'+s;
  const R=(nm,sys,pts,ex)=>{for(let i=0;i+1<pts.length;i++){const r=o.svcNew([pts[i],pts[i+1]],sys);r.id=id(nm+(pts.length>2?'-'+i:''));if(ex){const e=Object.assign({},ex);if(i>0)delete e.label;Object.assign(r,e)}L.push(r)}};
  const RS=(nm,sys,pt)=>{const r=o.svcRiserNew(pt,sys);r.id=nm;L.push(r)};
  const DV=(nm,code,x,y)=>DL.push([id(nm),code,x,y]);
  if(risers){RS('rs-ea','ea',[8250,7500]);RS('rs-chw','chw',[8600,7500]);RS('rs-spm','spm',[8950,7500]);RS('rs-dw','dw',[9300,7500]);RS('rs-dr','dr',[9700,7500])}
  /* supply air: from the AHU to a corridor main that ends at its first and last branch; each branch ends at its diffuser */
  R('sa-feed','sa',[[13600,10500],[13600,5450]]);R('sa-main','sa',[[15000,5450],[2250,5450]]);
  [3000,9000,15000].forEach(x=>{R('sa-b'+x,'sa',[[x,5450],[x,2400]]);DV('dif'+x,'DIFS',x,2400)});
  R('sa-mtg','sa',[[2250,5450],[2250,9600]]);DV('dif-mtg','DIFS',2250,9600);
  /* return air through the open ceiling to one grille, ducted into the AHU */
  R('ra','ra',[[13000,7300],[13000,10300]]);DV('grl','GRLR',13000,7700);
  R('ea','ea',[[5000,8300],[8250,8300],[8250,7500]],{label:'EA '+EAQ+' L/s'});DV('egr1','GRLE',5000,8300);DV('egr2','GRLE',7200,8300);
  R('chw','chw',[[8600,7500],[8600,10600],[11600,10600]],{label:'CHW F+R'});
  if(risers)R('spm-pump','spm',[[8950,7500],[8950,12200],[10000,12200]]);
  R('spm-up','spm',[[8950,7500],[8950,5800]]);R('spm','spm',[[16500,5800],[1000,5800]]);
  [1500,4500,7500,10500,12300,16500].forEach(x=>{R('spb'+x,'spb',[[x,5800],[x,1500]]);DV('h'+x+'a','SPRH',x,1500);DV('h'+x+'b','SPRH',x,3600)});
  R('spb-mtg','spb',[[1000,5800],[1000,11000]]);DV('hm1','SPRH',1000,8500);DV('hm2','SPRH',1000,11000);
  /* water to every fitting */
  R('dw','dw',[[9300,7500],[9300,9500],[5200,9500]]);R('dw-wc1','dw',[[5200,9500],[5200,12450]]);R('dw-wc2','dw',[[6300,9500],[6300,12450]]);R('dw-wb','dw',[[7650,9500],[7650,9700]]);R('dw-ur','dw',[[7400,9500],[7400,11200],[7700,11200]]);
  /* drainage: on L1 under the slab it carries L2's fittings to the stack (L1's own fittings drain below the ground slab, not drawn) */
  if(risers){R('dr','dr',[[9700,7500],[9700,12650],[5200,12650]]);R('dr-wb','dr',[[7900,11200],[7900,9900]]);R('dr-ur','dr',[[9700,11200],[7825,11200]]);DV('ft1','FTRP',7000,12650);
   /* every drain falls 1:40 toward the stack (rule SVC-D18: 1:20 to 1:60), each drawn from its downstream end, so its start is the lower end. A piece's
      level is its high end's: the far WC end starts 30 below the soffit and each piece downstream starts where the one before it ends; a branch meets
      its main at the main's level there */
   const F=40,P=nm=>L.find(x=>x.id===id(nm)),len=r=>Math.hypot(r.pts[1][0]-r.pts[0][0],r.pts[1][1]-r.pts[0][1]),lowTop=r=>3600-r.sd-len(r)/F,
     at=(r,p)=>{/* the top of r at a point on it */const d=Math.hypot(p[0]-r.pts[1][0],p[1]-r.pts[1][1]);return 3600-r.sd-d/F},
     fall=(r,top)=>{r.fall=F;r.low=0;r.sd=Math.round((3600-top)*10)/10};
   const d1=P('dr-1'),d0=P('dr-0'),ur=P('dr-ur'),wb=P('dr-wb');fall(d1,3570);fall(d0,lowTop(d1));fall(ur,at(d0,[9700,11200])+len(ur)/F);fall(wb,at(ur,[7900,11200])+len(wb)/F)}
  else DV('ft1','FTRP',7000,12650);
  /* cable tray from the switchboard (L1) or the floor's board (L2) along the corridor to the distribution board */
  if(risers)R('ct','ct',[[14600,12100],[14600,6550],[1600,6550]]);else{/* the board is a wall item and seats on the nearest wall: start the tray where it really is */const db=o.S().objs.filter(x=>x.code==='DB').sort((p,q)=>Math.hypot(p.x-14600,p.y-12400)-Math.hypot(q.x-14600,q.y-12400))[0];R('ct','ct',[[db.x,db.y],[db.x,6550],[1600,6550]])};
  o.addObjs(L,false);const D2=DL.map(([i,c,x,y])=>{const d=o.devFromLib(c,x,y);d.id=i;return d});o.addObjs(D2,false);o.devSync();
  /* every run end over the plant or fitting it serves drops to it (as drawing it with the Services tool does), before the crossings are offset */
  const drops=o.svcDropAll();const off=o.svcOffsetFloor();return {n:L.length+D2.length,off,drops}};
 const n1=svc(0,true);
 shell(1,[['Open office',0,0,18000,5000],['Conference',0,6800,4500,6200],['Toilets',4500,6800,3500,6200],['Plant room',8000,6800,7200,6200]]);
 run([{do:'door',x:3000,y:5000},{do:'door',x:12000,y:5000},{do:'array',code:'WS1470',x:2000,y:1200,rows:2,cols:9,dx:1600,dy:2200},{do:'place',code:'MTS2412',x:2250,y:9900,rotation:90},{do:'place',code:'AHU',x:12600,y:10600},{do:'place',code:'DB',x:14600,y:12400},{do:'place',code:'DB',x:1600,y:6550}]);SAN();
 const n2=svc(1,false);
 const ends=[0,1].map(lv=>{o.switchFloor(ids[lv]);return o.svcEndsAll().map(f=>[f.name,f.list.map(e=>e.txt||JSON.stringify(e).slice(0,120)),'plan only:',(f.plan||[]).map(e=>e.txt)])})[0];const dropsMade=[n1.drops,n2.drops];
 const dropsDrawn=o.S().bld.levels.map(l=>{o.switchFloor(l.id);return o.svcDrops().map(d=>d.id+'>'+d.q+' '+Math.round(d.z0)+'-'+Math.round(d.z1))});
 const head=o.svcHeadAll?o.svcHeadAll().map(f=>[f.name,f.list.length]):null;const falls=o.svcFallAll?o.svcFallAll().map(f=>[f.name,f.n,f.list.map(x=>x.txt)]):null;
 const drs=o.S().bld.levels.map(l=>{o.switchFloor(l.id);return o.S().objs.filter(x=>x.t==='trunk'&&x.sys==='dr').map(x=>[x.id,x.sd,x.fall,x.low,x.pts.map(p=>p.join(',')).join(' ')])});
 o.switchFloor(ids[1]);const dbs=o.S().objs.filter(x=>x.code==='DB').map(x=>[x.id,x.x,x.y,x.w,x.d,x.r]);const ctL2=o.S().objs.filter(x=>x.t==='trunk'&&x.sys==='ct').map(x=>JSON.stringify(x.pts));
 const passed=[n1.off,n2.off].map(x=>typeof x==='object'?JSON.stringify(x).slice(0,300):x);const dev=[];
 o.switchFloor(ids[0]);o.fit();o.draw();
 return {dropsMade,dropsDrawn,dbs,ctL2,log:log.slice(0,40),n1:n1.n,n2:n2.n,passed,ends,head,falls,drs,clashes:o.svcClashAll().map(f=>[f.name,f.list.map(c=>c.txt+" | "+c.a+" x "+c.b+" @"+Math.round(c.x)+","+Math.round(c.y)+" z"+Math.round(c.z||0))]),json:o.planJSON()}});
fs.writeFileSync(require('path').join(__dirname,'../../docs/demo/demo-office-services.storeybook'),typeof out.json==='string'?out.json:JSON.stringify(out.json));delete out.json;
console.log(JSON.stringify(out,null,1));console.log('errs',errs);await b.close()})();
