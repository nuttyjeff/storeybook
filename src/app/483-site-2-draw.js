/* ================= a site of several blocks, 2: where a block stands, and how it is drawn =================
   A block's box (w, d, h, and at, the box's middle in the block's own plan) is worked out from its plan and never trusted: what is true is where the plan's own zero point stands
   on the site, and the turn. So a wing added to a block does not move the block, and an old size in an old step cannot come back. */
/* a site's placed blocks: on screen they are in S.objs, else with the building */
function blkPlaced(p){const b=p.bld,on=!b||!Array.isArray(b.levels)||!b.levels.length||b.levels.indexOf(bldLevel(p))===groundI(b);return(on?p.objs:b.cores||[]).filter(isBlk)}
const blkCopies=(h,pid)=>blkPlaced(planOf(h)).filter(o=>o.block===pid);
/* ---- what a block's plan says: its ground floor's outline, storeys and height. Kept until that plan changes ---- */
const BLK_F=new Map();
const blkStale=pid=>{if(pid)BLK_F.delete(pid);else BLK_F.clear()};
function blkRead(p){ensureBld(p);const b=p.bld,g=groundI(b),up=b.levels.length-g,L0=P.layers,D0=DISC_VIEW,S0=S,r0=roofMode;let R=[],lv=g;if(p===S&&!roofMode)syncFloorOut(p);
  /* the outline does not depend on what the person has hidden */P.layers={};DISC_VIEW='';roofMode=false;
  try{for(let i=g;i<b.levels.length&&!R.length;i++){const O=(floorObjsOf(p,b.levels[i].id)||[]).filter(o=>o.t==='room'||(o.t==='wall'&&!o.site)||isOpening(o)||isCol(o));if(!O.length)continue;S=Object.assign({},p,{objs:O});lv=i;R=(floorPlate()||[]).filter(q=>q.length>2).map(q=>q.map(v=>[v[0],v[1]]))}}catch(e){console.error('block outline',e)}finally{S=S0;P.layers=L0;DISC_VIEW=D0;roofMode=r0}
  const st=levelStack(b),top=st[st.length-1];return{rings:R,lab:R.length?blkMid(R):null,box:R.length?bboxPts(R.flat()):null,st:up,bas:g,h:Math.max(1000,Math.round(top.ffl+top.ftf+(+b.parapet||0)-(b.levels[g].kind==='B'?0:st[g].ffl))),name:p.name||'Block',raised:lv>g,
    rooms:b.levels.reduce((n,l)=>n+(floorObjsOf(p,l.id)||[]).filter(o=>o.t==='room').length,0)}}
/* where a name stands best: the middle, or in an L-shaped block the roomiest place near it */
function blkMid(R){const A=R.slice().sort((a,b)=>Math.abs(polyArea(b))-Math.abs(polyArea(a)))[0],b=bboxPts(A),cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2,N=14;let best=[cx,cy],s=-1e12;for(let i=1;i<N;i++)for(let j=1;j<N;j++){const x=b.x0+(b.x1-b.x0)*i/N,y=b.y0+(b.y1-b.y0)*j/N;if(!pointInPoly(x,y,A))continue;let m=1e12;A.forEach((c,k)=>{m=Math.min(m,segDist(x,y,c,A[(k+1)%A.length]))});const v=m-Math.hypot(x-cx,y-cy)*0.15;if(v>s){s=v;best=[x,y]}}return best}
const blkLab=o=>{const f=blkFacts(o.block);return f&&f.lab?toW(o,[[f.lab[0]-o.at[0],f.lab[1]-o.at[1]]])[0]:[o.x,o.y]};
function blkFacts(pid,h){let f=BLK_F.get(pid);if(f)return f;const t=blkTab(pid,h);if(!t||!t.inSite)return null;f=blkRead(planOf(t));BLK_F.set(pid,f);return f}
/* ---- keeping the box right ---- no step is made: the box is only a copy of what the plan says */
const blkZero=o=>{const q=arRot(o.at||[0,0],o.r||0);return[o.x-q[0],o.y-q[1]]};
const BLK_R=v=>Math.round(v*1000)/1000;
function blkBoxOf(o,f){const z=blkZero(o),b=f.box,at=b?[(b.x0+b.x1)/2,(b.y0+b.y1)/2]:o.at||[0,0],q=arRot(at,o.r||0),n={x:z[0]+q[0],y:z[1]+q[1],w:b?Math.max(100,b.x1-b.x0):+o.w||SITE_NUM.box[0],d:b?Math.max(100,b.y1-b.y0):+o.d||SITE_NUM.box[1],h:f.h};
  ['x','y','w','d','h'].forEach(k=>{if(!(Math.abs((+o[k]||0)-n[k])<0.01))o[k]=BLK_R(n[k])});if(!o.at||Math.abs(o.at[0]-at[0])>0.01||Math.abs(o.at[1]-at[1])>0.01)o.at=at.map(BLK_R);if(o.name!==f.name)o.name=f.name}
