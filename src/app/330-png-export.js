/* ================= PNG export ================= */
function exportDXF(){syncFloorOut(S);
  const E=[];const FY=y=>-y;
  const L=(x1,y1,x2,y2,lay)=>E.push(`0\nLINE\n8\n${lay}\n10\n${Math.round(x1)}\n20\n${Math.round(FY(y1))}\n11\n${Math.round(x2)}\n21\n${Math.round(FY(y2))}`);
  const poly=(pts,lay,closed)=>{if(!pts||pts.length<2)return;const n=pts.length;for(let i=0;i<(closed?n:n-1);i++){const a=pts[i],bq=pts[(i+1)%n];L(a[0],a[1],bq[0],bq[1],lay)}};
  const TXT=(x,y,hgt,str,lay,rot)=>E.push(`0\nTEXT\n8\n${lay}\n10\n${Math.round(x)}\n20\n${Math.round(FY(y))}\n40\n${Math.round(hgt)}\n1\n${String(str==null?'':str).replace(/[\n\r]+/g,' ').slice(0,250)}${rot?`\n50\n${((-rot)%360+360)%360}`:''}`);
  const CIRC=(x,y,r,lay)=>E.push(`0\nCIRCLE\n8\n${lay}\n10\n${Math.round(x)}\n20\n${Math.round(FY(y))}\n40\n${Math.round(r)}`);
  S.objs.forEach(o=>{
    if(o.t==='wall'&&!o.site)poly(wallPathPts(o),'WALLS',o.closed);
    else if(isPaving(o)){if(pvIs(o))pvOutline(o,pvEnds(o,S.objs)).forEach(q=>poly(q,o.site==='path'?'SITE-PATH':'SITE-PAVED',true))}
    else if(o.t==='wall'&&o.site)poly(wallPathPts(o),o.site==='road'?'SITE-ROAD':o.site==='boundary'?'SITE-BOUNDARY':'SITE-FENCE',o.closed);
    else if(o.t==='room'){poly(o.pts,'ROOMS',true);const c=centroid(o.pts),a=Math.abs(polyArea(o.pts))/1e6;TXT(c[0]-600,c[1]+120,300,o.name||'Room','ROOM-TEXT');TXT(c[0]-600,c[1]-380,250,a.toFixed(1)+' sqm','ROOM-TEXT')}
    else if(isCol(o)){if(ROUND_SHAPES.includes(o.shape))CIRC(o.x,o.y,o.w/2,'COLUMNS');else poly(toW(o,bodyLocal(o)[0]),'COLUMNS',true)}
    else if(isBeam(o)){poly(svcCcItemPoly(o),'BEAMS',true);TXT(o.x,o.y,150,beamText(o),'BEAMS',o.r||0)}
    else if(isDoorItem(o))doorDxf(o,poly);/* its frame, its leaves and its swing: 496-openings.js */
    else if(isOpening(o)){const p=toW(o,[[-o.w/2,0],[o.w/2,0]]);L(p[0][0],p[0][1],p[1][0],p[1][1],o.cat==='Window'?'WINDOWS':'DOORS')}
    else if(shDxfObj(o,{L,poly,TXT,CIRC}));/* services, their equipment and beams: 479-sheets-3-cad.js */
    else if(isCore(o))bodyLocal(o).forEach(pp=>poly(toW(o,pp),'CORES',true));
    else if(o.t==='trunk')poly(o.pts,'CEILING-TRUNK',false);
    else if(o.t==='dim'){L(o.a[0],o.a[1],o.b[0],o.b[1],'DIMENSIONS');const c=[(o.a[0]+o.b[0])/2,(o.a[1]+o.b[1])/2];TXT(c[0],c[1]+140,250,fmt(Math.hypot(o.b[0]-o.a[0],o.b[1]-o.a[1])),'DIMENSIONS')}
    else if(o.t==='text')TXT(o.x,o.y,o.size||250,o.text,'TEXT',o.r||0);
    else if(o.t==='item'&&!isCeil(o))bodyLocal(o).forEach(pp=>poly(toW(o,pp),'FURNITURE',true));
    else if(isCeil(o))bodyLocal(o).forEach(pp=>poly(toW(o,pp),'CEILING',true));
  });
  const lcol={WALLS:7,ROOMS:3,'ROOM-TEXT':3,COLUMNS:5,BEAMS:5,DOORS:2,WINDOWS:4,FURNITURE:8,CORES:6,'CEILING-TRUNK':1,CEILING:8,DIMENSIONS:4,TEXT:2,'SITE-ROAD':8,'SITE-FENCE':3,'SITE-BOUNDARY':3};
  shDxfEnd({L,poly,TXT,CIRC});wtDxf({poly});Object.assign(lcol,shDxfLayers(),wtDxfLayers());const layers=Object.keys(lcol);
  let d='0\nSECTION\n2\nHEADER\n9\n$INSUNITS\n70\n4\n0\nENDSEC\n';
  d+='0\nSECTION\n2\nTABLES\n0\nTABLE\n2\nLAYER\n70\n'+layers.length+'\n';
  layers.forEach(l=>{d+=`0\nLAYER\n2\n${l}\n70\n0\n62\n${lcol[l]}\n6\nCONTINUOUS\n`});
  d+='0\nENDTAB\n0\nENDSEC\n';
  /* north arrow, top-right of the drawing, on its own layer */
  {const pts=[];S.objs.forEach(o=>{if(o.pts)o.pts.forEach(p=>pts.push(p));else if(o.t==='item'||isCol(o)||isCore(o)){const b=objBox(o);pts.push([b.x0,b.y0],[b.x1,b.y1])}});
   if(pts.length){const bb=bboxPts(pts),r=800,cx=bb.x1+r*2,cy=bb.y0+r*1.5,n=num(S.north,0),R=(x,y)=>rotPt(x,y,cx,cy,n);
    CIRC(cx,cy,r,'NORTH');const tri=[R(cx,cy-r*0.82),R(cx+r*0.26,cy+r*0.3),R(cx,cy+r*0.1),R(cx-r*0.26,cy+r*0.3)];poly(tri,'NORTH',true);const t=R(cx-r*0.18,cy-r*1.0);TXT(t[0],t[1],r*0.45,'N','NORTH')}}
  d+='0\nSECTION\n2\nENTITIES\n'+E.join('\n')+'\n0\nENDSEC\n0\nEOF\n';
  return d;}

