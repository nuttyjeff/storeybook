/* Stepped and terraced massing: a floor that steps back from the one below leaves a terrace, drawn as one in the Building view.
   Builds two buildings through the app's own command runner (the AI's commands), opens the Building view and checks what it drew.
   Run after a dev build (node build.js):  SB_TOOLS=... node test/tools/check-stepped.mjs   One line per assertion; exit 0 on pass, 1 on fail.

   The terraced slab (like Golden Mile Complex), sizes to the middle of the wall:
     L1-L3  podium 90 m x 40 m                                        3600 m² each
     L4-L16 slab 90 m wide, from y = 4 m, 26 m deep on L4, and one command with "step":{"side":"south","by":1500}
            so each floor is 1.5 m shallower on its south side (larger y) than the one below: floor L(4+k) is 90 x (26 - 1.5k) m
            L4 2340 m², L5 2205 m², ... L16 720 m².
     Each of L4 to L15 leaves a 1.5 m x 90 m strip of its roof showing on the south (135 m²): it must carry a terrace finish
     (paving by default) and a railing on its outer edge, at the right height, and nothing may be drawn under the floor above.
   The tower on a podium (like People's Park Complex): podium L1-L6 stepped 3 m on every side with a green terrace, a tower L7-L31.
   The floating-floor check: neither building floats; a floor that reaches 10 m past the one below does, unless columns stand under
   overhangs; a 1.5 m balcony-deep reach does not. */
import {browser,openApp} from '../release/lib.mjs';
let fails=0;const ok=(cond,what,got)=>{console.log(`${cond?'PASS':'FAIL'}  ${what}${got!==undefined?`  (got ${typeof got==='string'?got:JSON.stringify(got)})`:''}`);if(!cond)fails++};
const pct=(a,b,p)=>Math.abs(a-b)<=Math.abs(b)*p/100;
const GM=[{do:'clear_floor'},{do:'add_floor',total:16},{do:'building',facade:'precast',facade_options:{precast:{win:2,col:1}}},
  {do:'room',name:'Podium',x:0,y:0,w:90000,h:40000,floors:'L1-L3',terrace_top:'paved',terrace:'rail'},
  {do:'room',name:'Slab',x:0,y:4000,w:90000,h:26000,floors:'L4-L16',step:{side:'south',by:1500}}];
const PP=[{do:'clear_floor'},{do:'add_floor',total:31},{do:'room',name:'Podium',x:0,y:0,w:90000,h:60000,floors:'L1-L6',step:{side:'all',by:3000},terrace_top:'green'},
  {do:'room',name:'Tower',x:25000,y:22000,w:40000,h:16000,floors:'L7-L31'}];
/* runs the commands, opens the Building view and reads back: errors, floor areas, floor outlines, terrace meshes, issue keys */
/* each building on a fresh page: clear_floor clears the open floor only, not the floors of the last building */
const fresh=async(b,phone)=>{const p=await openApp(b,{phone,sample:false});PAGES.push(p);return p},PAGES=[];
const build=async(b,cmds,phone)=>(await fresh(b,phone)).evaluate(async cmds=>{const o=window.__osp,w=t=>new Promise(r=>setTimeout(r,t));o.P().wall=200;const r=o.aiRun(cmds);o.aiRun([{do:'view',mode:'building'}]);await w(1500);
  const issues=o.aiIssues();return {err:r.err,rows:o.bldSchedule().rows.map(x=>({name:x.name,mid:x.mid})),floors:o.bldFloors().map(f=>({name:f.name,y:f.y,box:f.plates.map(p=>{const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]);return[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]})})),
    mesh:o.terraceMeshes(),keys:issues.keys,issues:issues.slice(),lv:o.S().bld.levels.map(l=>({t:l.terrace,tt:l.terraceTop}))}},cmds);
