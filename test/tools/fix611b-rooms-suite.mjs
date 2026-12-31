/* 6.1.1, faults of keeping work and of repeating items found on 31 Dec 2026: the agreed brief that comes back with a version, Undo of a grouped array and the array of a turned item.
   Each case fails on the code before. No AI, no browser.
     node test/tools/fix611b-rooms-suite.mjs [folder of another copy of the app]
   A case is [id, name, function run in the app's own scope]: it gives {ok, d}. */
import path from 'path';import {fileURLToPath} from 'url';import {load} from './node-app.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const HELP=`globalThis.NP=cmds=>{newTab(blankPlan(),true);P.layers={};P.hideCats=[];const r=aiRun(cmds);syncFloorOut(S);return r};
globalThis.AG=t=>{const st=interviewStart(t,interviewFactsNow());st.judge=true;briefPut(st)};globalThis.BT=()=>S.agreed?S.agreed.st.text:'none';
globalThis.DK=(id,r,m)=>Object.assign({id,t:'item',cat:'Desk',name:'Bench desk',code:'BD6',x:2000,y:2000,w:4200,d:1400,h:750,r,gid:null},m);
globalThis.BX9=o=>{const b=objBox(o);return[b.x0,b.y0,b.x1,b.y1].map(Math.round)};0`;
export const LIST=[
['brief-back','a snapshot brings back the brief that was agreed when it was taken, and one Undo has the later brief again; a snapshot from before any brief leaves the brief alone, and so does one without it from an older file',()=>{
  NP([{do:'room',name:'Hall',x:0,y:0,w:9000,h:6000}]);window.confirm=()=>true;const bare=snapTake('bare',true);AG('an office for 40 people on 5 storeys');const kept=snapTake('kept',true);AG('a barracks for 200 men on 3 storeys');const p=past.length,L=[];
  snapRestore(kept.id);L.push(BT(),past.length-p);undo();L.push(BT());redo();L.push(BT());undo();snapRestore(bare.id);L.push(BT());
  return{ok:/office/.test(L[0])&&L[1]===1&&/barracks/.test(L[2])&&/office/.test(L[3])&&/barracks/.test(L[4]),d:JSON.stringify(L)}}],
['array-group-undo','Undo of an array with its result grouped leaves the first ones ungrouped, as they were; Redo has the whole group; components stand in it as they did',()=>{
  const go=m=>{newTab(blankPlan(),true);addObjs([DK('a',0,m),DK('b',0,Object.assign({x:9000},m))],true);const was=JSON.stringify(S.objs.map(o=>[o.id,o.gid,o.cmi]));arraySel(1,2,500,500,true);const g=new Set(S.objs.map(o=>o.gid)),n=S.objs.length,cm=S.objs.map(o=>o.cmi||'');undo();const same=JSON.stringify(S.objs.map(o=>[o.id,o.gid,o.cmi]))===was;redo();
    return[n,g.size,!g.has(null),same,S.objs.length,new Set(S.objs.map(o=>o.gid)).size,m?new Set(cm).size:0].join()};
  const L=[go(),go({gid:'g1',cmp:'c1'})];return{ok:L[0]==='4,1,true,true,4,1,0'&&L[1]==='4,1,true,true,4,1,2',d:JSON.stringify(L)}}],
['array-turned','the copies of a turned item stand clear of each other by the gap that was typed, at a quarter turn and at an angle, across and down; one that is not turned is spaced as before',()=>{
  const go=(r,rows,cols)=>{newTab(blankPlan(),true);addObjs([DK('a',r)],true);arraySel(rows,cols,300,1200,false);const[a,b]=S.objs.map(BX9);return S.objs.length===2?(rows>1?b[1]-a[3]:b[0]-a[2]):'n'+S.objs.length};
  const L=[go(90,2,1),go(90,1,2),go(270,2,1),go(45,1,2),go(0,2,1),go(0,1,2),go(180,1,2)];return{ok:L.join()==='1200,300,1200,300,1200,300,300',d:L.join()}}],
['array-again','editing the array of a turned item with nothing changed leaves every copy where it stands, clear of the one before it',()=>{
  newTab(blankPlan(),true);addObjs([DK('a',90)],true);arraySel(2,2,300,1200,false);const f=()=>S.objs.map(o=>BX9(o).join()).sort().join('|'),a=f();editArray(S.objs[1],{});const b=f();editArray(S.objs[2],{cols:3});return{ok:S.objs.length===6&&a===b&&/1300,5300,/.test(a)&&new Set(a.split('|')).size===4,d:a+' then '+b}}]
];
export function cases(dir){const out=[];let E;try{E=load(dir||ROOT);E.w.confirm=()=>true;E.w.prompt=()=>null;E(HELP)}catch(e){return[{id:'load',name:'the app loads in node',ok:false,d:String(e&&e.stack||e).slice(0,300)}]}
  for(const[id,name,f]of LIST){let r;try{r=E(f)}catch(e){r={ok:false,d:String(e&&e.stack||e)}}out.push({id,name,ok:!!r.ok,d:String(r.d||'').slice(0,400)})}return out}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){const L=cases(process.argv[2]);L.forEach(c=>console.log((c.ok?'ok   ':'FAIL ')+c.id+'  '+c.name+'\n       '+c.d));console.log(L.filter(c=>c.ok).length+' of '+L.length);process.exit(0)}