async function exportPNG(){
  const pts=[];S.objs.forEach(o=>{const b=objBox(o);pts.push([b.x0,b.y0],[b.x1,b.y1])});if(!pts.length)return toast('Draw something first');
  const b=bboxPts(pts),m=1000,x0=b.x0-m,y0=b.y0-m,w=b.x1-b.x0+2*m,h0=b.y1-b.y0+2*m;
  /* the services legend, as a drawing sheet has one: a column right of the drawing, listing the systems on show on this floor (services slice 4) */
  const lg=svcLegendSVG(x0+w,y0+m*0.5,Math.max(220,Math.min(w,h0)*0.018)),W=w+(lg?lg.w+m*0.5:0),h=lg?Math.max(h0,lg.h+m):h0;
  const sc=Math.min(0.12,8000/Math.max(W,h));
  const keep={x:V.x,y:V.y,k:V.k};V.k=sc;V.x=x0;V.y=y0;const ss=new Set(sel);sel.clear();DRAW_ALL=true;try{draw()}finally{DRAW_ALL=false}
  const cs=getComputedStyle(document.documentElement);const vars=['--paper','--ink','--muted','--grid','--grid-major','--wall','--room','--room-sel','--clear','--clash','--accent','--panel','--f-ui','--f-mono'].concat(Object.values(CATS).map(c=>'--c-'+c));
  const css=':root{'+vars.map(v=>v+':'+cs.getPropertyValue(v)).join(';')+'}'+$('#plan-style').textContent+/* the services' and devices' own plan styles, so runs keep their solid colour and square ends, as on screen and in the legend */['#svc-style','#dev-style'].map(q=>{const e=$(q);return e?e.textContent:''}).join('')+(P.fill==='outline'?'.it .b{fill:none!important}':'');
  const parts=['L-under','L-rooms','L-zones','L-items','L-egress','L-anno'].concat(cmp&&P.clouds?['L-cmp']:[]).map(id=>{const g=$('#'+id).cloneNode(true);return g.outerHTML}).join('')+(cmp&&P.clouds?revTableSVG(x0+m*0.4,y0+h-m*0.4-Math.max(260,Math.min(w,h)*0.018)*1.5*(revs().length+2),Math.max(260,Math.min(w,h)*0.018)):'');
  const nr=Math.max(350,Math.min(w,h)*0.03);const north=northSVG(x0+w-m*0.5-nr*0.2,y0+m*0.5+nr*0.2,nr,num(S.north,0));
  const out=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${x0} ${y0} ${W} ${h}" width="${Math.round(W*sc)}" height="${Math.round(h*sc)}"><style>${css}</style><rect x="${x0}" y="${y0}" width="${W}" height="${h}" fill="${cs.getPropertyValue('--paper')}"/>${parts}${north}${lg?lg.svg:''}</svg>`;
  V.x=keep.x;V.y=keep.y;V.k=keep.k;sel=ss;applyView();draw();
  try{const img=await loadImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(out));const cv=document.createElement('canvas');cv.width=Math.round(W*sc);cv.height=Math.round(h*sc);cv.getContext('2d').drawImage(img,0,0);mapStamp(cv);
    cv.toBlob(bl=>{if(!bl)return toast('PNG export failed');download((S.name||'plan')+'.png',bl);/* the tutorial's Export step waits for this */if(typeof TUT!=='undefined'&&TUT.on)TUT.f.png=1;toast('PNG exported')},'image/png')}catch(e){toast('PNG export failed: '+e.message)}
}