/* which floor a terrace mesh stands on: the highest floor whose middle is below it */
const floorOf=(R,m)=>{const f=R.floors.slice().sort((a,b)=>a.y-b.y);let at=null;for(const x of f)if(x.y<m.z)at=x.name;return at};
function checkSlab(R,tag){
  ok(!R.err.length,`${tag}terraced slab: the commands run without errors`,R.err);
  const A=Object.fromEntries(R.rows.map(x=>[x.name,x.mid])),bad=[];
  for(let n=1;n<=16;n++){const want=n<=3?3600:90*(26-1.5*(n-4));if(!pct(A['L'+n]||0,want,1))bad.push(`L${n} ${(A['L'+n]||0).toFixed(1)} not ${want}`)}
  ok(!bad.length,`${tag}every floor's outline area: podium 3600 m², then L4 2340 m² falling 135 m² a floor to L16 720 m² (1%)`,bad.length?bad:undefined);
  const F=Object.fromEntries(R.floors.map(f=>[f.name,f.box])),ob=[];
  for(let k=0;k<=12;k++){const b=(F['L'+(4+k)]||[])[0];if(!b||Math.abs(b[3]-(30000-1500*k))>300||Math.abs(b[1]-4000)>300)ob.push(`L${4+k} ${JSON.stringify(b)}`)}
  ok(!ob.length,`${tag}each slab floor's own outline (which its facade follows) ends 1.5 m further north than the one below`,ob.length?ob:undefined);
  const tb=[],eb=[];
  for(let k=0;k<12;k++){const n='L'+(4+k),y0=30000-1500*(k+1),y1=30000-1500*k,tops=R.mesh.filter(m=>m.k==='top'&&floorOf(R,m)===n),area=tops.reduce((a,m)=>a+m.w*m.d,0)/1e6,stray=tops.filter(m=>m.y<y0-300||m.y>y1+300);
    if(!pct(area,135,15)||stray.length)tb.push(`${n}: ${area.toFixed(0)} m², ${stray.length} outside the strip`);
    const edge=R.mesh.filter(m=>m.k==='edge'&&floorOf(R,m)===n&&Math.abs(m.y-y1)<300&&m.w>80000);if(!edge.length||edge[0].v!=='rail')eb.push(n)}
  ok(!tb.length,`${tag}L4 to L15 each carry a terrace finish over their 1.5 m x 90 m exposed strip (135 m², 15%) and nowhere under the floor above`,tb.length?tb:undefined);
  ok(!eb.length,`${tag}L4 to L15 each have a railing along the outer (south) edge of their terrace`,eb.length?eb:undefined);
  ok(!R.mesh.some(m=>floorOf(R,m)==='L16'),`${tag}nothing terrace-like on the top floor (it has the roof)`);
  ok(R.mesh.some(m=>m.k==='top'&&floorOf(R,m)==='L3'&&m.v==='paved'),`${tag}the podium roof beside the slab (L3) is a paved terrace`);
  ok(!R.keys.some(k=>k==='float'||k.startsWith('hang')),`${tag}a stepped building, each floor wholly on the one below, is not reported as floating`,R.issues);
}
const b=await browser();
try{
  const R=await build(b,GM);checkSlab(R,'');
  ok(R.lv.slice(3,16).every(l=>l.t==='rail'&&l.tt==='paved'),'step gives each floor of the run a railing and paving by default (drawn only where a floor above leaves its roof showing)',R.lv.slice(3,16));

  const Q=await build(b,PP);
  ok(!Q.err.length,'tower on a stepped podium: the commands run without errors',Q.err);
  {const A=Object.fromEntries(Q.rows.map(x=>[x.name,x.mid])),bad=[];for(let n=1;n<=6;n++){const k=n-1,want=(90-6*k)*(60-6*k);if(!pct(A['L'+n]||0,want,1))bad.push(`L${n} ${(A['L'+n]||0).toFixed(0)} not ${want}`)}if(!pct(A.L7||0,640,1)||!pct(A.L31||0,640,1))bad.push('tower '+A.L7+' '+A.L31);
   ok(!bad.length,'podium floors shrink 3 m on every side a floor (5400, 4536, ... 1800 m²); the tower is 640 m² on L7 and L31',bad.length?bad:undefined)}
  {const g=n=>Q.mesh.filter(m=>m.k==='top'&&m.v==='green'&&floorOf(Q,m)===n).reduce((a,m)=>a+m.w*m.d,0)/1e6,bad=[];for(let n=1;n<=5;n++){const k=n-1,want=(90-6*k)*(60-6*k)-(90-6*n)*(60-6*n);if(!pct(g('L'+n),want,15))bad.push(`L${n} ${g('L'+n).toFixed(0)} not ${want}`)}if(!pct(g('L6'),1800-640,15))bad.push(`L6 ${g('L6').toFixed(0)} not 1160`);
   ok(!bad.length,'each podium floor\'s exposed ring is a green terrace, and so is the podium roof round the tower (15%)',bad.length?bad:undefined)}
  ok(['L1','L2','L3','L4','L5','L6'].every(n=>Q.mesh.some(m=>m.k==='edge'&&floorOf(Q,m)===n)),'every podium floor has a railing round its terrace');
  ok(!Q.keys.some(k=>k==='float'||k.startsWith('hang')),'a tower on a wider podium is not reported as floating',Q.issues);

  /* overhangs */
  const hang=async(extra,h)=>(await fresh(b)).evaluate(([extra,h])=>{const o=window.__osp;o.aiRun([{do:'clear_floor'},{do:'add_floor',total:6},{do:'building',columns_under_overhangs:false},{do:'room',name:'Base',x:0,y:0,w:30000,h:20000,floors:'L1-L3'},{do:'room',name:'Top',x:0,y:0,w:30000,h,floors:'L4-L6'},...extra]);const r=o.aiIssues();return {keys:r.keys,txt:r.filter(t=>/floats/.test(t))}},[extra,h]);
  const H=await hang([],30000);
  ok(H.keys.some(k=>k.startsWith('hang'))&&H.txt.some(t=>/^L4: reaches up to about 9\.\d m past the edge of L3/.test(t)),'a floor reaching 10 m past the one below is reported as floating',H.txt);
  const H2=await hang([{do:'building',columns_under_overhangs:true}],30000);
  ok(!H2.keys.some(k=>k.startsWith('hang')),'the same overhang held up by columns under overhangs is not',H2.txt);
  const H3=await hang([],21500);
  ok(!H3.keys.some(k=>k.startsWith('hang')),'a 1.5 m balcony-deep reach is not reported',H3.txt);

  /* step defaults give way; a step the runner cannot use says so */
  const D=await (await fresh(b)).evaluate(()=>{const o=window.__osp;o.aiRun([{do:'clear_floor'},{do:'add_floor',total:4},{do:'building',terrace:'parapet',terrace_top:'green'},{do:'room',name:'Slab',x:0,y:0,w:30000,h:20000,floors:'L1-L4',step:{side:'east',by:2000}}]);
    const lv=o.S().bld.levels.map(l=>[l.terrace||'',l.terraceTop||'']),A=o.bldSchedule().rows.map(x=>Math.round(x.mid));
    const e1=o.aiRun([{do:'room',name:'X',x:0,y:0,w:9000,h:9000,floors:'L1-L4',step:{side:'up',by:1000}}]).err,e2=o.aiRun([{do:'room',name:'Y',x:40000,y:0,w:4000,h:9000,floors:'L1-L4',step:{side:'west',by:1500}}]).err;o.S().bld.terrace='none';o.S().bld.terraceTop='none';return {lv,A,e1,e2}});
  ok(D.lv.every(l=>l[0]===''&&l[1]===''),'a building that already has its terrace edge and finish keeps them: the step sets none of its own',D.lv);
  ok(D.A.slice().reverse().join()==='600,560,520,480','step on the east side: 30, 28, 26, 24 m wide',D.A);
  ok(D.e1.some(e=>/step needs/.test(e)),'a step with no usable side is drawn without steps and says so',D.e1);
  ok(D.e2.some(e=>/nothing left above L3/.test(e)),'a step that would leave nothing stops and says so',D.e2);

  /* phone */
  checkSlab(await build(b,GM,true),'phone: ');
  const errs=PAGES.flatMap(p=>p.errs).filter(e=>!/favicon|net::/i.test(e));ok(!errs.length,'no page errors',errs.slice(0,3));
}catch(e){ok(false,'check ran to the end',String(e&&e.stack||e))}
await b.close();
console.log(fails?`${fails} failed`:'all passed');process.exit(fails?1:0);
