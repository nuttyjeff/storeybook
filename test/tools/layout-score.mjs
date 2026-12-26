/* Score a floor layout the AI built, from the saved plan alone: measured only, no photo judge (owner's rule: AI output is scored, not eyeballed).
     node test/tools/layout-score.mjs <run dir> <spec.json>      <run dir> holds plan.json as test/tools/ref-ai.mjs leaves it
     node test/tools/layout-score.mjs --self-test                a good and a bad layout made through the AI's commands in the dev build: no AI
   Specs: test/tools/layouts/<name>.json, "request" (as a user types it) and "expect", every number taken from the request itself (no code rule):
     rooms         [{"label","match":"<regex on the room name>","count":n,"area_m2":a,"tol":0.2}]  each room counts for the first item its name matches
     cores         {"lift":n,"stair":n}   on the floor with the most: a Library lift or stair (Core), or a room named lift or stair (not a lift lobby)
     adjacent      [["<label>","<label>"]] a room of each shares a wall: edges parallel, at most 400 mm apart, side by side for 900 mm or more
     floor_m       [w,d]   every floor's rooms fit in a w x d outline (either way round), with 2% and 300 mm of walls to spare
     corridor_min_m  w     only where the request states it: every room named corridor or passage is at least w wide (its width as a rectangle of its area and perimeter)
     storeys       [lo,hi] floors with rooms above ground       gfa_m2 [lo,hi]  the rooms' area on every floor, in m²
   Room areas are the app's own (polyArea on the room outline, as drawn on the wall centre line). Each check is 0 to 1; a check the spec does not ask
   for is left out and the rest are scaled to 100. No rooms at all scores 0. Writes <run dir>/score.json in the shape ref-score.mjs writes. */
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import {devPage,loadPlan,layoutFacts,makePlan} from './plan-facts.mjs';
const here=path.dirname(fileURLToPath(import.meta.url));
export const LAYOUT_WEIGHTS={room_counts:20,room_areas:20,cores:15,adjacent:15,no_overlaps:10,inside_floor:10,corridor:10,storeys:10,gfa:10};
const near=(v,[lo,hi])=>!isFinite(v)?0:v>=lo&&v<=hi?1:v<lo?Math.max(0,(v-lo/2)/(lo/2)):Math.max(0,(2*hi-v)/hi);
const bbox=P=>{const xs=P.map(q=>q[0]),ys=P.map(q=>q[1]);return{x0:Math.min(...xs),y0:Math.min(...ys),x1:Math.max(...xs),y1:Math.max(...ys)}};
const perim=P=>P.reduce((a,q,i)=>{const r=P[(i+1)%P.length];return a+Math.hypot(r[0]-q[0],r[1]-q[1])},0);
/* the width of a room taken as the rectangle with its area and perimeter (exact for a rectangle) */
const rectWidth=(A,Pm)=>{const s=Pm/2,d=s*s-4*A;return d>=0?(s-Math.sqrt(d))/2:Math.sqrt(A)};
/* two rooms share a wall: a pair of edges near parallel, at most GAP apart, side by side for at least RUN */
const GAP=400,RUN=900;
function shareWall(A,B){const E=P=>P.map((q,i)=>[q,P[(i+1)%P.length]]);for(const[a,b]of E(A))for(const[c,d]of E(B)){const ux=b[0]-a[0],uy=b[1]-a[1],L=Math.hypot(ux,uy);if(L<RUN)continue;const ex=ux/L,ey=uy/L,vx=d[0]-c[0],vy=d[1]-c[1],M=Math.hypot(vx,vy);if(M<RUN)continue;
    if(Math.abs(ex*vy/M-ey*vx/M)>0.09)continue;/* parallel within about 5 degrees */const off=Math.abs((c[0]-a[0])*ey-(c[1]-a[1])*ex);if(off>GAP)continue;
    const t1=(c[0]-a[0])*ex+(c[1]-a[1])*ey,t2=(d[0]-a[0])*ex+(d[1]-a[1])*ey,ov=Math.min(L,Math.max(t1,t2))-Math.max(0,Math.min(t1,t2));if(ov>=RUN)return true}return false}
