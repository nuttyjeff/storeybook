/* ================= the site plan of homes (29 Dec 2026) =================
   A block of homes often stands on a lift lobby and two stairs, so a site plan with the ground floor only showed small boxes far from each other and the word Building on the grass between them, a
   pool without water, and no name on what stands outside. For homes the site plan (482-siteplan-d-height.js, siteSheetParts) also has: the outline of all floors with the ground floor darker on it,
   the storeys of each block, the ramp to the basement, water, the trees of the garden, and a name on each facility. Other buildings are drawn as they were */
/* the floors above, when they reach over the ground floor: {P: each outline once, at: [{c, w, h, n}] the middle, the room for a name and the storeys of each block}, else null */
function siteHomesUp(m,f){const L=m.fl.filter(q=>q.l.kind!=='B'&&q.plates.length),area=q=>q.plates.reduce((a,p)=>a+Math.abs(polyArea(cvLoops(p)[0])),0),big=L.reduce((a,q)=>area(q)>area(a)*1.001?q:a,L[0]);if(!big||area(big)<area(f)*1.02)return null;
  const seen=new Set(),P=[];L.forEach(q=>q.plates.forEach(p=>{const k=JSON.stringify(p);if(!seen.has(k)){seen.add(k);P.push(p)}}));
  const mid=p=>{/* the middle of its widest triangle: inside, also in an L */const T=deckTris(p).sort((a,b)=>Math.abs(polyArea(b))-Math.abs(polyArea(a)))[0]||p,n=T.length;return[T.reduce((a,q)=>a+q[0],0)/n,T.reduce((a,q)=>a+q[1],0)/n]};
  const at=big.plates.map(p=>{const o=cvLoops(p)[0],b=bboxPts(o),c0=[(b.x0+b.x1)/2,(b.y0+b.y1)/2],i=mid(o),c=pointInPoly(c0[0],c0[1],o)?c0:i;return{c,w:(b.x1-b.x0)*0.7,h:(b.y1-b.y0)*0.5,n:L.filter(q=>q.plates.some(z=>{const l=cvLoops(z)[0];return pointInPoly(i[0],i[1],l)||strHit(l,o,1)})).length}});return{P,at}}
/* lines first and the grey over them, so that floors that differ make one outline */
function siteHomesBlocks(V2,U){U.P.forEach(p=>shOutline(V2,p,{s:SH_INK,w:1}));U.P.forEach(p=>shOutline(V2,p,{f:'#d3d9de'}))}
function siteHomesWater(V2,O){O.filter(o=>o.t==='item'&&o.shape==='xpool').forEach(o=>shPoly(V2,toW(o,poolRing(o)),{f:'#cfe6f2'}))}
/* the trees that a garden lays by itself (498-outside-j-garden.js): they are not things on the plan */
function siteHomesTrees(V2,O){O.filter(isGarden).forEach(o=>{let L=null;try{L=gardenLay(o)}catch(e){}(L&&L.trees||[]).forEach(t=>shPoly(V2,Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return[t.x+Math.cos(a)*t.r,t.y+Math.sin(a)*t.r]}),{s:'#7d9a5c',w:0.13}))})}
/* the way down to a basement: it stands on the floor below, so nothing of it was on the site plan and the road ended in the grass. {q: its pieces, x, y, w, d, name} */
function siteHomesRamps(){const b=S.bld,g=groundI(b);if(g<1)return[];const l=b.levels[g-1],st=levelStack(b)[g-1],L=l===bldLevel(S)&&!roofMode?S.objs:floorObjsOf(S,l.id)||[];return L.filter(o=>o.shape==='xramp').map(o=>{const q=rampOpening(o,st).map(p=>toW(o,p));if(!q.length)return null;const m=q[q.length>>1],B=bboxPts(q.flat());return{q,x:(m[0][0]+m[2][0])/2,y:(m[0][1]+m[2][1])/2,w:B.x1-B.x0,d:B.y1-B.y0,r:0,name:`Ramp down to ${levelNames(b)[l.id]}`}}).filter(Boolean)}
function siteHomesRampsDraw(V2){siteHomesRamps().forEach(R=>{R.q.forEach(p=>shPoly(V2,p,{s:'#5b6168',w:0.5}));R.q.forEach(p=>shPoly(V2,p,{f:'#c2c7cb'}))})}
/* what gets its name: each facility once, by its water or its hut and not by the paving under it */
function siteHomesNames(O){const L=O.filter(o=>o.t==='item'&&!siteIs(o)&&!o.spid&&(o.label||o.name)&&(cfIs(o)||/^x(pool|pond|guard|play|pave)$/.test(o.shape||'')));return L.filter(o=>o.shape!=='xpave'||!L.some(q=>q.shape!=='xpave'&&(o.gid&&q.gid===o.gid||pointInPoly(q.x,q.y,toW(o,rectP(-o.w/2,-o.d/2,o.w/2,o.d/2)))))).filter((o,i,a)=>!o.gid||a.findIndex(q=>q.gid===o.gid&&(q.label||q.name)===(o.label||o.name))===i).concat(siteHomesRamps())}
