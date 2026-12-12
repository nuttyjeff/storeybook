/* The floor outline (floorPlate in src/app/440-models-3d.js): every area the app reports and the 3D slab, facade skins and roofs come from it.
   Builds known plans in the dev build and checks the outline's area against a hand calculation, that each outline is closed with no repeated
   point and runs the way the callers expect (positive polyArea, y down), and how long it takes.
   Run after a dev build (SB_OUT=$PWD/out node build.js):  node test/tools/check-floor-outline.mjs   One line per assertion; exit 0 on pass, 1 on fail.

   Rooms are drawn on the wall centre line; a room's walls are P.wall thick, half each side of its edge, and square at the corners.
   Hand calculations (outside face of the walls, m²):
     rectangle 20 x 10, walls 200              20.2 x 10.2                                  = 206.04
     L: 20 x 10 with a 10 x 10 leg, walls 200  20.2 x 10.2 + 10.2 x 10.0                    = 308.04
     two rooms 12 x 10 and 8 x 10 sharing a wall                                            = 206.04
     20 x 10 with a 5 x 4 room inside it                                                    = 206.04
     four rooms round an open 10 x 10 court, 20 x 20 overall: the court is enclosed and counts, as it always has: 20.2 x 20.2 = 408.04
     two 10 x 10 rooms touching only at a corner: 2 x 10.2 x 10.2 - 0.2 x 0.2 (the corner where their walls overlap)     = 208.04
     corridor 30 x 1.2, walls 200              30.2 x 1.4                                   = 42.28
     rectangle 20 x 10, walls 150              20.15 x 10.15                                = 204.5225
     L 12345 x 6789 with a 4321 x 5555 leg, walls 175: 12.52 x 6.964 + 4.496 x 5.555        = 112.164605
     four free walls 200 thick round 20 x 10 with an 800 mm gap (sealed)                    = 206.04
     the same with a 900 door in the gap                                                    = 206.04
     a 600 square column on the corner of a 20 x 10 room, walls 200: it stands 200 out on two sides: 206.04 + 2 x 0.2 x 0.4 + 0.2 x 0.2 = 206.24
     20 x 10 with windows of a deleted room left standing on their own (they make no floor)  = 206.04
   Curved walls use the grid method (lengths good to about 100 mm): a 20 x 10 room with a free wall bowed 2 m out along its far side is
   checked to 1% of 206.04 plus the circular segment outside the room's wall (outer face radius 26 100 mm, 24 100 mm from the chord line). */
