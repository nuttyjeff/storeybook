/* smoke checks: the AI's services commands (backlog G3, slice 1, 20 Dec 2026). Each command is run through window.__osp.aiRun, the command layer the AI's
   answers go through, with no network and no AI: service, riser, device, services_zone, offset_crossings, drop and check services; the refusals by the
   approved rules SVC-D18 and ARC-51; and the exhaust fan that an exhaust duct ends on. Every check fails on the code before this work: the commands were
   unknown and the library had no exhaust fan. */
import {ev} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
const ROOM={id:'r1',t:'room',name:'Office',pts:[[0,0],[12000,0],[12000,8000],[0,8000]],gid:null};
const plan=async pg=>{await ev(pg,R=>{const o=window.__osp,p=o.blankPlan();o.newTab(p);o.addObjs(R,false);o.fit()},[ROOM]);await w(pg,300)};
/* run commands; give back the log, the errors, the info and the typed runs, risers and devices made */
const run=(pg,cmds)=>ev(pg,cmds=>{const o=window.__osp,before=new Set(o.S().objs.map(x=>x.id)),r=o.aiRun(cmds),made=o.S().objs.filter(x=>!before.has(x.id)).map(x=>({id:x.id,t:x.t,sys:x.sys,code:x.code,shape:x.shape,pts:x.pts,w:x.w,h:x.h,d:x.d,sd:x.sd,z:x.z,fall:x.fall,low:x.low,on:x.on,x:x.x,y:x.y,label:x.label}));
  return{log:r.log,err:r.err,info:r.info,made}},cmds);
