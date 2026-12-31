/* ================= column grid ================= */
const gridLetter=i=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZ';return i<A.length?A[i]:A[Math.floor(i/A.length)-1]+A[i%A.length]};
/* '7200 x 5, 8400' -> [7200,7200,7200,7200,7200,8400]; small numbers are read as metres */
function parseBays(t){const out=[];String(t||'').replace(/×/g,'x').split(/[,;]+/).forEach(p=>{const m=/^\s*(\d+(?:\.\d+)?)\s*(?:[x*]\s*(\d+))?\s*$/i.exec(p);if(!m)return;let v=+m[1],k=+(m[2]||1);/* 3x8400: the count first, as people also write it */if(k>=500&&v>=1&&v<=60&&v%1===0)[v,k]=[k,v];if(v<100)v*=1000;const n=Math.min(60,k);for(let i=0;i<n;i++)out.push(Math.round(v))});return out.filter(v=>v>=500)}
function gridDefaults(){const pts=[];S.objs.forEach(o=>{if(o.t==='room'||(o.t==='wall'&&!o.site))o.pts.forEach(p=>pts.push(p))});const b=pts.length?bboxPts(pts):{x0:0,y0:0};return{xs:'7200 x 5',ys:'7200 x 3',ox:Math.round(b.x0),oy:Math.round(b.y0),size:600,round:false,cols:true,inside:true}}
function gridForm(){const G=Object.assign(gridDefaults(),S.bld.gridSpec||{});return`<div class="fld grf"><label class="full">Bays across, left to right (mm)<input type="text" data-g="xs" value="${esc(G.xs)}" placeholder="7200 x 5, 8400"></label><label class="full">Bays down, top to bottom (mm)<input type="text" data-g="ys" value="${esc(G.ys)}" placeholder="7200 x 3"></label>
  <label>Grid 1 / A at X (mm)<input type="number" data-g="ox" value="${G.ox}"></label><label>Y (mm)<input type="number" data-g="oy" value="${G.oy}"></label><label>Column size (mm)<input type="number" data-g="size" value="${G.size}"></label><label style="color:var(--ink)"><input type="checkbox" data-g="round"${G.round?' checked':''}> Round</label>
  <label style="color:var(--ink)"><input type="checkbox" data-g="cols"${G.cols?' checked':''}> Place columns</label><label style="color:var(--ink)"><input type="checkbox" data-g="inside"${G.inside?' checked':''}> Only inside the building</label></div>`}