import {browser,openApp} from '../release/lib.mjs';
let fails=0;const ok=(cond,what,got)=>{console.log(`${cond?'PASS':'FAIL'}  ${what}${got!==undefined?`  (got ${typeof got==='string'?got:JSON.stringify(got)})`:''}`);if(!cond)fails++};
const R=(x,y,w,h,name)=>({do:'room',name:name||'R',x,y,w,h});
const seg=(()=>{const r=26100,d=24100;return(r*r*Math.acos(d/r)-d*Math.sqrt(r*r-d*d))/1e6})();
const SHAPES=[
  ['rectangle 20 x 10, walls 200',200,[R(0,0,20000,10000)],206.04],
  ['L 20 x 10 with a 10 x 10 leg',200,[R(0,0,20000,10000),R(0,10000,10000,10000)],308.04],
  ['two rooms sharing a wall',200,[R(0,0,12000,10000),R(12000,0,8000,10000)],206.04],
  ['a room inside a room',200,[R(0,0,20000,10000),R(2000,2000,5000,4000,'Void')],206.04],
  ['four rooms round an open court',200,[R(0,0,20000,5000),R(0,15000,20000,5000),R(0,5000,5000,10000),R(15000,5000,5000,10000)],408.04],
  ['two rooms touching only at a corner',200,[R(0,0,10000,10000),R(10000,10000,10000,10000)],208.04],
  ['thin corridor 30 x 1.2',200,[R(0,0,30000,1200)],42.28],
  ['rectangle, walls 150',150,[R(0,0,20000,10000)],204.5225],
  ['L of odd sizes, walls 175',175,[R(0,0,12345,6789),R(0,6789,4321,5555)],112.164605],
  ['free walls with an 800 gap',200,[{do:'wall',pts:[[0,0],[20000,0],[20000,10000],[11000,10000]],thickness:200},{do:'wall',pts:[[10000,10000],[0,10000],[0,0]],thickness:200}],206.04],
  ['free walls with a door in the gap',200,[{do:'wall',pts:[[0,0],[20000,0],[20000,10000],[11000,10000]],thickness:200},{do:'wall',pts:[[10000,10000],[0,10000],[0,0]],thickness:200},{do:'door',x:10500,y:10000}],206.04],
  ['square column 600 on a corner',200,[R(0,0,20000,10000),{do:'column',x:0,y:0,size:600}],206.24],
  ['windows of a deleted room left standing',200,[R(0,0,20000,10000),R(0,10000,10000,10000,'Wing'),{do:'windows'},{do:'delete_room',room:'Wing'}],206.04],
];
const b=await browser();
try{
  const pg=await openApp(b,{sample:false});
  const r=await pg.evaluate(([SH,curveHand])=>{const o=window.__osp,res=[];
    const look=fp=>{const bad=[];fp.forEach((p,k)=>{if(p.length<3)bad.push(k+': fewer than 3 points');const seen=new Set();p.forEach((q,i)=>{const key=q[0]+','+q[1];if(seen.has(key))bad.push(k+': repeated point '+key);seen.add(key);const n=p[(i+1)%p.length];if(n[0]===q[0]&&n[1]===q[1])bad.push(k+': zero-length edge')});if(!(o.polyArea(p)>0))bad.push(k+': runs the wrong way')});return bad};
    const area=fp=>fp.reduce((a,p)=>a+Math.abs(o.polyArea(p)),0)/1e6;
    for(const[name,wall,cmds,hand]of SH){o.P().wall=wall;const x=o.aiRun([{do:'clear_floor'},...cmds]);o.plateClear();const fp=o.floorPlate();res.push({name,hand,err:x.err,a:area(fp),n:fp.length,how:o.plateHow(),bad:look(fp)})}
    /* curved: a free wall bowed 2 m out beyond the room's far side */
    o.P().wall=200;o.aiRun([{do:'clear_floor'},{do:'room',name:'R',x:0,y:0,w:20000,h:10000},{do:'wall',pts:[[0,10000],[20000,10000]],thickness:200}]);
    const w=o.S().objs.find(q=>q.t==='wall');let best=null;for(const h of[2000,-2000]){w.bulge=[h];o.plateClear();const fp=o.floorPlate(),a=area(fp);if(!best||a>best.a)best={a,how:o.plateHow(),bad:look(fp),n:fp.length}}
    res.push(Object.assign({name:'curved wall (grid method)',hand:curveHand,curve:true},best));
    /* timing: the sample plan and 200 rooms (a 20 x 10 grid of 6 x 5 m rooms), each worked out afresh seven times; the median */
    const time=()=>{const t=[];for(let k=0;k<7;k++){o.plateClear();const t0=performance.now();o.floorPlate();t.push(performance.now()-t0)}t.sort((a,b)=>a-b);return t[3]};
    const big=[];for(let i=0;i<20;i++)for(let j=0;j<10;j++)big.push({do:'room',name:'R'+i+'_'+j,x:i*6000,y:j*5000,w:6000,h:5000});
    o.aiRun([{do:'clear_floor'},...big]);const tBig=time(),aBig=area(o.floorPlate()),howBig=o.plateHow();
    /* the cache: 70 different floors, then the first again: it is recomputed (64 kept, least recently used goes) but the last 64 are all still there */
    const keys=[];for(let k=0;k<70;k++){o.aiRun([{do:'clear_floor'},{do:'room',name:'R',x:0,y:0,w:10000+k*100,h:8000}]);o.floorPlate();keys.push(o.plateCacheSize())}
    return {res,tBig,aBig,howBig,cache:Math.max(...keys),cacheEnd:keys[keys.length-1]}},[SHAPES,206.04+seg]);
  for(const s of r.res){
    if(s.curve)ok(s.how==='grid'&&Math.abs(s.a-s.hand)<=s.hand*0.01,`${s.name}: ${s.hand.toFixed(2)} m² within 1%`,{area:+s.a.toFixed(3),how:s.how});
    else{ok(!s.err.length,`${s.name}: builds without errors`,s.err);ok(Math.abs(s.a-s.hand)<=0.01&&s.how==='exact',`${s.name}: ${s.hand} m² to 0.01 (worked out exactly)`,{area:+s.a.toFixed(4),how:s.how,pieces:s.n})}
    ok(!s.bad.length&&s.n>=1,`${s.name}: each outline closed, no repeated point, positive winding`,s.bad.slice(0,3))}
  ok(Math.abs(r.aBig-120.2*50.2)<=0.01&&r.howBig==='exact','200 rooms: 120.2 x 50.2 = 6034.04 m²',+r.aBig.toFixed(3));
  ok(r.tBig<40,'200 rooms: the outline is worked out in under 40 ms (the old grid method took about 120 ms)',+r.tBig.toFixed(1)+' ms');
  ok(r.cache<=64&&r.cacheEnd===64,'the outline cache keeps at most 64 floors and drops the oldest, not the lot',{max:r.cache,end:r.cacheEnd});
  /* the sample plan: rooms on 150 mm walls, 30 x 18 m to the wall centres */
  const ps=await openApp(b,{sample:true});
  const s=await ps.evaluate(()=>{const o=window.__osp;o.plateClear();const t=[];let fp;for(let k=0;k<7;k++){o.plateClear();const t0=performance.now();fp=o.floorPlate();t.push(performance.now()-t0)}t.sort((a,b)=>a-b);
    return {a:fp.reduce((a,p)=>a+Math.abs(o.polyArea(p)),0)/1e6,how:o.plateHow(),t:t[3],wall:o.P().wall}});
  ok(s.wall===150&&Math.abs(s.a-30.15*18.15)<=0.01&&s.how==='exact','sample plan: 30.15 x 18.15 = 547.2225 m²',+s.a.toFixed(4));
  ok(s.t<20,'sample plan: worked out in under 20 ms (the old grid method took about 20 ms)',+s.t.toFixed(1)+' ms');
  const errs=[...pg.errs,...ps.errs].filter(e=>!/favicon|net::/i.test(e));ok(!errs.length,'no page errors',errs.slice(0,3));
}catch(e){ok(false,'check ran to the end',String(e&&e.stack||e))}
await b.close();
console.log(fails?`${fails} failed`:'all passed');process.exit(fails?1:0);