const fin=(pg,d,ok)=>{d.errs=pg.errs.slice(0,3);d.ok=ok;return{pass:ok.every(Boolean)&&!pg.errs.length,detail:d}};
const DESK={sample:false,viewport:{width:1400,height:900}};
const T=(id,name,fn)=>({id,name,open:DESK,timeout:120000,run:async pg=>{const d={};try{await plan(pg);return fin(pg,d,await fn(pg,d))}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}});
export const checks=[
T('s-cmd-service','AI command "service": a supply duct along three points is two runs (one per straight piece) with the size and level asked for; a drainage pipe falls 1:60 toward its last point by default, each piece carrying on from the one before; "above_floor" sets the underside',
 async(pg,d)=>{d.a=await run(pg,[{do:'service',system:'sa',pts:[[1000,1000],[6000,1000],[6000,5000]],size:'500x250',level:{below_soffit:100}}]);
   d.b=await run(pg,[{do:'service',system:'dr',pts:[[1000,3000],[7000,3000],[7000,6000]],dia:150}]);
   d.c=await run(pg,[{do:'service',system:'chw',pts:[[2000,6000],[9000,6000]],dia:80,level:{above_floor:2400}}]);
   d.lv=await ev(pg,ids=>ids.map(id=>{const o=window.__osp;return o.svcLevel(o.byId(id))}),d.b.made.map(x=>x.id));
   const A=d.a.made,B=d.b.made,C=d.c.made[0]||{};
   return[!d.a.err.length&&A.length===2&&A.every(x=>x.t==='trunk'&&x.sys==='sa'&&x.pts.length===2&&x.w===500&&x.h===250&&x.sd===100&&x.z==null),
     !d.b.err.length&&B.length===2&&B.every(x=>x.sys==='dr'&&x.w===150&&x.h===150&&x.fall===60&&x.low==null),
     d.lv.length===2&&Math.abs(d.lv[0].e[1].bot-d.lv[1].e[0].bot)<0.2&&Math.abs(d.lv[0].dz-100)<0.2,
     !d.c.err.length&&C.z===2400&&C.sd==null&&C.w===80,/service SA 500×250, 2 pieces/.test(d.a.log[0]||'')]}),
T('s-cmd-refuse','AI command "service" is refused, naming the rule, and nothing is drawn: drainage at 1:80, 1:10 or level (SVC-D18, 1:20 to 1:60), a drainage pipe of 75 mm (SVC-D18, at least 100), a duct whose underside is 1,500 above the floor (ARC-51, 2,000 headroom); a drainage pipe at 1:40 and 100 mm is drawn',
 async(pg,d)=>{const R=[];for(const c of[{fall:80},{fall:10},{fall:0},{dia:75}])R.push(await run(pg,[Object.assign({do:'service',system:'dr',pts:[[1000,2000],[6000,2000]]},c)]));
   d.r=R.map(x=>({n:x.made.length,e:x.err[0]||''}));d.h=await run(pg,[{do:'service',system:'sa',pts:[[1000,4000],[6000,4000]],level:{above_floor:1500}}]);
   d.ok=await run(pg,[{do:'service',system:'dr',pts:[[1000,6000],[6000,6000]],fall:'1:40',dia:100}]);
   return[d.r.every(x=>x.n===0&&/refused by rule SVC-D18/.test(x.e)),/1:20 to 1:60/.test(d.r[0].e)&&/shallower/.test(d.r[0].e)&&/steeper/.test(d.r[1].e)&&/level/.test(d.r[2].e),/at least 100 mm/.test(d.r[3].e),
     d.h.made.length===0&&/refused by rule ARC-51/.test(d.h.err[0]||'')&&/1,500 above the floor/.test(d.h.err[0]||''),!d.ok.err.length&&d.ok.made.length===1&&d.ok.made[0].fall===40]}),
T('s-cmd-riser','AI command "riser": a 150 mm drainage riser stands where asked, on every floor (one object kept for the building); one of 80 mm is refused by SVC-D18 (a discharge stack is at least 100 mm)',
 async(pg,d)=>{d.a=await run(pg,[{do:'riser',system:'dr',x:3000,y:3000,dia:150}]);d.b=await run(pg,[{do:'riser',system:'DR',x:5000,y:3000,dia:80}]);d.c=await run(pg,[{do:'riser',system:'ea',x:8000,y:3000,size:'400x300'}]);
   const r=d.a.made[0]||{},e=d.c.made[0]||{};return[!d.a.err.length&&r.shape==='riser'&&r.sys==='dr'&&r.w===150&&r.x===3000&&r.y===3000,d.b.made.length===0&&/refused by rule SVC-D18/.test(d.b.err[0]||''),e.sys==='ea'&&e.w===400&&e.d===300]}),
T('s-cmd-device','AI command "device": a supply diffuser asked for 200 mm off a supply duct sits on the duct; a sprinkler head with no sprinkler pipe within reach is refused with the reason, and a code that is not a device is refused',
 async(pg,d)=>{d.s=await run(pg,[{do:'service',system:'sa',pts:[[1000,2000],[9000,2000]]}]);d.a=await run(pg,[{do:'device',code:'DIFS',x:4000,y:2200}]);d.b=await run(pg,[{do:'device',code:'SPRH',x:4000,y:6000}]);d.c=await run(pg,[{do:'device',code:'AHU',x:4000,y:6000}]);
   const run1=d.s.made[0]||{},v=d.a.made[0]||{};return[!d.a.err.length&&v.shape==='ddf'&&v.on===run1.id&&Math.abs(v.y-2000)<1&&Math.abs(v.x-4000)<1,d.b.made.length===0&&/refused: a sprinkler head sits on a sprinkler/i.test(d.b.err[0]||''),d.c.made.length===0&&/not a service device/.test(d.c.err[0]||'')]}),
T('s-cmd-zone','AI commands "services_zone" and "offset_crossings": One zone and Separate bands set the plan\'s setting; two water pipes that cross at one level are a clash, and offset_crossings dips the one that gives way, leaving no clash',
 async(pg,d)=>{d.z1=await run(pg,[{do:'services_zone',mode:'one'}]);d.v1=await ev(pg,()=>window.__osp.S().svz);d.z2=await run(pg,[{do:'services_zone',mode:'bands'}]);d.v2=await ev(pg,()=>window.__osp.S().svz);
   await run(pg,[{do:'service',system:'chw',pts:[[1000,3000],[9000,3000]]},{do:'service',system:'dw',pts:[[5000,1000],[5000,6000]]}]);d.c0=await ev(pg,()=>window.__osp.svcClashAll()[0].list.length);
   d.o=await run(pg,[{do:'offset_crossings'}]);d.c1=await ev(pg,()=>window.__osp.svcClashAll()[0].list.length);
   return[d.v1===1&&d.v2==null&&!d.z1.err.length&&!d.z2.err.length,d.c0===1,!d.o.err.length&&/Offset crossings: 1 moved/.test(d.o.info.join(' ')),d.c1===0]}),
T('s-cmd-exhaust','Exhaust fan: the Library has an exhaust fan (EXF, a wall item) and a roof exhaust outlet (ROUT), library revision 17 or later; an exhaust duct drawn by the AI to end on the fan is over it on plan only, the AI command "drop" joins it at the fan\'s centre (2,500 above the floor) and the end is then connected',
 async(pg,d)=>{d.lib=await ev(pg,()=>{const o=window.__osp,L=o.LIB(),f=L.find(l=>l.code==='EXF'),r=L.find(l=>l.code==='ROUT');return[f&&f.mount,f&&f.mh,!!r,o.libV()]});
   await ev(pg,()=>{const o=window.__osp,f=o.devFromLib('EXF',9000,4000);f.id='fan';o.addObjs([f],false)});await w(pg,200);
   d.s=await run(pg,[{do:'service',system:'ea',pts:[[2000,4000],[9000,4000]]}]);const id=(d.s.made[0]||{}).id;
   d.h0=await ev(pg,id=>window.__osp.svcEndHit(id,1),id);d.dr=await run(pg,[{do:'drop',id}]);d.h1=await ev(pg,id=>window.__osp.svcEndHit(id,1),id);d.dd=await ev(pg,()=>window.__osp.svcDrops().map(x=>x.id+':'+x.q+':'+Math.round(x.z0)));d.at=await ev(pg,()=>window.__osp.svcDropAt('fan'));
   d.again=await run(pg,[{do:'drop',id}]);
   return[d.lib.slice(0,3).join()==='wall,2300,true'&&d.lib[3]>=17,!!d.h0&&d.h0.k==='plan',!d.dr.err.length&&/drop to Exhaust fan/.test(d.dr.log[0]||''),!!d.h1&&d.h1.k==='item'&&d.dd.join()===id+':fan:2500',d.at===2500,/nothing to drop to/.test(d.again.err[0]||'')]}),
T('s-cmd-check','AI command "check" with "what":"services" answers with the five services checks as text: clashes, headroom, open ends, connected on plan only and drainage falls, naming what it found',
 async(pg,d)=>{await run(pg,[{do:'service',system:'chw',pts:[[1000,3000],[9000,3000]]},{do:'service',system:'dw',pts:[[5000,1000],[5000,6000]]}]);d.c=await run(pg,[{do:'check',what:'services'}]);const t=d.c.info.join('\n');d.t=t.slice(0,1500);
   return[!d.c.err.length,/Service clashes/.test(t)&&/Chilled water pipe/.test(t),/Headroom under services \(rule ARC-51/.test(t)&&/none below/.test(t),/Open ends: 4:/.test(t),/Connected on plan only.*none/.test(t),/Drainage falls \(rule SVC-D18.*none outside/.test(t)]}),
];
