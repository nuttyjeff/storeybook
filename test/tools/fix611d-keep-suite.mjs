/* 6.1.1, faults of lost work found on 1 Jan 2027: a building shape that is refused took the snapshots and the picture under the plan with it, a copy without the picture went over one that had it,
   options took a snapshot made after they were planned, and two parts of the library had one key. Each case fails on the code before. No AI, no browser; what only a browser shows is in
   test/release/checks/smoke/fix611d-keep.mjs.
     node test/tools/fix611d-keep-suite.mjs [folder of another copy of the app]
   A case is [id, name, function run in the app's own scope]: it gives {ok, d}. */
import path from 'path';import {fileURLToPath} from 'url';import {load} from './node-app.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
/* a plan with a snapshot, a revision and a picture underneath; ALL is the whole of the plan as it is saved */
const HELP=`globalThis.PIC='data:image/png;base64,iVBORw0KGgo'+'A'.repeat(400);globalThis.UND=(uid,src)=>({uid,name:'Scan',src,x:0,y:0,w:20000,h:12000,iw:200,ih:120,op:0.5,show:true});
globalThis.NB=()=>{newTab(blankPlan(),true);P.layers={};P.hideCats=[];aiRun([{do:'room',name:'Hall',x:0,y:0,w:9000,h:6000},{do:'add_floor',total:3}]);ensureBld(S);S.pid=S.pid||'p'+Math.random().toString(36).slice(2);S.name='Test';S.notes='Keep me';
  S.underlay=UND('u1',PIC);underCache.u1=PIC;S.snaps=[{t:1,note:'Before',data:JSON.stringify({name:'Test',objs:[]})}];S.revs=[{rev:'A',date:'2027-01-01',note:'First'}];past=[];future=[];syncFloorOut(S)};
globalThis.ALL=()=>JSON.stringify(Object.assign({},S,/* no pins, and an empty list of them, are one */S.pins&&!S.pins.length?{pins:undefined}:{}));globalThis.SAY='';toast=(f=>function(m){SAY=String(m);return f.apply(this,arguments)})(toast);0`;
export const LIST=[
['shape-refused','a building shape that cannot be drawn changes nothing in the plan: its id, snapshots, revisions, picture, notes and rooms are as they were, it is not marked as changed, there is no Undo step, and the reason is said',()=>{
  const L=[],go=(k,v)=>{NB();const a=ALL(),pid=S.pid,T=curTab;dirty=false;const o=Object.assign({},SHF.v);SHF.k=k;Object.assign(SHF.v,v);SAY='';shapeFormDraw();SHF.v=o;SHF.k='horseshoe';
    L.push([ALL()===a,S===T.S,S.pid===pid,S.snaps&&S.snaps.length,S.revs&&S.revs.length,!!S.underlay&&S.underlay.src===PIC,dirty,past.length,!!SAY])};
  go('courtyard',{w:40000,h:20000,d2:19000});go('courtyard',{w:40000,h:20000,d2:19000,to:2});go('l',{w:40000,h:20000,d2:30000});
  /* and one that can be drawn keeps them too, in one step */NB();SHF.k='l';SHF.v.d2=8000;shapeFormDraw();SHF.v.d2='';SHF.k='horseshoe';const ok=[past.length,S.snaps.length,!!S.pid,S.underlay.src===PIC];
  return{ok:L.every(x=>x.join()==='true,true,true,1,1,true,false,0,true')&&ok.join()==='1,1,true,true',d:JSON.stringify([L,ok])}}],
['options-keep','an option shown on the plan keeps a snapshot, a note and a picture put in after the options were planned',()=>{
  newTab(blankPlan(),true);S.pid='optkeep';S.name='Mine';const st=interviewStart('an office of 3 storeys with about 600 m2 a floor',interviewFactsNow()),from={plan:clone(S),pid:S.pid,mark:teamMark(S)},W=clone(S);W.objs=[{id:'r1',t:'room',name:'Office',pts:[[0,0],[9000,0],[9000,6000],[0,6000]],gid:null}];
  S.notes='Ask about the plot';S.snaps=[{t:1,note:'Before',data:'{}'}];S.underlay=UND('u2',PIC);OPTS.take={mark:ivMark(st),plan:W,out:{},ms:0};OPTS.from=from;const r=optReady({st},clone(S));OPTS.take=null;OPTS.from=null;const p=r&&r.plan;
  return{ok:!!p&&p.objs.length===1&&p.notes==='Ask about the plot'&&(p.snaps||[]).length===1&&!!p.underlay&&p.underlay.src===PIC,d:JSON.stringify(p&&[p.objs.length,p.notes,(p.snaps||[]).length,p.underlay&&p.underlay.src&&p.underlay.src.length])}}],
['picture-stays','a copy of the plan without the picture, written over a stored one that has it, takes the picture along; a picture that was taken away or replaced, a map, and a plan without one are written as they are',()=>{
  const rec=p=>{const data=JSON.stringify(p);return{pid:'p',data,size:data.length,rev:'x'}},P0=(u,m)=>Object.assign({pid:'p',objs:[{id:'a'}]},u?{underlay:u}:{},m),had=rec(P0(UND('u1',PIC))),K=(w,r)=>{const q=picKeep(rec(w),r),u=JSON.parse(q.data).underlay;return[u?u.src===PIC?'pic':u.src:'no',q.size===q.data.length,JSON.parse(q.data).objs.length]};
  const L=[K(P0(UND('u1',null),{objs:[{id:'a'},{id:'b'}]}),had),K(P0(UND('u9',null)),had),K(P0(null),had),K(P0(Object.assign(UND('u1',null),{map:{z:1}})),had),K(P0(UND('u1',null)),null),K(P0(UND('u1',null)),rec(P0(UND('u1',null)))),K(P0(UND('u3','data:new')),had)];
  return{ok:JSON.stringify(L)==='[["pic",true,2],[null,true,1],["no",true,1],[null,true,1],[null,true,1],[null,true,1],["data:new",true,1]]',d:JSON.stringify(L)}}],
['lite-said','a plan whose picture is not in this window is never said to be all stored; with the picture, with a map or without one it is',()=>{
  const go=u=>{newTab(blankPlan(),true);S.pid='lite'+Math.random();if(u)S.underlay=u;S.objs=[{id:'r1',t:'room',name:'A',pts:[[0,0],[9000,0],[9000,6000],[0,6000]],gid:null}];return saveTabData(curTab,S)};const L=[go(UND('zz',null)),go(UND('u1',PIC)),go(null),go(Object.assign(UND('mm',null),{map:{z:1}}))];
  return{ok:L.join()==='lite,full,full,full',d:L.join()}}],
['two-parts','the drop-off porch and the ramp to a basement are two parts: the porch of Condo facilities is a porch of 15 m, the ramp of a saved plan stays a ramp, and a porch saved under the old key opens as a porch',()=>{
  const K=outKinds(),L=LIB.filter(l=>/drop-off porch|ramp to a basement/i.test(l.name)).map(l=>[l.shape,l.code,l.w,l.d].join(':')).sort(),O=(name,m)=>{const n=normObj(Object.assign({id:'x1',t:'item',cat:'Outside',name,code:'OUTDROP',shape:'xdrop',x:0,y:0,w:39000,d:6300,h:1100,r:0,gid:null},m),new Set());return n&&[n.shape,n.code,n.w,n.d,n.h].join(':')};
  const r=[O('Ramp to a basement'),O('Ramp to a basement',{op:{fall:3900}}),O('Car ramp'),O('Drop-off porch'),O('Drop-off porch',{w:15000,d:9500,h:4300}),O('Main porch',{w:18000,d:9500}),O('Drop-off ramp',{op:{fall:3900}})],again=O('Drop-off porch',{shape:'xporch',code:'OUTPORCH',w:15000,d:9500,h:4300});
  newTab(blankPlan(),true);const cf=CF.drop.sh;
  return{ok:L.length===2&&cf==='xporch'&&K[cf][1]==='Drop-off porch'&&K.xdrop[1]==='Ramp to a basement'&&r.slice(0,3).every(x=>x==='xdrop:OUTDROP:39000:6300:1100')&&r[3]==='xporch:OUTPORCH:15000:9500:4300'&&r[4]===r[3]&&r[5]==='xporch:OUTPORCH:18000:9500:4300'&&/^xdrop:/.test(r[6])&&again===r[3],d:JSON.stringify([L,cf,r,again])}}],
['porch-drawn','both are drawn and named as what they are',()=>{
  const svg=k=>{const q=outKinds()[k];return q?outSVG({id:'z',t:'item',shape:k,code:q[0],name:q[1],w:q[2],d:q[3],h:q[4],r:0,x:0,y:0}):''},a=svg('xporch'),b=svg('xdrop');return{ok:a.length>200&&b.length>50&&a!==b&&/stroke-dasharray:8 5/.test(a),d:[a.length,b.length].join()}}],
['keys-once','no outside part, and no code of the library, is defined twice',()=>{
  const by={},dup=[];Object.entries({condoKinds:typeof condoKinds==='function'&&condoKinds(),wayKinds:typeof wayKinds==='function'&&wayKinds()}).forEach(([f,o])=>o&&Object.keys(o).forEach(k=>{if(by[k])dup.push(k);by[k]=f}));
  const c={};Object.values(outKinds()).forEach(v=>{c[v[0]]=(c[v[0]]||0)+1});const l={};LIB.forEach(x=>{l[x.code]=(l[x.code]||0)+1});const d2=Object.keys(c).filter(k=>c[k]>1).concat(Object.keys(l).filter(k=>l[k]>1));return{ok:!dup.length&&!d2.length&&Object.keys(by).length>20,d:JSON.stringify([Object.keys(by).length,dup,d2])}}],
['figures-refused','a figure under nothing for VA each is refused with a message and leaves the one in force; an empty box still clears it',()=>{
  newTab(blankPlan(),true);const k=Object.keys(elecCfg().va||{})[0]||'light',L=[];L.push(elecSet(k,'40',true),S.elec.va[k]);SAY='';L.push(elecSet(k,'-5',true),S.elec.va&&S.elec.va[k],SAY);elecSet(k,'',true);L.push(!(S.elec&&S.elec.va&&S.elec.va[k]===40));return{ok:L[1]===40&&L[2]===false&&L[3]===40&&/0 or more/.test(L[4])&&L[5],d:JSON.stringify([k,L])}}]
];
export function cases(dir){const out=[];let E;try{E=load(dir||ROOT);E.w.confirm=()=>true;E.w.prompt=()=>null;E(HELP)}catch(e){return[{id:'load',name:'the app loads in node',ok:false,d:String(e&&e.stack||e).slice(0,300)}]}
  for(const[id,name,f]of LIST){let r;try{r=E(f)}catch(e){r={ok:false,d:String(e&&e.stack||e)}}out.push({id,name,ok:!!r.ok,d:String(r.d||'').slice(0,700)})}return out}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){const L=cases(process.argv[2]);L.forEach(c=>console.log((c.ok?'ok   ':'FAIL ')+c.id+'  '+c.name+'\n       '+c.d));console.log(L.filter(c=>c.ok).length+' of '+L.length);process.exitCode=L.every(c=>c.ok)?0:1}
