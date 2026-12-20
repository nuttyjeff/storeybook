/* smoke checks: a plan file is untrusted (security review G8, 21 Dec 2026). A crafted colour, id or other field opened from disk must never run script
   when the plan is drawn: the review found that a colour like red"/><image href="x:" onerror="..."/> ran script on open, with no click, and came back
   on every reload through autosave. Each check gets its own fresh page (see the folder runner in ../smoke.mjs). Fails on the code before the fix. */
import {ev,to3D} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
const X='red"/><image href="x:" onerror="window.__pwned=(window.__pwned||0)+1"/><path d="';
const XI='a1"/><image href="x:" onerror="window.__pwned=(window.__pwned||0)+1"/><path d="';
export const checks=[
{id:'s-sec-plan',name:'A hostile plan file opened through the file picker runs no script: a crafted colour or id on a room, wall, item, riser, device, trunking run, service run or floor is cleaned on open, in the plan, in 3D and after a reload; the plan still opens with its objects; a legitimate hex colour and plain id are kept',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:150000,
 run:async(pg)=>{const d={};try{
   const plan={app:'layout-planner',v:8,name:'Hostile',objs:[
     {id:XI,t:'room',name:'Office',pts:[[0,0],[6000,0],[6000,4000],[0,4000]],gid:null,col:X,floorCol:X},
     {id:'w1',t:'wall',pts:[[0,5000],[6000,5000]],th:150,gid:XI,col:X},
     {id:'i1',t:'item',code:'WS1470',name:'Desk',cat:'Workstation',shape:'rect"/><image href="x:" onerror="window.__pwned=1"/><path d="',w:1400,d:700,h:730,x:2000,y:2000,r:0,gid:null,col:X},
     {id:'t1',t:'trunk',pts:[[500,1000],[5500,1000]],w:150,h:100,gid:null,col:X},
     {id:'s1',t:'trunk',sys:'sa',pts:[[500,3000],[5500,3000]],w:400,h:300,sd:30,gid:null,col:X},
     {id:'rs1',t:'item',code:'RISER-SA',name:'Riser',cat:'Services',shape:'riser',sys:'sa',w:400,d:300,h:0,x:5000,y:500,r:0,gid:null,col:X,from:XI,to:XI},
     {id:'d1',t:'item',code:'DIFS',name:'Diffuser',cat:'Services',shape:'ddf',w:600,h:150,d:600,x:3000,y:3000,r:0,gid:null,on:XI,col:X},
     {id:'ok1',t:'item',code:'WS1470',name:'Kept',cat:'Workstation',shape:'rect',w:1400,d:700,h:730,x:4000,y:2000,r:0,gid:null,col:'#1f7a4d'}]};
   const txt=JSON.stringify(plan);
   /* a second file: a floor whose id is the payload */
   const plan2={app:'layout-planner',v:8,name:'Hostile floors',objs:[{id:'r9',t:'room',name:'A',pts:[[0,0],[3000,0],[3000,3000],[0,3000]],gid:null}],bld:{levels:[{id:XI,kind:'L',unique:false,fit:[],names:{}}],active:XI}};
   await pg.setInputFiles('#f-plan',{name:'hostile.storeybook',mimeType:'application/json',buffer:Buffer.from(txt)});await w(pg,1500);
   const r1=await ev(pg,()=>{const o=window.__osp,S=o.S();return{pw:window.__pwned||0,n:S.objs.length,name:S.name,kept:(S.objs.find(x=>x.id==='ok1')||{}).col||null,
     bad:S.objs.filter(x=>Object.entries(x).some(([k,v])=>typeof v==='string'&&/[<>"'`]/.test(v)&&!['name','label','text'].includes(k))).length,lv:S.bld.levels.map(l=>l.id),img:document.querySelectorAll('#plan image[href^="x:"]').length}});
   await pg.setInputFiles('#f-plan',{name:'hostile2.storeybook',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(plan2))});await w(pg,1500);
   const r3=await ev(pg,()=>({pw:window.__pwned||0,lv:window.__osp.S().bld.levels.map(l=>l.id),img:document.querySelectorAll('[href^="x:"]').length}));d.r3=r3;
   await to3D(pg);await w(pg,1500);const p3=await ev(pg,()=>window.__pwned||0);
   await ev(pg,()=>window.__osp.markDirty&&window.__osp.markDirty());await w(pg,1200);await pg.reload({waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await w(pg,1500);
   const r2=await ev(pg,()=>({pw:window.__pwned||0,img:document.querySelectorAll('#plan image[href^="x:"]').length}));
   d.r1=r1;d.p3=p3;d.r2=r2;d.errs=pg.errs.slice(0,3);
   const ok=r1.pw===0&&p3===0&&r2.pw===0&&r1.img===0&&r2.img===0&&r1.bad===0&&r1.name==='Hostile'&&r1.n>=7&&r1.kept==='#1f7a4d'&&r3.pw===0&&r3.img===0&&r3.lv.every(id=>/^[A-Za-z0-9_.:-]+$/.test(id));
   return{pass:ok,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-sec-csv',name:'A spreadsheet export never starts a cell with = + - or @ from a name the user typed (formula injection): such a cell is written with a leading apostrophe; ordinary numbers, including negative ones, stay numbers',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:60000,
 run:async(pg)=>{const d={};try{
   d.v=await ev(pg,()=>{const c=window.__osp.csvCell||window.csvCell;return c?[c('=HYPERLINK("x")'),c('+1+1'),c('@SUM(A1)'),c('-cmd'),c('Office'),c(-250),c(12.5)]:null});
   const v=d.v;const ok=!!v&&v[0].startsWith("\"'=")&&/^"?'\+/.test(v[1])&&/^"?'@/.test(v[2])&&/^"?'-cmd/.test(v[3])&&/Office/.test(v[4])&&!/'/.test(String(v[5]))&&!/'/.test(String(v[6]));
   return{pass:ok,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
];
