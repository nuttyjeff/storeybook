/* 6.1.1, faults of buildings of many floors found on 31 Dec 2026: a stair pasted on a floor it does not serve, and the doors and windows of a room that is deleted.
   Each case fails on the code before. No AI, no browser.
     node test/tools/fix611c-floors-suite.mjs [folder of another copy of the app]
   A case is [id, name, function run in the app's own scope]: it gives {ok, d}. */
import path from 'path';import {fileURLToPath} from 'url';import {load} from './node-app.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
/* B1 and L1 to L4, L1 open. LV gives a floor's id, ON the floors that hold one of these things, SAY what the last message was */
const HELP=`globalThis.NB=cmds=>{newTab(blankPlan(),true);P.layers={};P.hideCats=[];aiRun(cmds||[{do:'room',name:'Hall',x:0,y:0,w:9000,h:6000}]);ensureBld(S);syncFloorOut(S);const b=S.bld,l0=b.levels[0];b.levels=[{id:'b1',kind:'B',unique:false,fit:[],names:{}},l0];for(let i=2;i<5;i++)b.levels.push({id:'l'+i,kind:'L',unique:false,fit:[],names:{}});b.active=l0.id;syncFloorIn(S);past.length=0;future.length=0};
globalThis.LV=n=>{const m=levelNames(S.bld);return S.bld.levels.find(l=>m[l.id]===n).id};globalThis.GO=n=>switchFloor(LV(n));
globalThis.ON=t=>['B1','L1','L2','L3','L4'].filter(n=>(floorObjsOf(S,LV(n))||[]).some(t)).join();
globalThis.ST=(id,m)=>Object.assign({id,t:'item',cat:'Core',name:'Stair',code:'ST1',shape:'stair',x:3000,y:3000,w:2600,d:5000,h:0,r:0,gid:null,from:null,to:null},m);
globalThis.WN=(id,x,y,m)=>Object.assign({id,t:'item',cat:'Window',shape:'window',name:'Window',code:'W1',x,y,w:1200,d:100,h:1200,r:0,gid:null},m);
globalThis.SAY='';toast=(f=>function(m){SAY=String(m);return f.apply(this,arguments)})(toast);0`;
export const LIST=[
['paste-stair','a stair that runs from B1 to L2, copied and pasted on L3, is still on L3 after another floor was opened; the message says which floors it runs through; one Undo takes it away and leaves the first stair as it was; Redo has it again',()=>{
  NB();addObjs([ST('s1',{to:LV('L2')})],true);copySel();GO('L3');const p=past.length;pasteClip(false);const say=SAY,steps=past.length-p,n=S.objs.find(isCore);GO('L4');GO('L3');const L=[ON(o=>n&&o.id===n.id),ON(o=>o.id==='s1')];undo();const u=[ON(o=>n&&o.id===n.id),ON(o=>o.id==='s1')];redo();L.push(ON(o=>n&&o.id===n.id));
  return{ok:L[0]==='B1,L1,L2,L3'&&L[1]==='B1,L1,L2'&&L[2]===L[0]&&u[0]===''&&u[1]===L[1]&&steps===1&&/L3/.test(say)&&/B1 to L3/.test(say),d:JSON.stringify([L,u,steps,say])}}],
['paste-down','a lift for L3 to L4 that is cut and pasted on L1 stands on L1; a column of the grid pasted lower down does the same; one that serves the floor already keeps its floors and nothing is said',()=>{
  const L=[];NB();GO('L3');addObjs([ST('s1',{name:'Lift',code:'LF1',shape:'lift',w:2000,d:2000,from:LV('L3')})],true);copySel();deleteSel(true);GO('L1');pasteClip(false);GO('L4');GO('L1');L.push(ON(isCore));
  NB();GO('L4');addObjs([{id:'c1',t:'item',cat:'Column',name:'Column',code:'C600',shape:'col',x:2000,y:2000,w:600,d:600,h:0,r:0,gid:null,bldCol:true,from:LV('L4'),to:LV('L4')}],true);copySel();GO('L2');pasteClip(false);GO('L3');GO('L2');L.push(ON(o=>isCol(o)&&o.id!=='c1'),ON(o=>o.id==='c1'));
  NB();addObjs([ST('s1',{to:LV('L2')})],true);copySel();GO('L2');SAY='';pasteClip(false);GO('L1');L.push(ON(o=>isCore(o)&&o.id!=='s1'),/did not reach/.test(SAY)?'said':'');
  return{ok:L.join('|')==='L1,L2,L3,L4|L2,L3,L4|L4|B1,L1,L2|',d:L.join('|')}}],
['room-openings','a room that is deleted takes the windows and doors of its own walls, on a floor of its own and on typical floors, in one Undo step, and the message counts them; the furniture stays, and so does a window in the wall of the next room or in a drawn wall that stays',()=>{
  const make=()=>{NB([{do:'room',name:'A',x:0,y:0,w:6000,h:5000},{do:'room',name:'B',x:6000,y:0,w:6000,h:5000}]);addObjs([WN('wa',3000,0),WN('w1',9000,0),WN('w2',9000,5000),WN('w3',12000,2500,{r:90}),WN('mid',6000,2500,{r:90}),WN('d1',10500,5000,{cat:'Door',shape:'door',name:'Door',code:'D1',w:900,h:2100}),{id:'sofa',t:'item',cat:'Seating',name:'Sofa',code:'SF',shape:'rect',x:9000,y:2500,w:2000,d:900,h:800,r:0,gid:null}])},
    ids=()=>S.objs.filter(o=>o.t==='item').map(o=>o.id).sort().join(),B=()=>{sel=new Set([S.objs.find(o=>o.t==='room'&&o.name==='B').id])},L=[];
  make();B();const was=ids(),p=past.length;delTold();L.push(ids(),past.length-p,SAY,ON(o=>o.id==='w1'));undo();L.push(ids()===was);redo();L.push(ids());
  make();addObjs([{id:'wl',t:'wall',pts:[[7000,0],[12000,0]],th:200,closed:false,gid:null}]);B();delTold();L.push(ids());
  /* only the floor that has walls of its own */make();GO('L4');flrOwn(S.bld,S.bld.levels[4]);syncFloorIn(S);B();delTold();GO('L1');L.push(ON(o=>o.id==='w1'));
  /* a room without walls has none to take */make();B();const b=selList()[0];b.nowall=true;S.objs=S.objs.filter(o=>o.id!=='mid'&&o.id!=='wa');delTold();L.push(ids());
  return{ok:L[0]==='mid,sofa,wa'&&L[1]===1&&L[2]==='Deleted, with 1 door and 3 windows'&&L[3]===''&&L[4]&&L[5]===L[0]&&L[6]==='mid,sofa,w1,wa'&&L[7]==='B1,L1,L2,L3'&&L[8]==='d1,sofa,w1,w2,w3',d:JSON.stringify(L)}}],
['checks-ranks','the Checks list opens when the second and later rooms of a floor have a rank in their names, and counts them',()=>{
  NB([{do:'room',name:'Store',x:0,y:0,w:6000,h:5000},{do:'room',name:'ME5 office',x:6000,y:0,w:6000,h:5000},{do:'room',name:'2 x ME5',x:12000,y:0,w:6000,h:5000}]);P.mig=Object.assign({},P.mig,{on:true});const n=S.objs.filter(o=>o.t==='room').map(o=>migRoom(o)).filter(Boolean).length,h=checksHTML(),m=/(\d+) rooms? checked/.exec(h);
  return{ok:n===2&&!!m&&+m[1]===2,d:JSON.stringify([n,m&&m[0]])}}]
];
export function cases(dir){const out=[];let E;try{E=load(dir||ROOT);E.w.confirm=()=>true;E.w.prompt=()=>null;E(HELP)}catch(e){return[{id:'load',name:'the app loads in node',ok:false,d:String(e&&e.stack||e).slice(0,300)}]}
  for(const[id,name,f]of LIST){let r;try{r=E(f)}catch(e){r={ok:false,d:String(e&&e.stack||e)}}out.push({id,name,ok:!!r.ok,d:String(r.d||'').slice(0,500)})}return out}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){const L=cases(process.argv[2]);L.forEach(c=>console.log((c.ok?'ok   ':'FAIL ')+c.id+'  '+c.name+'\n       '+c.d));console.log(L.filter(c=>c.ok).length+' of '+L.length);process.exit(0)}
