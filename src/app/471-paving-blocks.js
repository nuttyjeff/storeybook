/* ================= paving blocks of the Library in square metres (owner, 27 Dec 2026: both ways to pave stay, and both are counted in m2) =================
   The Path and Paved tools have counted the ground they cover since they came (pvTake, 471-paths.js). A slab, a patio or a row of stepping stones from the Library was one piece whatever its size.
   Each now counts the stone it is drawn with: a slab its own outline, a patio its edge, stepping stones the stones and not the grass between them. A square metre under a path, a road or another
   block is counted once, as for the tools. A raised deck lies over what is under it and counts by itself */
const pvBlock=o=>!!o&&o.t==='item'&&/^x(pave|patio|step)$/.test(o.shape||'');
const pvStone=[[-1,-0.5],[-0.55,-0.8],[0.6,-0.8],[1,-0.35],[0.95,0.5],[0.4,0.8],[-0.7,0.75]];
/* the outlines of the stone, where it lies on the plan */
function pvBlockQ(o){if(o.shape==='xpatio')return[toW(o,gardEdge(o))];if(o.shape==='xstep')return gardStones(o).map(q=>{const a=q[3]*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return toW(o,pvStone.map(p=>[q[0]+(p[0]*c-p[1]*s)*q[2],q[1]+(p[0]*s+p[1]*c)*q[2]]))});const R=outRing(o);return[toW(o,R?R.map(q=>[q[0]*o.w,q[1]*o.d]):rectP(-o.w/2,-o.d/2,o.w/2,o.d/2))]}
const pvBlockM2=o=>pvUnion(pvBlockQ(o))/1e6,pvRaised=o=>(+o.z||0)>150||(+o.h||0)>300,pvBlockName=o=>`${o.label||o.name}, from the Library`;
/* adds the blocks to the tools' own quantities */
{const take=pvTake;pvTake=function(objs){const out=take(objs),B=objs.filter(pvBlock);if(!B.length)return out;const all=objs.filter(pvIs),low=B.filter(o=>!pvRaised(o));let cover=(low.length?objs.filter(o=>o.t==='wall'&&o.site==='road'&&o.pts&&!o.fl).flatMap(pvRoadQ).concat(all.flatMap(o=>pvLoops(o,pvEnds(o,all)))):[]),had=pvUnion(cover);const G=new Map();B.forEach(o=>{const k=pvBlockName(o);if(!G.has(k))G.set(k,[]);G.get(k).push(o)});
  G.forEach((L,name)=>{const lo=L.filter(o=>!pvRaised(o));cover=cover.concat(lo.flatMap(pvBlockQ));const now=lo.length?pvUnion(cover):had;out.push({name,unit:'m²',qty:Math.max(0,now-had)/1e6+L.filter(pvRaised).reduce((a,o)=>a+pvBlockM2(o),0),ids:L.map(o=>o.id)});had=now});return out}}
/* the schedule of the open floor: every path, paved area and block, with its area */
const pvSchedOf=()=>pvTake(S.objs.filter(o=>visible(o)));
function pvSchedHTML(){const L=pvSchedOf();return L.length?`<div class="sec">Paths and paving</div><table class="sch"><thead><tr><th>Item</th><th style="text-align:right">Pieces</th><th style="text-align:right">Area</th></tr></thead><tbody>${L.map(q=>`<tr><td>${esc(q.name)}</td><td class="n">${q.ids.length}</td><td class="n">${q.qty.toFixed(1)} m²</td></tr>`).join('')}</tbody></table>`:''}
function pvSchedCSV(rows){const L=pvSchedOf();if(L.length)rows.push([],['Paths and paving'],['Item','Pieces','Area m2'],...L.map(q=>[q.name,q.ids.length,q.qty.toFixed(2)]))}