/* rooms lying on each other, the same rule as ref-score.mjs: their boxes share more than a strip */
function overlaps(rs){let n=0;for(let i=0;i<rs.length;i++)for(let j=i+1;j<rs.length;j++){const A=bbox(rs[i].pts),B=bbox(rs[j].pts),w=Math.min(A.x1,B.x1)-Math.max(A.x0,B.x0),h=Math.min(A.y1,B.y1)-Math.max(A.y0,B.y0);
  if(w>300&&h>300&&w*h>0.05*Math.min((A.x1-A.x0)*(A.y1-A.y0),(B.x1-B.x0)*(B.y1-B.y0)))n++}return n}
const isCoreRoom=(nm,k)=>k==='lift'?/\blifts?\b/i.test(nm)&&!/lobby|landing/i.test(nm):/\bstair/i.test(nm)&&!/lobby|landing/i.test(nm);

export function scoreLayout(F,spec){const E=spec.expect||{},W=Object.assign({},LAYOUT_WEIGHTS,E.weights||{}),checks=[],add=(k,what,s,got,want)=>checks.push({key:k,what,score:Math.round(Math.max(0,Math.min(1,s))*100)/100,got,want,weight:W[k]});
  const floors=F.floors.map(f=>({kind:f.kind,rooms:f.objs.filter(q=>q.t==='room'&&Array.isArray(q.pts)&&q.pts.length>2).map(q=>({name:q.name||'',pts:q.pts,area:Math.abs(q.area||0)/1e6})),items:f.objs.filter(q=>q.t==='item')})),
    all=floors.flatMap(f=>f.rooms),items=E.rooms||[],facts={floors:floors.filter(f=>f.rooms.length).length,rooms:all.length};
  if(!all.length)return{facts,checks:[{key:'none',what:'any rooms drawn',score:0,got:0,want:'rooms',weight:100}],measured:0};
  /* each room to the first item its name matches */
  const got=items.map(()=>[]);all.forEach(r=>{const i=items.findIndex(it=>new RegExp(it.match,'i').test(r.name));if(i>=0)got[i].push(r)});
  facts.matched=Object.fromEntries(items.map((it,i)=>[it.label,got[i].length]));facts.unmatched=all.filter(r=>!items.some(it=>new RegExp(it.match,'i').test(r.name))).map(r=>r.name).slice(0,12);
  if(items.length){add('room_counts','room list and counts',items.reduce((a,it,i)=>a+Math.min(got[i].length,it.count)/Math.max(got[i].length,it.count),0)/items.length,items.map((it,i)=>`${it.label} ${got[i].length}`).join(', '),items.map(it=>`${it.label} ${it.count}`).join(', '));
    const sized=items.map((it,i)=>[it,got[i]]).filter(([it])=>it.area_m2);
    if(sized.length){const per=sized.map(([it,rs])=>{const tol=it.tol!=null?it.tol:0.2,ok=rs.map(r=>Math.abs(r.area-it.area_m2)<=tol*it.area_m2).sort((a,b)=>b-a).slice(0,it.count).filter(Boolean).length;return ok/it.count});
      facts.areas=Object.fromEntries(sized.map(([it,rs])=>[it.label,rs.map(r=>Math.round(r.area*10)/10)]));add('room_areas','room areas within the tolerance',per.reduce((a,b)=>a+b,0)/per.length,facts.areas,Object.fromEntries(sized.map(([it])=>[it.label,`${it.area_m2} ±${Math.round((it.tol!=null?it.tol:0.2)*100)}%`])))}}
  if(E.cores){const ks=Object.keys(E.cores),best=Object.fromEntries(ks.map(k=>[k,Math.max(0,...floors.map(f=>f.items.filter(q=>q.shape===k).length+f.rooms.filter(r=>isCoreRoom(r.name,k)).length))]));facts.cores=best;
    add('cores','cores present (lift and stair)',ks.reduce((a,k)=>a+Math.min(1,best[k]/E.cores[k]),0)/ks.length,best,E.cores)}
  if(E.adjacent&&E.adjacent.length){const of=l=>{const i=items.findIndex(it=>it.label===l);return i>=0?got[i]:[]},res=E.adjacent.map(([a,b])=>floors.some(f=>of(a).filter(r=>f.rooms.includes(r)).some(r=>of(b).filter(q=>f.rooms.includes(q)&&q!==r).some(q=>shareWall(r.pts,q.pts)))));
    facts.adjacent=E.adjacent.map((p,i)=>`${p.join(' next to ')}: ${res[i]?'yes':'no'}`);add('adjacent','rooms next to each other as asked',res.filter(Boolean).length/res.length,res.filter(Boolean).length,res.length)}
  {const ov=floors.reduce((a,f)=>a+overlaps(f.rooms),0);facts.overlapping_rooms=ov;add('no_overlaps','no overlapping rooms',1-0.25*ov,ov,0)}
  if(E.floor_m){const[w,d]=E.floor_m.map(v=>v*1000),fits=floors.filter(f=>f.rooms.length).map(f=>{const b=bbox(f.rooms.flatMap(r=>r.pts)),bw=b.x1-b.x0,bh=b.y1-b.y0,ok=(x,y)=>bw<=x*1.02+300&&bh<=y*1.02+300;
      return{size:`${(bw/1000).toFixed(1)} x ${(bh/1000).toFixed(1)}`,s:ok(w,d)||ok(d,w)?1:Math.min(1,(w*d)/(bw*bh))}});
    facts.floor_extents_m=fits.map(f=>f.size);add('inside_floor','every room inside the stated floor outline',fits.reduce((a,f)=>a+f.s,0)/fits.length,facts.floor_extents_m,E.floor_m.join(' x ')+' m')}
  if(E.corridor_min_m){const cs=all.filter(r=>/corridor|passage/i.test(r.name)),ws=cs.map(r=>rectWidth(r.area*1e6,perim(r.pts))/1000);facts.corridor_widths_m=ws.map(v=>Math.round(v*100)/100);
    add('corridor','corridors at least the stated width',cs.length?ws.filter(v=>v>=E.corridor_min_m-0.05).length/cs.length:0,cs.length?facts.corridor_widths_m:'no corridor',`${E.corridor_min_m} m`)}
  if(E.storeys){const n=floors.filter(f=>f.kind!=='B'&&f.rooms.length).length;facts.storeys=n;add('storeys','storeys with rooms above ground',near(n,E.storeys),n,E.storeys)}
  if(E.gfa_m2){const a=all.reduce((s,r)=>s+r.area,0);facts.room_area_m2=Math.round(a);add('gfa','total room area (m²)',near(a,E.gfa_m2),Math.round(a),E.gfa_m2)}
  const tw=checks.reduce((a,c)=>a+c.weight,0);return{facts,checks,measured:Math.round(100*checks.reduce((a,c)=>a+c.score*c.weight,0)/tw)}}

