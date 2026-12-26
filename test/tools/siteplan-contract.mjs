/* the contract, tried in Node: node test/tools/siteplan-contract.mjs. Exits 1 when anything is wrong */
import fs from 'fs';import assert from 'assert';const src=fs.readFileSync(new URL('../../src/app/482-siteplan-a-contract.js',import.meta.url),'utf8');
const m=new Function(src+';return{siteplanClean,siteNeed,siteFloors,siteCap,siteAccLots,siteLotPlan,siteLotBest,SP_RULE,SP_START}')();
const s=(p,x)=>m.siteplanClean(Object.assign({v:1,plot:{from:'none'},parking:p},x)),e=1e-6;
/* every lot is there, inside, on an aisle, overlapping nothing, and no more land than was said */
let nt=0;const lay=(c,a,mo,deck,b)=>{const P=m.siteLotPlan(c,a,mo,b.rows,deck);nt++;assert.equal(P.lots.length,c+a+mo);assert(P.size[0]<=b.size[0]+e&&P.size[1]<=b.size[1]+e);
  P.lots.forEach(q=>{assert(q.x>=-e&&q.y>=-e&&q.x+q.w<=P.size[0]+e&&q.y+q.d<=P.size[1]+e);assert(P.aisles.some(z=>Math.abs((q.up?q.y+q.d:q.y)-(q.up?z.y:z.y+z.d))<e&&q.x>=z.x-e&&q.x+q.w<=z.x+z.w+e),'on an aisle')});
  const R=P.lots.concat(P.aisles.slice(b.rows).map(z=>({...z})));for(let i=0;i<P.lots.length;i++)for(let j=i+1;j<P.lots.length;j++){const p=R[i],q=R[j];assert(!(p.x<q.x+q.w-e&&q.x<p.x+p.w-e&&p.y<q.y+q.d-e&&q.y<p.y+p.d-e),'overlap')}
  P.lots.forEach(q=>P.aisles.forEach(z=>assert(!(z.x<q.x+q.w-e&&q.x<z.x+z.w-e&&z.y<q.y+q.d-e&&q.y<z.y+z.d-e),'lot in an aisle')))
  if(deck)assert(b.size[0]-2*m.SP_START.core-2*m.SP_RULE.aisle2>=30-e,'ramp and both turns')};
for(let n=1;n<=500;n+=n<60?1:7)for(const mo of[0,9]){const N=m.siteNeed(s({kind:'multi',lots:n,motorcycles:mo})).parking;lay(n,N.accessible,mo,false,N.open);const k=N.multi.decks;lay(Math.ceil(n/k),Math.ceil(N.accessible/k),Math.ceil(mo/k),true,N.multi)}
console.log('layouts tried',nt);
for(const n of[10,20,30,40,50,60,100,200,500]){const N=m.siteNeed(s({kind:'best',lots:n})).parking;console.log(n,'open',N.open.size.join(' x '),N.open.m2,'| multi',N.multi.decks,'decks',N.multi.size.join(' x '),N.multi.m2,'top',N.multi.top,N.saves)}
const f=(l,d,g)=>m.siteFloors({limit:l,datum:d||'ground',ground:g},3.95);assert.deepEqual([f(20),f(24),f(12),f(5),f(64,'sea',10),f(64,'sea'),m.siteFloors({none:true},3.95),m.siteFloors(null,3.95)],[4,5,2,1,13,null,null,null]);
assert.deepEqual([1,10,11,50,51,100,101,300,301].map(m.siteAccLots),[1,1,1,1,2,2,3,3,4]);assert.equal(m.siteplanClean({v:2}),null);assert.equal(m.siteplanClean('x'),null);
const ex=eval('('+fs.readFileSync(new URL('./refs/siteplan-example.txt',import.meta.url),'utf8')+')'),c=m.siteplanClean(ex);assert.deepEqual(c,ex,'the example is already clean');assert.deepEqual(m.siteplanClean(c),c);console.log('example',JSON.stringify(m.siteNeed(c)));
const g=s(null,{things:[{kind:'court'},{kind:'x'},{kind:'reserve',id:'court1',name:'Running <b>track',size:[90,40],src:'person'}],square:{}});assert.equal(new Set(g.things.map(t=>t.id)).size,2);assert(!/[<>]/.test(JSON.stringify(g)));console.log('ok');
