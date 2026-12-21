/* smoke checks: joints and doubled runs in the services clash check (Monday AI run, 21 Dec 2026). Each fails on the code before:
   a doubled run (one piece drawn over another of the same system) was counted as joined and never listed, and a fitting of a system sitting on
   that system's run, with no recorded link, was listed as a clash. */
import {ev} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
const ROOM={id:'r1',t:'room',name:'Office',pts:[[0,0],[12000,0],[12000,9000],[0,9000]],gid:null};
const setup=(pg,L)=>ev(pg,([R,L])=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs([JSON.parse(JSON.stringify(R))],false);const out=[];
  L.forEach(q=>{if(q.run){const[id,sys,a,b]=q.run,r=o.svcNew([a,b],sys);r.id=id;out.push(r)}else{const[id,code,x,y]=q.item,d=o.devFromLib(code,x,y);d.id=id;delete d.on;out.push(d)}});
  o.addObjs(out,false);o.selectIds([]);o.draw();return o.svcClashActive().map(c=>c.txt)},[ROOM,L]);
export const checks=[
{id:'s-svc-doubled',name:'Services clashes: a sprinkler branch drawn over another along its length is listed as "drawn over"; two branches end to end, and a branch that ends on another, are not listed',
 open:{sample:false},timeout:60000,
 run:async(pg)=>{const d={};try{
   d.doubled=await setup(pg,[{run:['b1','spb',[2000,1000],[2000,8000]]},{run:['b2','spb',[2000,1500],[2000,6000]]}]);
   d.endToEnd=await setup(pg,[{run:['b1','spb',[2000,1000],[2000,4000]]},{run:['b2','spb',[2000,4000],[2000,8000]]},{run:['b3','spb',[2000,6000],[6000,6000]]}]);
   const ok=d.doubled.length===1&&/drawn over/.test(d.doubled[0])&&d.endToEnd.length===0;
   d.errs=pg.errs.slice(0,3);return{pass:ok&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-svc-own-riser',name:'Services clashes: the vertical piece where a supply duct changes level at its own riser is not a clash; at a sprinkler riser it is',
 open:{sample:false},timeout:60000,
 run:async(pg)=>{const d={};try{
   const mk=rs=>ev(pg,rs=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs([{id:'r1',t:'room',name:'Office',pts:[[0,0],[12000,0],[12000,9000],[0,9000]],gid:null}],false);
     const a=o.svcNew([[1000,4000],[5000,4000]],'sa');a.id='d1';a.sd=30;const b=o.svcNew([[5000,4000],[9000,4000]],'sa');b.id='d2';b.sd=600;
     const r=o.svcRiserNew([5000,4000],rs);r.id='rs1';o.addObjs([a,b,r],false);o.selectIds([]);o.draw();return o.svcClashActive().map(c=>c.txt)},rs);
   d.own=await mk('sa');d.other=await mk('spm');
   const ok=!d.own.some(t=>/vertical piece/.test(t)&&/riser/.test(t))&&d.other.some(t=>/riser/.test(t));
   d.errs=pg.errs.slice(0,3);return{pass:ok&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
];