export async function scoreRun(pg,run,specFile){const spec=JSON.parse(fs.readFileSync(specFile,'utf8')),out={name:spec.name,kind:'layout',measured:null,judged:null,overall:null,grade:'',facts:{},checks:[],differences:[]};
  try{out.model=fs.readFileSync(path.join(run,'model.txt'),'utf8').trim()}catch(e){}try{out.usage=JSON.parse(fs.readFileSync(path.join(run,'usage.json'),'utf8'))}catch(e){}
  const pf=path.join(run,'plan.json');
  if(fs.existsSync(pf)){await loadPlan(pg,fs.readFileSync(pf,'utf8'));const r=scoreLayout(await layoutFacts(pg),spec);Object.assign(out,{facts:r.facts,checks:r.checks,measured:r.measured});
    out.differences=r.checks.filter(c=>c.score<1).sort((a,b)=>(1-b.score)*b.weight-(1-a.score)*a.weight).map(c=>`${c.what}: ${typeof c.got==='object'?JSON.stringify(c.got):c.got}`).slice(0,3)}
  else out.facts={error:'no plan.json in the run folder'};
  out.overall=out.measured;out.grade=out.overall==null?'no score':out.overall>=80?'meets':out.overall>=60?'close':'not close';fs.writeFileSync(path.join(run,'score.json'),JSON.stringify(out,null,1));return out}

/* the self-test, on layouts/office-floor.json: the request's layout drawn right scores high; a wrong one (rooms missing, too small, on each other,
   past the floor's edge, a narrow corridor, no lift) scores low. Both made through the AI's own commands in the dev build */
const R=(name,x,y,w,h)=>({do:'room',name,x,y,w,h});
export const GOOD=[[{do:'clear_floor'},R('Open office',0,0,16000,13000),R('Corridor',0,13000,30000,1800),R('Meeting room 1',16000,0,3500,4300),R('Meeting room 2',19500,0,3500,4300),R('Meeting room 3',23000,0,3500,4300),R('Meeting room 4',26500,0,3500,4300),
  R('Pantry',16000,4300,5000,4000),R('Store',21000,4300,4000,4000),R('Male toilet',0,14800,5000,3200),R('Female toilet',5000,14800,5000,3200),R('Lift',10000,14800,2500,3200),R('Stair',12500,14800,3000,3200)]];