/* the copy of a block that is being worked in: the one gone in by, else its first */
const blkInst=(t,h)=>{const L=blkCopies(h||tabHost(t),planOf(t).pid);return L.find(o=>o.id===t.inst)||L[0]||null};
/* after anything that may have changed a plan of the site: boxes, names, and in each block its north and where its first copy stands (what an older app's Campus reads) */
function blkFit(h){h=h||tabHost(curTab);const p=planOf(h);if(!sitePlan(p))return;[p.objs,p.bld&&p.bld.cores].forEach(A=>(A||[]).forEach(o=>{if(!isBlk(o))return;const f=blkFacts(o.block,h);if(f)blkBoxOf(o,f)}));
  blkTabs(h).forEach(t=>{const q=planOf(t),d=p.blocks.defs[q.pid];if(!d)return;d.name=q.name||d.name;const F=blkCopies(h,q.pid)[0],o=t===curTab?blkInst(t,h):F;if(!o)return;const n=((Math.round(num(p.north,0)-(o.r||0))%360)+360)%360;if(num(q.north,0)!==n){q.north=n;if(t===curTab)drawNorth()}
    const z=blkZero(F);q.site=Object.assign({},q.site,{x:Math.round(z[0]),y:Math.round(z[1]),r:BLK_R((((F.r||0)%360)+360)%360)})})}
/* ---- on the drawing ---- */
const blkRings=o=>{const f=blkFacts(o.block);return f&&f.rings.length?f.rings.map(R=>R.map(q=>[q[0]-o.at[0],q[1]-o.at[1]])):[rectP(-o.w/2,-o.d/2,o.w/2,o.d/2)]};
const blkWorld=o=>blkRings(o).map(R=>toW(o,R));
/* do two outlines share ground: by more than 50 mm, so that blocks may touch */
function blkHit(A,B){const e=50,a=bboxPts(A),b=bboxPts(B);if(a.x0>b.x1-e||b.x0>a.x1-e||a.y0>b.y1-e||b.y0>a.y1-e)return false;const deep=(q,P2)=>pointInPoly(q[0],q[1],P2)&&P2.every((c,i)=>segDist(q[0],q[1],c,P2[(i+1)%P2.length])>e);
  if(A.some(q=>deep(q,B))||B.some(q=>deep(q,A))||blkCross(A,B,e))return true;
  /* one laid over the other with their edges on one line: points spread over the ground they could share */for(let i=1;i<12;i++)for(let j=1;j<12;j++){const q=[Math.max(a.x0,b.x0)+(Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0))*i/12,Math.max(a.y0,b.y0)+(Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0))*j/12];if(deep(q,A)&&deep(q,B)&&pointInPoly(q[0],q[1],A)&&pointInPoly(q[0],q[1],B))return true}return false}
