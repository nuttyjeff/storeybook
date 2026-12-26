const L=require('./lib.cjs'),fs=require('fs');
const plan=async p=>p.evaluate(()=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs([{id:'r1',t:'room',name:'Car park',ceil:'open',pts:[[0,0],[14000,0],[14000,10000],[0,10000]],gid:null}],false);
 const m=(id,sys,a,b,x)=>Object.assign(o.svcNew([a,b],sys),{id},x);
 o.addObjs([m('m1','sa',[500,3000],[7000,3000],{sd:200,w:800,h:400,bend:'c'}),m('m2','sa',[7000,3000],[13500,3000],{sd:200,w:500,h:300,bend:'c'}),
 m('b1','sa',[3000,3000],[3000,700],{sd:200,w:350,h:250,bend:'c'}),m('b2','sa',[9000,3000],[9000,700],{sd:200,w:300,h:250,bend:'c'}),
 m('t1','ct',[500,5000],[8000,5000],{sd:450,bend:'c'}),m('t2','ct',[8000,5000],[8000,9500],{sd:450,bend:'c'}),
 m('s1','spm',[500,4100],[13500,4100],{sd:300,w:150,h:150,bend:'45'}),m('s2','spb',[5000,4100],[5000,9000],{sd:342,w:65,h:65,bend:'45'}),m('s3','spb',[11000,4100],[11000,9000],{sd:342,w:65,h:65,bend:'45'}),
 m('c1','chw',[500,6200],[10000,6200],{sd:650,w:150,h:150,bend:'45'}),m('c2','chw',[10000,6200],[10000,9500],{sd:650,w:150,h:150,bend:'45'}),m('w1','dw',[500,7000],[9400,7000],{sd:700,w:60,h:60}),
 m('x1','ea',[12500,9500],[12500,500],{sd:800,w:500,h:300,bend:'c'})],false);o.selectIds([]);o.fit()});
(async()=>{const {b,p}=await L.open(null,[1600,900]);await plan(p);const shot=async(n,cams)=>{await p.evaluate(()=>window.__osp.set3D(true));await p.waitForTimeout(900);await L.rig(p,1600,900);
  await p.evaluate(()=>{const T=window.__osp.T3();T.scene.traverse(m=>{if(m.isGridHelper||m.type==='AxesHelper')m.visible=false})});for(const[k,c,t,f]of cams)L.save(await p.evaluate(a=>window.__shot(...a,true),[c,t,f]),`t/real-${n}-${k}.jpg`)};
 console.log(await p.evaluate(()=>window.__osp.svcClashActive().map(c=>c.txt)));
 const B=await p.evaluate(()=>{const b=new (window.__osp.T3()?.THREE?.Box3||Object)();return null});
 await shot('on',[['tee',[4.6,2.2,5.6],[2.6,3.2,2.4],48],['pipe',[6.6,2.1,5.6],[4.8,3.2,4.1],45],['red',[8.6,4.6,5.2],[7,3.25,3],48],['tray',[5.4,4.6,7.4],[8,3.1,5],46]]);
 const w=await L.open(null,[1600,900]);await plan(w.p);await w.p.evaluate(()=>window.__osp.set3D(true));await w.p.waitForTimeout(500);await w.p.evaluate(()=>{const b=document.querySelector('#v3-walk,[data-v3=walk],#t-walk');b&&b.click();return b&&b.id}).then(x=>console.log('walk',x));await w.p.waitForTimeout(600);await w.p.mouse.move(700,740);await w.p.mouse.down();await w.p.mouse.move(560,600,{steps:4});await w.p.mouse.up();await w.p.waitForTimeout(1500);await w.p.evaluate(()=>{const W=window.__osp.WALK;W.pitch=0.42});await w.p.waitForTimeout(700);await w.p.screenshot({path:'t/real-walk.jpg',type:'jpeg'});
 console.log(await w.p.evaluate(()=>{let r=[];window.__osp.T3().scene.traverse(m=>{if(m.userData&&m.userData.svc==='slab')r.push(m.position.y)});return r}));await w.b.close();
 await b.close()})();