export const BAD=[[{do:'clear_floor'},R('Office',0,0,20000,13000),R('Corridor',0,13000,36000,1000),R('Meeting room 1',15000,0,3000,3000),R('Meeting room 2',18000,0,3000,3000),R('Toilet',0,14000,3000,3000),R('Stair',3000,14000,3000,3000)]];
async function selfTest(){const {b,pg}=await devPage();let fails=0;const ok=(c,what,got)=>{console.log(`${c?'PASS':'FAIL'}  ${what}  (got ${JSON.stringify(got)})`);if(!c)fails++};
  const tmp=fs.mkdtempSync(path.join(process.env.TMPDIR||'/tmp','layout-self-'));
  try{const spec=path.join(here,'layouts','office-floor.json'),res={};
    for(const[k,steps]of Object.entries({good:GOOD,bad:BAD})){const dir=path.join(tmp,k);fs.mkdirSync(dir);fs.writeFileSync(path.join(dir,'plan.json'),await makePlan(pg,steps));res[k]=await scoreRun(pg,dir,spec);console.log(k+':',res[k].measured,JSON.stringify(res[k].facts))}
    ok(res.good.measured>=90,'the layout drawn as asked scores 90 or more',res.good.measured);ok(res.bad.measured<=50,'the wrong layout scores 50 or less',res.bad.measured);
    ok(res.bad.facts.overlapping_rooms>0&&res.good.facts.overlapping_rooms===0,'overlapping rooms are found in the wrong layout only',[res.good.facts.overlapping_rooms,res.bad.facts.overlapping_rooms]);
    ok(res.good.facts.corridor_widths_m[0]===1.8&&res.bad.facts.corridor_widths_m[0]===1,'corridor widths are measured',[res.good.facts.corridor_widths_m,res.bad.facts.corridor_widths_m]);
    ok(res.good.checks.find(c=>c.key==='adjacent').score===1,'the adjacencies asked for are found in the good layout',res.good.facts.adjacent);
    /* the drawing case: the drawing's own rooms (test/detect/gen.mjs, layout 'office', centre-line mm) score 100 */
    {const D=[['Office 1',0,0,4800,5000],['Office 2',4800,0,9600,5000],['Meeting',9600,0,14400,5000],['Office 3',14400,0,19200,5000],['Store',19200,0,24000,5000],['Corridor',0,5000,24000,7000],
      ['Open office',0,7000,6000,12000],['Open office 2',6000,7000,12000,12000],['Pantry',12000,7000,16000,12000],['WC M',16000,7000,20000,12000],['WC F',20000,7000,24000,12000]];
      const dir=path.join(tmp,'drawing');fs.mkdirSync(dir);fs.writeFileSync(path.join(dir,'plan.json'),await makePlan(pg,[[{do:'clear_floor'}].concat(D.map(([n,x0,y0,x1,y1])=>R(n,x0,y0,x1-x0,y1-y0)))]));
      const s=await scoreRun(pg,dir,path.join(here,'layouts','drawing-office.json'));ok(s.measured===100,"drawing-office.json: the drawing's own rooms score 100",s.measured)}
    /* every layout spec reads, and a plan with no rooms scores 0 */
    const dir=path.join(tmp,'none');fs.mkdirSync(dir);fs.writeFileSync(path.join(dir,'plan.json'),await makePlan(pg,[[{do:'clear_floor'}]]));
    for(const f of fs.readdirSync(path.join(here,'layouts')).filter(f=>f.endsWith('.json'))){const s=await scoreRun(pg,dir,path.join(here,'layouts',f));ok(s.measured===0,`${f}: reads, and an empty plan scores 0`,s.measured)}
  }finally{await b.close();fs.rmSync(tmp,{recursive:true,force:true})}
  console.log(fails?`${fails} failed`:'self-test passed');process.exit(fails?1:0)}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  if(process.argv[2]==='--self-test')await selfTest();
  else{const[,,run,specFile]=process.argv;if(!run||!specFile){console.error('usage: layout-score.mjs <run dir> <spec.json>   or   layout-score.mjs --self-test');process.exit(2)}
    const {b,pg}=await devPage();let o;try{o=await scoreRun(pg,run,specFile)}finally{await b.close()}
    console.log(`${o.name}: overall ${o.overall??'-'} (${o.grade})${o.differences.length?' · '+o.differences[0]:''}`)}}
