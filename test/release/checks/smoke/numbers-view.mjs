/* smoke checks: what a picture of the plan and the 3D view show of the numbers and exports mended on 26 Dec 2026. The rest of that work is checked in node (test/tools/numbers-sheets.mjs, build layer).
   Both fail on the code before it. */
import {ev,to3D} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
export const checks=[
{id:'s-num-png',name:'Plan PNG: beams and built-in joinery keep their light fill, a painted floor its colour, and the grid bubbles are whole',open:{sample:false},timeout:90000,
 run:async pg=>{const d={};try{
   await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.aiRun([{do:'grid',bays_x:'6000 x 2',bays_y:'4500 x 2',x:0,y:0,column_size:400},{do:'room',name:'Open office',x:0,y:0,w:8000,h:9000},{do:'room',name:'Plant',x:8000,y:0,w:4000,h:9000}]);
     o.S().objs.find(q=>q.name==='Open office').floorCol='#e06060';o.addObjs([{id:'bm1',t:'item',cat:'Beam',shape:'beam',code:'BM',name:'Beam',x:10000,y:2200,w:3000,d:600,h:600,r:0},{id:'cp1',t:'item',cat:'Carpentry',shape:'carp',name:'Built-in cupboard',x:10000,y:7000,w:3000,d:600,h:2100,r:0,carp:'full'}],false);o.fit();
     window.__png=null;const U=URL.createObjectURL;URL.createObjectURL=b=>{if(b&&b.type==='image/png')window.__png=b;return U.call(URL,b)};document.querySelector('#m-png').click()});
   for(let i=0;i<60&&!await ev(pg,()=>!!window.__png);i++)await w(pg,150);
   d.p=await ev(pg,async()=>{const B=await createImageBitmap(window.__png),c=document.createElement('canvas');c.width=B.width;c.height=B.height;const g=c.getContext('2d');g.drawImage(B,0,0);window.__pngURL=c.toDataURL('image/png');
     /* the picture is the drawing with 1 m round it; the grid's bubbles stand 2,820 mm out */const x0=-3820,k=B.width/(12000+2400+1000+3820),px=(x,y)=>[...g.getImageData(Math.round((x-x0)*k),Math.round((y-x0)*k),1,1).data].slice(0,3),dark=(x,y,r)=>{let n=0;const D=g.getImageData(Math.round((x-r-x0)*k),Math.round((y-r-x0)*k),Math.round(2*r*k),Math.round(2*r*k)).data;for(let i=0;i<D.length;i+=4)if(D[i]+D[i+1]+D[i+2]<600)n++;return n};
     return{size:[B.width,B.height],beam:px(8900,2050),join:px(9200,6900),floor:px(2000,7500),bubble:dark(0,-2400,480),edge:dark(0,-2700,120)}});
   if(process.env.NUM_SHOTS)(await import('fs')).writeFileSync(process.env.NUM_SHOTS+'/plan.png',Buffer.from((await ev(pg,()=>window.__pngURL)).split(',')[1],'base64'));
   const lum=q=>(q[0]+q[1]+q[2])/3,ok=[lum(d.p.beam)>120,lum(d.p.join)>120,d.p.floor[0]>d.p.floor[1]+40,d.p.bubble>20&&d.p.edge>3,!pg.errs.length];d.ok=ok;d.errs=pg.errs.slice(0,3);return{pass:ok.every(Boolean),detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-num-low3d',name:'A low wall is as low in 3D as it was drawn, beside walls of full height',open:{sample:false},timeout:90000,
 run:async pg=>{const d={};try{
   await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.aiRun([{do:'room',name:'A',x:0,y:0,w:12000,h:9000},{do:'wall',pts:[[4000,1000],[4000,8000]],height:1100}]);o.P().wall3d='full';o.fit()});await to3D(pg);await w(pg,600);
   d.t=await ev(pg,()=>{const T=window.__osp.T3(),low=window.__osp.S().objs.find(o=>o.t==='wall').id,room=window.__osp.S().objs.find(o=>o.t==='room').id,top=id=>{let m=0;T.scene.traverse(x=>{if(x.isMesh&&x.userData.id===id&&x.userData.paint==='wall'){x.updateWorldMatrix(true,false);m=Math.max(m,new T.THREE.Box3().setFromObject(x).max.y*1000)}});return Math.round(m)};return[top(low),top(room)]});
   if(process.env.NUM_SHOTS)await pg.screenshot({path:process.env.NUM_SHOTS+'/low3d.png'});
   d.errs=pg.errs.slice(0,3);return{pass:Math.abs(d.t[0]-1100)<5&&d.t[1]>2000&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-num-roof',name:'The drawing set has a roof plan once plant stands on the roof, with each unit drawn, named and counted',open:{sample:false},timeout:90000,
 run:async pg=>{const d={};try{
   d.r=await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.aiRun([{do:'room',name:'Hall',x:0,y:0,w:20000,h:12000},{do:'place',code:'AHU',x:3000,y:3000}]);const S=o.S(),b=S.bld,u=S.objs.find(q=>q.code==='AHU');b.roofFit=[5000,13000].map((x,i)=>Object.assign(JSON.parse(JSON.stringify(u)),{id:'rf'+i,x,y:6000}));S.sheets={stage:2,size:'A1'};
     const no=o.shSet().list.filter(s=>s.id==='roof').length,C=o.shSheet('roof');window.__roof=C.svg;const T=C.ops.filter(q=>q.k==='t').map(q=>q.t);b.roofFit=[];const paths=C.ops.filter(q=>q.k==='p').length,none=o.shSheet('arch').ops.length;return{no,title:C.title,num:C.no,names:T.filter(t=>t==='Air handling unit').length,count:T.some(t=>/Air handling unit.*\(2\)/.test(t)),paths,none}});
   if(process.env.NUM_SHOTS){await ev(pg,()=>{const e=document.createElement('div');e.style.cssText='background:#fff;position:fixed;inset:0;z-index:9999';e.innerHTML=window.__roof;document.body.appendChild(e)});await pg.screenshot({path:process.env.NUM_SHOTS+'/roof-sheet.png'})}
   d.errs=pg.errs.slice(0,3);return{pass:d.r.no===1&&d.r.title==='Roof plan'&&d.r.num==='A-102'&&d.r.names===2&&d.r.count&&d.r.paths>12&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
];