/* an edge of one goes through an edge of the other, by more than e on both sides */
function blkCross(A,B,e){const side=(p,a,b)=>((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]))/(Math.hypot(b[0]-a[0],b[1]-a[1])||1);return A.some((a,i)=>{const b=A[(i+1)%A.length];return B.some((c,j)=>{const d=B[(j+1)%B.length],s=side(a,c,d),t=side(b,c,d),u=side(c,a,b),v=side(d,a,b);return Math.min(Math.abs(s),Math.abs(t),Math.abs(u),Math.abs(v))>e&&s*t<0&&u*v<0})})}
const blkOut=(A,P2)=>A.some(q=>!pointInPoly(q[0],q[1],P2)&&P2.every((c,i)=>segDist(q[0],q[1],c,P2[(i+1)%P2.length])>50))||blkCross(A,P2,50);
/* what is wrong with where each block stands: id -> the words. Drawn in red */
let BLK_BAD=new Map();
function blkCheck(){const L=blkPlaced(S).map(o=>({o,R:blkWorld(o)})),B=siteBnd(),M=new Map(),add=(o,t)=>M.set(o.id,(M.has(o.id)?M.get(o.id)+' · ':'')+t);
  L.forEach((a,i)=>{L.slice(i+1).forEach(b=>{if(a.R.some(p=>b.R.some(q=>blkHit(p,q)))){add(a.o,'overlaps '+b.o.name);add(b.o,'overlaps '+a.o.name)}});if(B&&B.pts&&a.R.some(p=>blkOut(p,B.pts)))add(a.o,'crosses the site boundary')});return BLK_BAD=M}
const blkStoreys=f=>f?`${f.st} storey${f.st===1?'':'s'}${f.bas?`, ${f.bas} basement${f.bas===1?'':'s'}`:''}`:'';
/* what a block is, in a few words, for its label, the list and Details */
function blkState(o){const f=blkFacts(o.block);return!f?'its plan is not in this file':!f.rings.length?'nothing drawn yet':blkStoreys(f)}
{const f=shapeSVG;shapeSVG=function(o){if(!isBlk(o))return f(o);const F=blkFacts(o.block);return`<path class="b blk${F&&F.rings.length?'':' box'}${BLK_BAD.has(o.id)?' bad':''}" fill-rule="evenodd" d="${blkRings(o).map(R=>'M'+R.map(q=>BLK_R(q[0])+' '+BLK_R(q[1])).join('L')+'Z').join('')}"/>`}}
/* the name is written level, over the block, below: not turned with it */
{const f=itemLabel;itemLabel=function(o){return isBlk(o)?'':f(o)}}
function blkLabel(o,x,y,wpx,grey){const f=fs(13),n=Math.floor(wpx/7.2);if(n<3)return'';const cut=t=>t.length>n?t.slice(0,Math.max(1,n-1))+'…':t,bad=!grey&&BLK_BAD.get(o.id),L=[[o.label||o.name,1]].concat(o.tag?[[o.tag,0]]:[],n>7?[[blkState(o),0]]:[],bad&&n>9?[[bad,2]]:[]),y0=y-(L.length-1)*f*0.62;
  return L.map(([t,k],i)=>`<text class="blk-t${k===1?' n':k===2?' r':''}${grey?' g':''}" x="${x}" y="${y0+i*f*1.24}" font-size="${k===1?f:f*0.86}" text-anchor="middle" dominant-baseline="central">${esc(cut(String(t)))}</text>`).join('')}