function readGrid(box){const G=Object.assign(gridDefaults(),S.bld.gridSpec||{});box.querySelectorAll('[data-g]').forEach(i=>{const k=i.dataset.g;if(i.type==='checkbox')G[k]=i.checked;else if(k==='xs'||k==='ys')G[k]=i.value;else{const v=num(i.value,NaN);if(isFinite(v))G[k]=v}});G.size=Math.max(150,G.size);return G}
function applyGrid(G){const xs=parseBays(G.xs),ys=parseBays(G.ys);if(!xs.length||!ys.length)return toast('Enter the bays as sizes in mm, like 7200 x 5, 8400');
  const X=[G.ox],Y=[G.oy];xs.forEach(v=>X.push(X.at(-1)+v));ys.forEach(v=>Y.push(Y.at(-1)+v));checkpoint();
  const b=S.bld,was=JSON.stringify(b.grid||null);b.gridSpec=G;b.grid={X,Y};
  /* the grid's own columns are replaced; beams, and columns traced from a drawing, stay, and the grid skips points a column already holds */
  gridColsOff();let n=0,part=0;
  if(G.cols){/* floor by floor, as Draw columns and beams does it (463-struct-b-frame.js): a column stands on the floors that have the crossing inside, and a stair or lift there holds the floor instead of it */
    const F=strReadFloors(),gi=groundI(b),out=[];
    /* "inside the building" takes in the outline itself: a crossing on an outside wall or a corner gets its column. The floor plate is traced on a coarse raster, so a point exactly on its edge can fall either way; the rooms and walls themselves settle it. */
    const gTol=Math.max(G.size/2,(P.wall||100)/2)+5,W=F.map(f=>(floorObjsOf(S,f.lid)||[]).filter(o=>o.t==='wall'&&!o.site));
    const onBld=(f,k,x,y)=>!f.pl.length||f.pl.some(p=>pointInPoly(x,y,p))||f.rooms.some(r=>pointInPoly(x,y,r.pts)||r.pts.some((p,i)=>segDist(x,y,p,r.pts[(i+1)%r.pts.length])<=gTol))||W[k].some(w=>wallSegs(w).some(([a,b])=>segDist(x,y,a,b)<=Math.max(gTol,(w.th||100)/2+5)));
    const any=F.some(f=>f.pl.length);
    X.forEach(x=>Y.forEach(y=>{const on=F.map((f,k)=>!G.inside||!any||onBld(f,k,x,y));if(!F.some((f,k)=>on[k]&&(!G.inside||!any||f.pl.length)))return;let lo=on.indexOf(true);const hi=on.lastIndexOf(true);/* under a floor that stands out over the one below, down to the ground */if(lo>gi)lo=gi;
      if(F.some((f,k)=>k>=lo&&k<=hi&&f.cols.some(c=>Math.hypot(c.x-x,c.y-y)<Math.max(300,c.w/2))))return;let s=-1;for(let i=lo;i<=hi+1;i++){const need=i<=hi&&!strCoreAt(F[i],x,y,G.size*0.5);if(need&&s<0)s=i;if(!need&&s>=0){out.push(strSpan(makeColumn(G.round,G.size,G.size,x,y),s,i-1));if(s>0||i-1<F.length-1)part++;s=-1}}}));
    strPut(out);n=out.length}
  const bm=was!==JSON.stringify(b.grid)&&b.cores.concat(S.objs).some(o=>isBeam(o)&&o.bldCol);
  clashDirty=true;markDirty();render();renderBldPanel();schedule3D();gridReveal();toast(`Grid ${X.length} x ${Y.length} set${n?`, ${n} columns placed ${part?'on the floors they stand in':'on every floor'}`:''}${bm?'. The beams stay where they were: press Draw columns and beams, under Structure, to put them on this grid':''}`)}
function gridColsOff(){const own=o=>o.t==='item'&&o.bldCol&&isCol(o);S.objs=S.objs.filter(o=>!own(o));S.bld.cores=(S.bld.cores||[]).filter(o=>!own(o))}
/* the grid's bubbles sit 2.4 m outside the first lines: if any is off the screen after the grid is set, zoom out to take the whole grid in */
function gridBox(){const GR=S.bld&&S.bld.grid;if(!(GR&&LY('cgrid')&&GR.X&&GR.X.length&&GR.Y&&GR.Y.length))return null;return{x0:GR.X[0]-2820,y0:GR.Y[0]-2820,x1:GR.X.at(-1)+2400,y1:GR.Y.at(-1)+2400}}
function gridReveal(){const g=gridBox();if(!g||is3D)return;const pr=svg.getBoundingClientRect();if(!pr.width||!pr.height)return;const padL=(P.lib&&!PHONE()?310:0),padR=(P.insp&&!PHONE()?330:0);
  const sx0=(g.x0-V.x)*V.k,sy0=(g.y0-V.y)*V.k,sx1=(g.x1-V.x)*V.k,sy1=(g.y1-V.y)*V.k;if(sx0>=padL&&sy0>=0&&sx1<=pr.width-padR&&sy1<=pr.height)return;fit()}
function removeGrid(){const b=S.bld;if(!b.grid&&!(b.cores||[]).concat(S.objs).some(o=>o.bldCol&&isCol(o)))return toast('No column grid yet');checkpoint();delete b.grid;gridColsOff();const bm=b.cores.concat(S.objs).some(o=>isBeam(o)&&o.bldCol);clashDirty=true;markDirty();render();renderBldPanel();schedule3D();toast('Column grid and its columns removed'+(bm?'. The beams stay: Undo brings the columns back':''))}

