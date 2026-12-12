/* ================= column grid ================= */
const gridLetter=i=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ';return i<A.length?A[i]:A[Math.floor(i/A.length)-1]+A[i%A.length]};
/* '7200 x 5, 8400' -> [7200,7200,7200,7200,7200,8400]; small numbers are read as metres */
function parseBays(t){const out=[];String(t||'').replace(/×/g,'x').split(/[,;]+/).forEach(p=>{const m=/^\s*(\d+(?:\.\d+)?)\s*(?:[x*]\s*(\d+))?\s*$/i.exec(p);if(!m)return;let v=+m[1];if(v<100)v*=1000;const n=Math.min(60,+(m[2]||1));for(let i=0;i<n;i++)out.push(Math.round(v))});return out.filter(v=>v>=500)}
function gridDefaults(){const pts=[];S.objs.forEach(o=>{if(o.t==='room'||(o.t==='wall'&&!o.site))o.pts.forEach(p=>pts.push(p))});const b=pts.length?bboxPts(pts):{x0:0,y0:0};return{xs:'7200 x 5',ys:'7200 x 3',ox:Math.round(b.x0),oy:Math.round(b.y0),size:600,round:false,cols:true,inside:true}}
function gridForm(){const G=Object.assign(gridDefaults(),S.bld.gridSpec||{});return`<div class="fld grf"><label class="full">Bays across, left to right (mm)<input type="text" data-g="xs" value="${esc(G.xs)}" placeholder="7200 x 5, 8400"></label><label class="full">Bays down, top to bottom (mm)<input type="text" data-g="ys" value="${esc(G.ys)}" placeholder="7200 x 3"></label>
  <label>Grid 1 / A at X (mm)<input type="number" data-g="ox" value="${G.ox}"></label><label>Y (mm)<input type="number" data-g="oy" value="${G.oy}"></label><label>Column size (mm)<input type="number" data-g="size" value="${G.size}"></label><label style="display:flex;align-items:flex-end;gap:6px;color:var(--ink)"><input type="checkbox" data-g="round" style="width:auto"${G.round?' checked':''}> Round</label>
  <label style="display:flex;align-items:center;gap:6px;color:var(--ink)"><input type="checkbox" data-g="cols" style="width:auto"${G.cols?' checked':''}> Place columns</label><label style="display:flex;align-items:center;gap:6px;color:var(--ink)"><input type="checkbox" data-g="inside" style="width:auto"${G.inside?' checked':''}> Only inside the building</label></div>`}
function readGrid(box){const G=Object.assign(gridDefaults(),S.bld.gridSpec||{});box.querySelectorAll('[data-g]').forEach(i=>{const k=i.dataset.g;if(i.type==='checkbox')G[k]=i.checked;else if(k==='xs'||k==='ys')G[k]=i.value;else{const v=num(i.value,NaN);if(isFinite(v))G[k]=v}});G.size=Math.max(150,G.size);return G}
function applyGrid(G){const xs=parseBays(G.xs),ys=parseBays(G.ys);if(!xs.length||!ys.length)return toast('Enter the bays as sizes in mm, like 7200 x 5, 8400');
  const X=[G.ox],Y=[G.oy];xs.forEach(v=>X.push(X.at(-1)+v));ys.forEach(v=>Y.push(Y.at(-1)+v));checkpoint();
  const b=S.bld;b.gridSpec=G;b.grid={X,Y};
  /* the grid's own columns are replaced; columns traced from a drawing stay, and the grid skips points they already hold */
  S.objs=S.objs.filter(o=>!(o.t==='item'&&o.bldCol));b.cores=(b.cores||[]).filter(o=>!o.bldCol);let n=0;
  if(G.cols){const pl=G.inside?floorPlate():[];const have=S.objs.filter(isCol);
    /* "inside the building" takes in the outline itself: a crossing on an outside wall or a corner gets its column. The floor plate is traced on a coarse raster, so a point exactly on its edge can fall either way; the rooms and walls themselves settle it. */
    const gRooms=S.objs.filter(o=>o.t==='room'&&visible(o)),gWalls=S.objs.filter(o=>o.t==='wall'&&!o.site&&visible(o)),gTol=Math.max(G.size/2,(P.wall||100)/2)+5;
    const onBld=(x,y)=>pl.some(p=>pointInPoly(x,y,p))||gRooms.some(r=>pointInPoly(x,y,r.pts)||r.pts.some((p,i)=>segDist(x,y,p,r.pts[(i+1)%r.pts.length])<=gTol))||gWalls.some(w=>wallSegs(w).some(([a,b])=>segDist(x,y,a,b)<=Math.max(gTol,(w.th||100)/2+5)));
    X.forEach(x=>Y.forEach(y=>{if(G.inside&&pl.length&&!onBld(x,y))return;if(have.some(c=>Math.hypot(c.x-x,c.y-y)<Math.max(300,c.w/2)))return;const c=makeColumn(G.round,G.size,G.size,x,y);c.bldCol=true;S.objs.push(c);n++}))}
  clashDirty=true;markDirty();render();renderBldPanel();schedule3D();gridReveal();toast(`Grid ${X.length} x ${Y.length} set${n?`, ${n} columns placed on every floor`:''}`)}
/* the grid's bubbles sit 2.4 m outside the first lines: if any is off the screen after the grid is set, zoom out to take the whole grid in */
function gridBox(){const GR=S.bld&&S.bld.grid;if(!(GR&&LY('cgrid')&&GR.X&&GR.X.length&&GR.Y&&GR.Y.length))return null;return{x0:GR.X[0]-2820,y0:GR.Y[0]-2820,x1:GR.X.at(-1)+2400,y1:GR.Y.at(-1)+2400}}
function gridReveal(){const g=gridBox();if(!g||is3D)return;const pr=svg.getBoundingClientRect();if(!pr.width||!pr.height)return;const padL=(P.lib&&!PHONE()?310:0),padR=(P.insp&&!PHONE()?330:0);
  const sx0=(g.x0-V.x)*V.k,sy0=(g.y0-V.y)*V.k,sx1=(g.x1-V.x)*V.k,sy1=(g.y1-V.y)*V.k;if(sx0>=padL&&sy0>=0&&sx1<=pr.width-padR&&sy1<=pr.height)return;fit()}
function removeGrid(){const b=S.bld;if(!b.grid&&!S.objs.some(o=>o.bldCol))return toast('No column grid yet');checkpoint();delete b.grid;S.objs=S.objs.filter(o=>!(o.t==='item'&&o.bldCol));b.cores=(b.cores||[]).filter(o=>!o.bldCol);clashDirty=true;markDirty();render();renderBldPanel();schedule3D();toast('Column grid and its columns removed')}