/* two layers of its own: the neighbours, under a block's plan, and the names, over the site's */
let BLK_L=null;
function blkLayers(){if(BLK_L)return BLK_L;const mk=(id,at,after)=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id=id;g.style.pointerEvents='none';const e=$(at);e.parentNode.insertBefore(g,after?e.nextSibling:e);return g};BLK_L={n:mk('L-blk-n','#L-rooms'),t:mk('L-blk-t','#L-anno',true)};return BLK_L}
function blkLayer(){if(!S.blocks&&!S.part&&!BLK_L)return;const G=blkLayers();let n='',t='';const on=S.blocks&&!roofMode&&LY('site');
  if(on)blkPlaced(S).forEach(o=>{if(!visible(o))return;const b=bboxPts(blkWorld(o).flat()),c=blkLab(o);t+=blkLabel(o,c[0],c[1],(b.x1-b.x0)*V.k)});
  else if(curTab&&curTab.inSite&&!roofMode&&!DRAW_ALL&&LY('site')&&S.bld&&S.bld.levels.indexOf(bldLevel(S))===groundI(S.bld)){const h=tabHost(curTab),me=blkInst(curTab,h);if(me){const p=planOf(h),r=me.r||0,z=blkZero(me),W2=q=>arRot([q[0]-z[0],q[1]-z[1]],-r),B=(p.objs||[]).concat(p.bld&&p.bld.cores||[]).find(isBnd);
      if(B)n+=`<path class="blk-nb line" d="M${B.pts.map(W2).map(q=>q.map(BLK_R).join(' ')).join('L')}Z"/>`;
      blkPlaced(p).forEach(o=>{if(o.id===me.id)return;const R=blkWorld(o).map(A=>A.map(W2)),c=W2(blkLab(o)),b=bboxPts(R.flat());n+=`<path class="blk-nb" d="${R.map(A=>'M'+A.map(q=>q.map(BLK_R).join(' ')).join('L')+'Z').join('')}"/>`+blkLabel(o,c[0],c[1],(b.x1-b.x0)*V.k,true)})}}
  /* roads, linkways and bridges brought from Campus, shown where they are */if(on&&S.site&&Array.isArray(S.site.paths))S.site.paths.forEach(k=>{if(k&&Array.isArray(k.pts)&&k.pts.length>1)n+=`<path class="blk-pth" d="M${k.pts.filter(isPair).map(q=>q.map(Number).join(' ')).join('L')}" stroke-width="${num(k.w,3000)}"/>`});
  if(G.n.__h!==n)G.n.innerHTML=G.n.__h=n;if(G.t.__h!==t)G.t.innerHTML=G.t.__h=t}
{const f=draw;draw=function(){if(S&&S.blocks)try{blkCheck()}catch(e){console.error(e)}f();try{blkLayer()}catch(e){console.error(e)}}}
/* ---- in 3D a block on the site is its outline at its height: its floors are drawn when it is opened ---- */
{const f=outModel;outModel=function(o,g,K){if(!isBlk(o))return f(o,g,K);const T=K.THREE,s=K.s||0.001,F=blkFacts(o.block),none=!F||!F.rings.length,H=Math.max(1000,+o.h||1000)*s,m=K.mat(o.col||(none?'#c9ced3':'#dfe3e6'),{roughness:0.9,transparent:none,opacity:none?0.45:1}),e=new T.LineBasicMaterial({color:0x6b7580});
  blkRings(o).forEach(R=>{const sh=new T.Shape(R.map(q=>new T.Vector2(q[0]*s,-q[1]*s))),ge=new T.ExtrudeGeometry(sh,{depth:H,bevelEnabled:false});ge.rotateX(-Math.PI/2);const me=new T.Mesh(ge,m);me.castShadow=me.receiveShadow=true;g.add(me);
    const st=F?F.st:1,pt=[];for(let i=0;i<=st;i++){const y=H*i/st;R.forEach((q,k)=>{const n=R[(k+1)%R.length];pt.push(new T.Vector3(q[0]*s,y,q[1]*s),new T.Vector3(n[0]*s,y,n[1]*s))})}g.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(pt),e))});return true}}
/* a block is priced, counted and scheduled in its own plan, never as a thing on the site's ground */
{const f=siteTake;siteTake=function(o){return isBlk(o)?[]:f(o)}}
{const st=document.createElement('style');st.textContent=`.it .b.blk{fill:var(--panel);fill-opacity:.92;stroke:var(--ink);stroke-width:1.6px}.it.painted .b.blk{fill:var(--pc)}.it .b.blk.box{stroke-dasharray:7 5;fill-opacity:.55}.it .b.blk.bad{stroke:var(--danger);stroke-width:2.4px}
.blk-t{fill:var(--ink);paint-order:stroke;stroke:var(--panel);stroke-width:3px;vector-effect:non-scaling-stroke;stroke-linejoin:round}.blk-t.n{font-weight:700}.blk-t.r{fill:var(--danger);font-weight:600}.blk-t.g{fill:var(--muted);stroke:var(--bg)}
.blk-nb{fill:var(--muted);fill-opacity:.13;stroke:var(--muted);stroke-opacity:.75;stroke-width:1px;vector-effect:non-scaling-stroke}.blk-nb.line{fill:none;stroke-dasharray:8 5}.blk-pth{fill:none;stroke:var(--muted);stroke-opacity:.3;stroke-linejoin:round}`;document.head.appendChild(st)}
