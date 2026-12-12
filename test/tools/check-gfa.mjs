/* Floor area for cost: construction floor area (CFA, outside face of walls) and URA GFA (middle of wall, less exclusions).
   Builds a known plan in the dev build, reads the two figures the app reports and checks them against the hand calculation below.
   Run after a dev build (SB_OUT=$PWD/out node build.js):  node test/tools/check-gfa.mjs   One line per assertion; exit 0 on pass, 1 on fail.

   The plan: walls 200 mm thick. Rooms are drawn on the wall centre line, so a 20 m x 10 m room has walls whose middle is on its outline.
   Four storeys, each 20 m x 10 m to the middle of the wall:
     L1  "Hall" (typical floor)
     L2  "Hall" with a 5 m x 4 m room named "Void" inside it
     L3  one room "M&E plant", 20 m x 10 m, ceiling 1200 + ceiling void 500 = 1.7 m to the underside of the slab above
     B1  "Car park" 12 m x 10 m, "M&E room" 4 m x 10 m, "Store" 4 m x 10 m (a basement car park floor)

   Hand calculation, per floor:
     CFA, to the outside face: (20 + 0.2) x (10 + 0.2) = 20.2 x 10.2 = 206.04 m²
     to the middle of the wall: 20 x 10 = 200.00 m²   (CFA less the half-wall band: 206.04 - 60.8 x 0.1 + 0.2² = 200.00)
     CFA - middle of wall = 6.04 m²
   URA GFA after exclusions (docs/rules/quantity-surveying.md):
     L1  200                                  nothing left out
     L2  200 - 5 x 4 = 180                    void left out (QS-01)
     L3  0                                    M&E floor with headroom of 1.8 m or less (QS-06)
     B1  200 - 12 x 10 - 4 x 10 = 40          vehicle parking (QS-05) and M&E rooms in a basement car park (QS-05, QS-06 caution); the store counts
   Building: CFA 4 x 206.04 = 824.16 m², GFA 40 + 200 + 180 + 0 = 420 m².
   Raise L3's headroom to 2.5 m and it counts: GFA 620 m².

   The app traces the floor outline on a 100 mm grid, so its plate can be a cell off at a corner: totals are checked to 1%.
   The exclusions are worked from the rooms themselves and are checked to 0.01 m². */
import {browser,openApp} from '../release/lib.mjs';
let fails=0;const ok=(cond,what,got)=>{console.log(`${cond?'PASS':'FAIL'}  ${what}${got!==undefined?`  (got ${typeof got==='string'?got:JSON.stringify(got)})`:''}`);if(!cond)fails++};
const near=(a,b,tol)=>Math.abs(a-b)<=tol,pct=(a,b,p)=>Math.abs(a-b)<=Math.abs(b)*p/100;
const b=await browser();
try{
  const pg=await openApp(b,{sample:false});
  const r=await pg.evaluate(()=>{const o=window.__osp;o.P().wall=200;const err=[];const run=c=>{const x=o.aiRun(c);err.push(...x.err)};
    run([{do:'clear_floor'},{do:'room',name:'Hall',x:0,y:0,w:20000,h:10000},{do:'add_floor',total:3},{do:'add_floor',count:1,kind:'basement'}]);
    run([{do:'floor',floor:'L2',unique:true},{do:'go_floor',floor:'L2'},{do:'room',name:'Void',x:2000,y:2000,w:5000,h:4000}]);
    run([{do:'floor',floor:'L3',unique:true},{do:'go_floor',floor:'L3'},{do:'delete_room',room:'Hall'},{do:'room',name:'M&E plant',x:0,y:0,w:20000,h:10000}]);
    run([{do:'floor',floor:'B1',unique:true},{do:'go_floor',floor:'B1'},{do:'clear_floor'},{do:'room',name:'Car park',x:0,y:0,w:12000,h:10000},{do:'room',name:'M&E room',x:12000,y:0,w:4000,h:10000},{do:'room',name:'Store',x:16000,y:0,w:4000,h:10000},{do:'go_floor',floor:'L1'}]);
    const bl=o.S().bld,L3=bl.levels.filter(l=>l.kind!=='B')[2];L3.ceiling=1200;L3.void=500;
    const rows=()=>Object.fromEntries(o.bldSchedule().rows.map(x=>[x.name,{cfa:x.gross,mid:x.mid,gfa:x.gfa,excl:x.excl}]));
    const A=rows(),C=o.costCalc();L3.ceiling=2000;const C2=o.costCalc();L3.ceiling=1200;
    return {err,A,C:{basis:C.basis,unit:C.unit,cfa:C.cfa,ura:C.ura,measured:C.measured},ura2:C2.ura}});
  ok(!r.err.length,'the test plan builds without errors',r.err);
  const A=r.A,f2=v=>+v.toFixed(2);
  for(const n of ['L1','L2','L3','B1'])ok(pct(A[n].cfa,206.04,1),`${n} CFA (outside face) = 206.04 m² within 1%`,f2(A[n].cfa));
  ok(near(A.L1.cfa-A.L1.mid,6.04,0.05),'L1 CFA less GFA to the middle of the wall = 6.04 m² (half-wall band)',f2(A.L1.cfa-A.L1.mid));
  ok(pct(A.L1.gfa,200,1),'L1 GFA (URA, middle of wall) = 200 m² within 1%',f2(A.L1.gfa));
  ok(near(A.L2.mid-A.L2.gfa,20,0.01)&&pct(A.L2.gfa,180,1),'L2 GFA leaves out the 20 m² void: 180 m²',f2(A.L2.gfa));
  ok(A.L3.gfa===0&&A.L3.excl.mefloor>0,'L3, all M&E with 1.7 m headroom, is left out of GFA: 0 m²',f2(A.L3.gfa));
  ok(near(A.B1.excl.parking||0,120,0.01)&&near(A.B1.excl.mebcp||0,40,0.01)&&pct(A.B1.gfa,40,5),'B1 GFA leaves out 120 m² of parking and the 40 m² M&E room; the store counts: 40 m²',{gfa:f2(A.B1.gfa),excl:A.B1.excl});
  ok(pct(r.C.cfa,824.16,1),'building CFA = 824.16 m² within 1%',f2(r.C.cfa));
  ok(pct(r.C.ura,420,1),'building GFA (URA) = 420 m² within 1%',f2(r.C.ura));
  ok(pct(r.ura2,620,1),'with 2.5 m headroom the M&E floor counts: GFA 620 m² within 1%',f2(r.ura2));
  ok(r.C.basis==='ext'&&r.C.unit==='CFA'&&r.C.measured===r.C.cfa,'a new plan costs on CFA by default',r.C);

  /* a plan saved before this change: cost {basis:'ext'} was shown as "External" GFA. It must open with the same number, called CFA */
  const s=await pg.evaluate(async()=>{const o=window.__osp,q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t));
    const before=o.bldSchedule().tot.gross;const p=JSON.parse(o.planJSON());p.cost={type:'nb',rate:{aa:null,nb:4000},basis:'ext',gfa:null};p.name='Old plan';
    o.openPlanText(JSON.stringify(p),'Old plan.json');await w(400);q('[data-tab=sch]').click();await w(200);
    const C=o.costCalc(),lbl=[...document.querySelectorAll('#cost-box label')].map(l=>l.firstChild.textContent.trim()),on=(q('#cost-box [data-gfa-b].on')||{}).textContent,note=q('#cost-note').textContent;
    q('#cost-box [data-gfa-b=mid]').click();await w(150);const G=o.costCalc(),lbl2=q('#cost-box label').firstChild.textContent.trim();
    const card=(()=>{q('#tab-bld')&&q('#tab-bld').click();return[...document.querySelectorAll('.lvl-h .muted')].map(e=>e.textContent)})();
    return {before,C:{basis:C.basis,measured:C.measured,total:C.total},lbl,on,note,G:{basis:G.basis,measured:G.measured,ura:G.ura,total:G.total},lbl2,card,
      map:['ext','External','external',undefined,'',null,'int','internal','gfa','mid','ura'].map(v=>o.areaBasis(v))}});
  ok(s.C.basis==='ext'&&Math.abs(s.C.measured-s.before)<0.006&&Math.abs(s.C.total-4000*s.before)<25,'an old plan with basis "ext" opens with the same area and total',s.C);
  ok(s.on==='CFA'&&s.lbl[0]==='Rate, S$ per m² CFA'&&s.lbl[1]==='CFA, m²','an old plan\'s basis shows as CFA, rate "S$ per m² CFA"',{on:s.on,lbl:s.lbl});
  ok(/Construction floor area \(outside face of walls\) [\d,]+ m² · GFA \(URA, middle of wall\) [\d,]+ m²/.test(s.note),'the cost note gives both figures under their full names',s.note);
  ok(s.G.basis==='mid'&&Math.abs(s.G.measured-s.G.ura)<0.006&&s.lbl2==='Rate, S$ per m² GFA'&&Math.abs(s.G.total-4000*s.G.ura)<25,'choosing GFA applies the rate to URA GFA and the label follows',{...s.G,lbl:s.lbl2});
  ok(s.map.join()==='ext,ext,ext,ext,ext,ext,int,int,mid,mid,mid','stored basis names map: old "ext"/"external"/none to CFA, "int" to internal, "gfa"/"mid"/"ura" to GFA',s.map);
  ok(s.card.length===4&&s.card.every(t=>/CFA [\d,]+ m² · GFA [\d,]+ m²/.test(t)),'each floor card in the Floors panel shows CFA and GFA',s.card[0]);

  /* float noise: the area the cost is on is a whole 0.01 m², and the total a whole cent, on every basis */
  {const n=await pg.evaluate(()=>{const o=window.__osp,whole=v=>Math.abs(v*100-Math.round(v*100))<1e-6;const p=JSON.parse(o.planJSON());const out=[];for(const basis of['ext','mid','int']){p.cost=Object.assign({},p.cost,{type:'nb',basis,gfa:null,rate:Object.assign({},(p.cost||{}).rate,{nb:3333.33})});o.S().cost=p.cost;const c=o.costNow();out.push({basis:c.basis,gfa:c.gfa,total:c.total,ok:whole(c.gfa)&&whole(c.total)&&Math.abs(c.total-Math.round(3333.33*c.gfa*100)/100)<1e-6})}return out});
   ok(n.length===3&&n.every(x=>x.ok),'float noise: area to 0.01 m² and total to cents on CFA, GFA and internal',n)}
  /* phone: the cost box, the building table and the floor cards fit the narrow layout */
  const ph=await openApp(b,{phone:true,sample:false});
  const f=await ph.evaluate(async()=>{const o=window.__osp,q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t));o.P().wall=200;
    o.aiRun([{do:'clear_floor'},{do:'room',name:'Car park',x:0,y:0,w:120000,h:100000},{do:'room',name:'Void',x:2000,y:2000,w:5000,h:4000},{do:'add_floor',total:12},{do:'add_floor',count:2,kind:'basement'},{do:'cost',type:'new',rate:4500,area:'gfa'}]);
    const over=sel=>{const p=q(sel);if(!p)return 'missing '+sel;const pr=p.getBoundingClientRect(),vw=document.documentElement.clientWidth;const bad=[...p.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&(r.right>Math.min(pr.right,vw)+1||r.left<Math.max(pr.left,0)-1)}).map(e=>e.tagName+'.'+e.className+':'+(e.textContent||'').slice(0,30));
      return {sw:p.scrollWidth,cw:p.clientWidth,bad:bad.slice(0,4)}};
    q('[data-m=insp]').click();await w(400);q('[data-tab=sch]').click();await w(300);const sch=over('#p-sch');const lbl=q('#cost-box label').firstChild.textContent.trim();
    q('#tab-bld').click();await w(300);const bld=over('#p-bld');return {sch,bld,lbl,vw:document.documentElement.clientWidth,hs:document.documentElement.scrollWidth}});
  const fits=x=>x&&typeof x==='object'&&x.cw>200&&x.sw<=x.cw+1&&!x.bad.length;
  ok(fits(f.sch)&&f.hs<=f.vw,'phone: the Schedule tab (cost box, CFA and GFA columns) fits the screen',f.sch);
  ok(fits(f.bld),'phone: the Floors panel cards with CFA and GFA fit the screen',f.bld);
  ok(f.lbl==='Rate, S$ per m² GFA','phone: the AI cost command with area "gfa" sets the GFA basis',f.lbl);
  const errs=[...pg.errs,...ph.errs].filter(e=>!/favicon|net::/i.test(e));ok(!errs.length,'no page errors',errs.slice(0,3));
}catch(e){ok(false,'check ran to the end',String(e&&e.stack||e))}
await b.close();
console.log(fails?`${fails} failed`:'all passed');process.exit(fails?1:0);
