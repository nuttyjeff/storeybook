/* ================= carpentry: built-in joinery drawn as runs ================= */
/* Stage 2 of the conference room work (owner, 16 Dec 2026: "a carpentry tool for full height or built in tables etc", "back benches").
   The Carpentry tool is drawn like Walls: click points along a line (it snaps to wall faces), Enter or double-click ends, Esc cancels, a typed length works.
   Each straight piece becomes one ordinary item (t 'item', cat 'Carpentry', shape 'carp'), so Select, Move, Rotate, Eraser, copy and paste, Duplicate,
   undo, groups, snapshots and save all treat it as they treat furniture, and a plan with carpentry is still plan format 8.
     carp   the type: bench, low, tall, table, shelf, panel, niche
     w      length along the wall        d  depth out from the wall        h  height
     z      underside above the floor (absent means on the floor)
     fullh  true: the top follows the floor's ceiling height (h is then only the last worked-out value)
     back   bench seat only: it has a back rest (set when it is drawn against a wall)
     nw nh nz nd   TV niche only: the recess's width, height, sill above the underside and depth
   The item's back edge (local y = -d/2) is the line that was drawn; its front faces +y, as every wall item's does.
   A preset or an AI command makes a run with carpMake([[x,y],[x,y],...],type) or one piece with carpItem(type,length,x,y,r).
   The sizes below are product-style defaults chosen for this tool, not rules; nothing here checks a design. They are listed in docs/geometry-schema.md. */
const CARP_TYPES={bench:{n:'Bench seat',d:500,h:450},low:{n:'Low cabinet',d:600,h:900},tall:{n:'Full-height cabinet',d:600,h:0},table:{n:'Built-in table',d:600,h:750},shelf:{n:'Shelving',d:350,h:2100},panel:{n:'Wall panelling',d:50,h:0},niche:{n:'TV niche',d:150,h:0}};
const CARP_NICHE={nw:1800,nh:1100,nz:900,nd:100};
const CARP_FINISH=[['Oak','#b9976b'],['Walnut','#6b4a32'],['Maple','#d9c3a0'],['White','#f4f4f2'],['Light grey','#c9cdd1'],['Dark grey','#4a4f55'],['Black','#1f2226'],['Navy','#2b3a55']];
/* var: setTool and the phone bar are earlier in the bundle and may run before this file does */
var carpSide=1,carpStripEl=null;
const carpCeil=()=>S.bld?lvVal(S.bld,bldLevel(S),'ceiling'):2800;
const carpType=()=>CARP_TYPES[P.carp&&P.carp.type]?P.carp.type:'bench';
/* the sizes a new run of this type gets: the user's own (Details, while the tool is on) or the defaults above. h 0 means up to the ceiling */
function carpSpec(type){type=CARP_TYPES[type]?type:carpType();const T=CARP_TYPES[type],u=(P.carp&&P.carp.def&&P.carp.def[type])||{};return{type,d:u.d>0?u.d:T.d,h:u.h>=0?u.h:T.h,z:u.z>0?u.z:0}}
function carpH(o,ceil){return o.fullh?Math.max(50,(ceil||carpCeil())-(+o.z||0)):Math.max(10,+o.h||0)}
function carpNiche(o,H){H=H||carpH(o);const nw=Math.max(50,Math.min(+o.nw||CARP_NICHE.nw,o.w-100>50?o.w-100:o.w*0.8)),nd=Math.max(5,Math.min(+o.nd||CARP_NICHE.nd,o.d-10)),nz=Math.max(0,Math.min(o.nz==null?CARP_NICHE.nz:+o.nz,H-100)),nh=Math.max(50,Math.min(+o.nh||CARP_NICHE.nh,H-nz));return{nw,nd,nz,nh}}
function carpItem(type,w,x,y,r,sp){sp=sp||carpSpec(type);type=sp.type;const o={id:uid(),t:'item',code:'CARP-'+type.toUpperCase(),name:CARP_TYPES[type].n,cat:'Carpentry',shape:'carp',carp:type,w:Math.round(w),d:sp.d,h:sp.h>0?sp.h:Math.max(50,carpCeil()-sp.z),a:0,seats:0,cf:0,cb:0,nests:false,rate:null,pts:null,x:Math.round(x),y:Math.round(y),r:r||0,gid:null,label:''};
  if(sp.z>0)o.z=sp.z;if(!(sp.h>0))o.fullh=true;if(type==='niche')Object.assign(o,CARP_NICHE);return o}
/* the straight pieces of a drawn line: which side each sits on and where it starts and ends.
   Side: away from the wall the line runs along (so the run is in the room, its back on the wall face); on a wall's centre line or away from any wall,
   the side that is inside a room. flip -1 puts it on the other side. At a corner one piece butts into the other, so they neither overlap nor leave a gap */
function carpPieces(pts,sp,flip){const segs=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)continue;segs.push({a:a.slice(),b:b.slice(),u:[(b[0]-a[0])/L,(b[1]-a[1])/L],L})}
  if(!segs.length)return[];let vote=0;const rin=q=>S.objs.some(o=>o.t==='room'&&pointInPoly(q[0],q[1],o.pts)),mid=g=>[(g.a[0]+g.b[0])/2,(g.a[1]+g.b[1])/2],on=(h)=>[h.a[0]+(h.b[0]-h.a[0])/h.L*h.along,h.a[1]+(h.b[1]-h.a[1])/h.L*h.along];
  segs.forEach(g=>{const m=mid(g),px=-g.u[1],py=g.u[0],h=wallAt(m,400);g.wall=null;
    if(h&&h.pd<=h.t/2+60&&Math.abs((h.b[0]-h.a[0])*g.u[0]+(h.b[1]-h.a[1])*g.u[1])/h.L>0.94){g.wall=h;const c=on(h),s=(c[0]-m[0])*px+(c[1]-m[1])*py;if(Math.abs(s)>5){vote-=Math.sign(s)*g.L;return}}
    const A=rin([m[0]+px*120,m[1]+py*120]),B=rin([m[0]-px*120,m[1]-py*120]);if(A!==B)vote+=(A?1:-1)*g.L});
  const s=(vote<0?-1:1)*(flip<0?-1:1);segs.forEach(g=>{g.n=[-g.u[1]*s,g.u[0]*s]});
  /* a line drawn on a wall's centre line (a room corner snaps there) or anywhere inside the wall moves out to the wall's face */
  segs.forEach(g=>{const h=g.wall;if(!h)return;const m=mid(g),c=on(h),k=h.t/2-((m[0]-c[0])*g.n[0]+(m[1]-c[1])*g.n[1]);if(k>0.5){g.a=[g.a[0]+g.n[0]*k,g.a[1]+g.n[1]*k];g.b=[g.b[0]+g.n[0]*k,g.b[1]+g.n[1]*k]}});
  /* the corners are where the moved lines cross */
  for(let i=1;i<segs.length;i++){const p=segs[i-1],g=segs[i],den=p.u[0]*g.u[1]-p.u[1]*g.u[0];if(Math.abs(den)<0.05)continue;const t=((g.a[0]-p.a[0])*g.u[1]-(g.a[1]-p.a[1])*g.u[0])/den,X=[p.a[0]+p.u[0]*t,p.a[1]+p.u[1]*t];p.b=X;g.a=X.slice()}
  /* a free end that pokes into a cross wall stops at that wall's face */
  const runs=wallRuns(),trim=(pt,dir)=>{let k=0;runs.forEach(r=>{if(r.curve)return;const ux=(r.b[0]-r.a[0])/r.L,uy=(r.b[1]-r.a[1])/r.L;if(Math.abs(ux*dir[0]+uy*dir[1])>0.5)return;const dx=pt[0]-r.a[0],dy=pt[1]-r.a[1],al=dx*ux+dy*uy;if(al<-r.t/2||al>r.L+r.t/2)return;
      const sd=-dx*uy+dy*ux,dn=-dir[0]*uy+dir[1]*ux;if(Math.abs(sd)>=r.t/2-0.5)return;const need=(Math.sign(dn)*r.t/2-sd)/dn;if(need>k)k=need});return k?[pt[0]+dir[0]*k,pt[1]+dir[1]*k]:pt};
  {const f=segs[0],l=segs[segs.length-1];f.a=trim(f.a,f.u);l.b=trim(l.b,[-l.u[0],-l.u[1]])}
  /* at a corner one piece butts into the other */
  for(let i=1;i<segs.length;i++){const p=segs[i-1],g=segs[i],t=g.u[0]*p.n[0]+g.u[1]*p.n[1];if(t>0.3)g.a=[g.a[0]+g.u[0]*sp.d,g.a[1]+g.u[1]*sp.d];else if(t<-0.3)p.b=[p.b[0]+p.u[0]*sp.d,p.b[1]+p.u[1]*sp.d]}
  segs.forEach(g=>{g.L=(g.b[0]-g.a[0])*g.u[0]+(g.b[1]-g.a[1])*g.u[1]});return segs.filter(g=>g.L>=20)}
function carpMake(pts,type,flip){const sp=carpSpec(type);return carpPieces(pts,sp,flip==null?carpSide:flip).map(g=>{const o=carpItem(sp.type,g.L,(g.a[0]+g.b[0])/2+g.n[0]*sp.d/2,(g.a[1]+g.b[1])/2+g.n[1]*sp.d/2,Math.round((Math.atan2(g.n[1],g.n[0])*180/Math.PI-90)*10)/10,sp);if(sp.type==='bench'&&g.wall)o.back=true;return o})}
function carpGhost(all){const sp=carpSpec();return carpPieces(all,sp,carpSide).map(g=>`<path class="draw" style="fill-opacity:.22" d="M${g.a[0]} ${g.a[1]}L${g.b[0]} ${g.b[1]}L${g.b[0]+g.n[0]*sp.d} ${g.b[1]+g.n[1]*sp.d}L${g.a[0]+g.n[0]*sp.d} ${g.a[1]+g.n[1]*sp.d}Z"/>`).join('')}
function carpHint(){const sp=carpSpec(),n=polyPts?polyPts.length:0;return`<b>Carpentry · ${CARP_TYPES[sp.type].n}</b>`+(n===0?`${tT('Click')} where the run starts, along a wall · ${fmt(sp.d)} deep, ${sp.h>0?fmt(sp.h)+' high':'up to the ceiling'} · type and sizes are in Details`:`${tT('Click')} the next point · type a length and Enter · ${TOUCH?'Flip side puts it on the other side of the line':'X puts it on the other side of the line'} · ${TOUCH?'Done':'Enter, double-click or right-click'} ends it`)}
/* ---- on the plan: a filled run with a simple symbol for its type ---- */
function carpSVG(o){const w=o.w,d=o.d,hw=w/2,hd=d/2,every=(st,f)=>{let t='';const n=Math.max(1,Math.round(w/st));for(let i=1;i<n;i++)t+=f(-hw+i*w/n);return t};let p='';
  switch(o.carp){
    case 'bench':p=(o.back?`M${-hw} ${-hd+d*0.2}H${hw}`:'')+every(600,x=>`M${x} ${-hd+(o.back?d*0.2:0)}V${hd}`);break;
    case 'low':p=every(500,x=>`M${x} ${hd-d*0.3}V${hd}`);break;
    case 'tall':p=every(500,x=>`M${x} ${hd-d*0.3}V${hd}`)+`M${-hw} ${-hd}L${hw} ${hd}`;break;
    case 'table':p=`M${-hw} ${hd-d*0.12}H${hw}`;break;
    case 'shelf':p=`M${-hw} ${-hd+d/3}H${hw}M${-hw} ${-hd+2*d/3}H${hw}`;break;
    case 'panel':p=every(600,x=>`M${x} ${-hd}V${hd}`);break;
    case 'niche':{const N=carpNiche(o);p=`M${-N.nw/2} ${hd}V${hd-N.nd}H${N.nw/2}V${hd}`;break}}
  return`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/>`+(p?`<path class="d" d="${p}"/>`:'')}
/* ---- in 3D: a carcass and a few boxes that say what it is ---- */
function carpShade(hex,f){const m=/^#([0-9a-f]{6})$/i.exec(hex||'');if(!m)return hex;const n=parseInt(m[1],16),c=v=>Math.max(0,Math.min(255,Math.round(f<0?v*(1+f):v+(255-v)*f)));return'#'+[n>>16&255,n>>8&255,n&255].map(v=>c(v).toString(16).padStart(2,'0')).join('')}
function carpModel(o,g,K,ceilH){const{THREE,mat,s,dark}=K,H=carpH(o,ceilH),w=o.w,d=o.d,hw=w/2,hd=d/2;
  const base=o.col||(dark?'#8f7250':'#b9976b'),M=c=>mat(c,{__hl:0.4}),m=M(base),dk=M(carpShade(base,-0.3)),lt=M(carpShade(base,0.14));
  const box=(x0,z0,x1,z1,y0,y1,mm)=>{if(x1-x0<1||y1-y0<1||z1-z0<1)return;const me=new THREE.Mesh(new THREE.BoxGeometry((x1-x0)*s,(y1-y0)*s,(z1-z0)*s),mm||m);me.position.set((x0+x1)/2*s,(y0+y1)/2*s,(z0+z1)/2*s);me.castShadow=true;me.receiveShadow=true;g.add(me)};
  const bays=st=>Math.max(1,Math.round(w/st)),onFloor=!(+o.z>0);
  /* doors: thin panels on the front with a gap between them */
  const doors=(y0,y1)=>{const n=bays(500),bw=w/n;for(let i=0;i<n;i++)box(-hw+i*bw+3,hd,-hw+(i+1)*bw-3,hd+18,y0,y1,lt)};
  switch(o.carp){
    case 'bench':{const pl=onFloor?Math.min(80,H*0.2):0,bt=o.back?Math.min(100,d*0.25):0,ct=Math.min(50,H*0.3);if(pl)box(-hw,-hd,hw,hd-50,0,pl,dk);box(-hw,-hd,hw,hd,pl,H-ct,m);box(-hw,-hd+bt,hw,hd+15,H-ct,H,lt);if(o.back)box(-hw,-hd,hw,-hd+bt,H-ct,H+400,lt);break}
    case 'low':{const pl=onFloor?Math.min(100,H*0.2):0,tp=Math.min(30,H*0.2);if(pl)box(-hw,-hd,hw,hd-60,0,pl,dk);box(-hw,-hd,hw,hd,pl,H-tp,m);doors(pl+4,H-tp-4);box(-hw,-hd,hw,hd+25,H-tp,H,dk);break}
    case 'tall':{const pl=onFloor?Math.min(100,H*0.1):0;if(pl)box(-hw,-hd,hw,hd-60,0,pl,dk);box(-hw,-hd,hw,hd,pl,H,m);doors(pl+4,H-4);break}
    case 'table':{const t=Math.min(40,H);box(-hw,-hd,hw,hd,H-t,H,lt);if(H>150){box(-hw,-hd,-hw+30,hd-20,0,H-t,m);box(hw-30,-hd,hw,hd-20,0,H-t,m);box(-hw+30,-hd,hw-30,-hd+18,Math.max(0,H-t-300),H-t,m)}break}
    case 'shelf':{const n=Math.max(2,Math.round(H/350)),nb=bays(900);box(-hw,-hd,hw,-hd+12,0,H,dk);for(let i=0;i<=nb;i++){const x=-hw+i*(w-25)/nb;box(x,-hd+12,x+25,hd,0,H,m)}for(let i=0;i<=n;i++){const y=i*(H-25)/n;box(-hw+25,-hd+12,hw-25,hd,y,y+25,m)}break}
    case 'panel':{const n=bays(600),bw=w/n,bk=Math.max(1,d-8);box(-hw,-hd,hw,-hd+bk,0,H,dk);for(let i=0;i<n;i++)box(-hw+i*bw+3,-hd+bk,-hw+(i+1)*bw-3,hd,0,H,m);break}
    case 'niche':{const N=carpNiche(o,H),x0=-N.nw/2,x1=N.nw/2,zb=hd-N.nd;box(-hw,-hd,hw,zb,0,H,dk);box(-hw,zb,x0,hd,0,H,m);box(x1,zb,hw,hd,0,H,m);box(x0,zb,x1,hd,0,N.nz,m);box(x0,zb,x1,hd,N.nz+N.nh,H,m);break}
    default:box(-hw,-hd,hw,hd,0,H,m)}
  return true}
/* ---- wall items on carpentry: a display sits on the face of wall panelling, or on the back of a TV niche's recess when it fits inside it.
   Returns how far the face is from the middle of wall run h at distance al along it, on the side n ---- */
function carpFace(h,ux,uy,al,nx,ny,o){const base=h.t/2;if(!S.objs.some(isCarp))return base;const wx=h.a[0]+ux*al,wy=h.a[1]+uy*al,q=[wx+nx*(base+15),wy+ny*(base+15)],z=+o.z||0,zt=z+(+o.h||0);let best=base;
  S.objs.forEach(c=>{if(!isCarp(c)||c===o||(c.carp!=='panel'&&c.carp!=='niche')||!visible(c))return;const t=(c.r||0)*Math.PI/180,cs=Math.cos(t),sn=Math.sin(t);if(-sn*nx+cs*ny<0.99)return;
    const dx=q[0]-c.x,dy=q[1]-c.y,lx=dx*cs+dy*sn,ly=-dx*sn+dy*cs;if(Math.abs(lx)>c.w/2||Math.abs(ly)>c.d/2+20)return;const cz=+c.z||0;if(z>=cz+carpH(c)||zt<=cz)return;
    let f=(c.x-wx)*nx+(c.y-wy)*ny+c.d/2;if(c.carp==='niche'){const N=carpNiche(c);if(Math.abs(lx)+o.w/2<=N.nw/2+1&&z>=cz+N.nz-1&&zt<=cz+N.nz+N.nh+1)f-=N.nd}
    if(f>best)best=f});return best}
/* joinery meeting joinery, and a wall item on a panel or in a niche, are not overlaps */
const carpPair=(a,b)=>(isCarp(a)&&(isCarp(b)||isFaceMount(b)))||(isCarp(b)&&isFaceMount(a));
/* ---- editing ---- */
/* depth changes at the front: the back stays on the line it was drawn along */
function carpDepth(o,d){d=Math.round(d);if(!(d>0)||d===o.d)return;const t=(o.r||0)*Math.PI/180,k=(d-o.d)/2;o.x=Math.round((o.x-Math.sin(t)*k)*10)/10;o.y=Math.round((o.y+Math.cos(t)*k)*10)/10;o.d=d}
/* length changes at the right-hand end (seen from the front): the left end stays where it is */
function carpLength(o,w){w=Math.round(w);if(!(w>0)||w===o.w)return;const t=(o.r||0)*Math.PI/180,k=(w-o.w)/2;o.x=Math.round((o.x+Math.cos(t)*k)*10)/10;o.y=Math.round((o.y+Math.sin(t)*k)*10)/10;o.w=w}
/* the other side of the line it was drawn along */
function carpFlip(o){const t=(o.r||0)*Math.PI/180;o.x=Math.round((o.x+Math.sin(t)*o.d)*10)/10;o.y=Math.round((o.y-Math.cos(t)*o.d)*10)/10;o.r=((o.r||0)+180)%360}
function carpFlipSel(){const l=selList().filter(isCarp);if(!l.length||l.length!==sel.size)return false;checkpoint();l.forEach(carpFlip);clashDirty=true;render();renderInspector();schedule3D();return true}
function carpFlipKey(){if(tool==='carp'){carpSide=-carpSide;drawOverlay();if(is3D&&typeof drawD3Overlay==='function')drawD3Overlay();if(!(polyPts&&polyPts.length))toast('The next run goes on the other side of the line');return true}return tool==='select'&&carpFlipSel()}
function carpSetType(o,type){if(!CARP_TYPES[type]||type===o.carp)return;const sp=carpSpec(type);o.carp=type;o.name=CARP_TYPES[type].n;o.code='CARP-'+type.toUpperCase();carpDepth(o,sp.d);
  if(sp.z>0)o.z=sp.z;else delete o.z;if(sp.h>0){o.h=sp.h;delete o.fullh}else{o.fullh=true;o.h=carpH(o)}
  if(type==='niche'){Object.keys(CARP_NICHE).forEach(k=>{if(o[k]==null)o[k]=CARP_NICHE[k]})}else Object.keys(CARP_NICHE).forEach(k=>delete o[k]);if(type!=='bench')delete o.back}
/* a Details box changed. Returns 0 when the field is not carpentry's own, 1 when it was set, 2 when the panel must be drawn again */
function carpField(o,f,v,el){const n=num(v,NaN);
  switch(f){
    case 'carp':carpSetType(o,v);return 2;
    case 'w':if(n>0)carpLength(o,n);return 1;
    case 'd':if(n>0)carpDepth(o,n);return 1;
    case 'h':if(n>0){o.h=Math.round(n);if(o.fullh){delete o.fullh;return 2}}return 1;
    case 'z':if(n>=0){if(n>0)o.z=Math.round(n);else delete o.z;if(o.fullh)o.h=carpH(o)}return 1;
    case 'fullh':if(el.checked){o.fullh=true;o.h=carpH(o)}else{o.h=Math.round(carpH(o));delete o.fullh}return 2;
    case 'back':if(el.checked)o.back=true;else delete o.back;return 1;
    case 'nw':case 'nh':case 'nd':if(n>0)o[f]=Math.round(n);return 1;
    case 'nz':if(n>=0)o.nz=Math.round(n);return 1}
  return 0}
const carpTypeOpts=cur=>Object.keys(CARP_TYPES).map(k=>`<option value="${k}"${k===cur?' selected':''}>${CARP_TYPES[k].n}</option>`).join('');
const carpChk=(f,on,txt,attr)=>`<label class="full" style="display:flex;align-items:center;gap:6px;color:var(--ink)"><input type="checkbox" ${attr||'data-f'}="${f}" style="width:auto"${on?' checked':''}> ${txt}</label>`;
function carpDetails(o){const H=Math.round(carpH(o)),col=(o.col||'').toLowerCase();if(o.fullh&&o.h!==H)o.h=H;
  return`<p class="big">${esc(o.name)}</p><p class="muted">Carpentry · built-in${o.gid?' · in a group':''}</p>
    <div class="fld" style="margin-top:10px"><label class="full">Type<select data-f="carp">${carpTypeOpts(o.carp)}</select></label>
    <label>Length (mm)<input type="number" data-f="w" min="1" value="${r1(o.w)}"></label><label>Depth (mm)<input type="number" data-f="d" min="1" value="${r1(o.d)}"></label>
    <label>Height (mm)<input type="number" data-f="h" min="1" value="${H}"></label><label>Above floor (mm)<input type="number" data-f="z" min="0" step="50" value="${r1(o.z||0)}"></label>
    ${carpChk('fullh',o.fullh,'Full height: the top follows the ceiling')}${o.carp==='bench'?carpChk('back',o.back,'Back rest'):''}
    ${o.carp==='niche'?`<label>Recess width (mm)<input type="number" data-f="nw" min="1" value="${r1(o.nw||CARP_NICHE.nw)}"></label><label>Recess height (mm)<input type="number" data-f="nh" min="1" value="${r1(o.nh||CARP_NICHE.nh)}"></label><label>Recess sill (mm)<input type="number" data-f="nz" min="0" value="${r1(o.nz==null?CARP_NICHE.nz:o.nz)}"></label><label>Recess depth (mm)<input type="number" data-f="nd" min="1" value="${r1(o.nd||CARP_NICHE.nd)}"></label>`:''}
    <label class="full">Label on plan<input data-f="label" value="${esc(o.label||'')}" placeholder="${esc(o.name)}"></label></div>
    <div class="sec">Side</div><div class="row"><button class="btn sm" type="button" data-carp="flip">Flip to the other side${TOUCH?'':' · X'}</button></div>
    <div class="sec">Finish</div><div class="paintpal">${CARP_FINISH.map(([n,c])=>`<button type="button" class="psw${col===c?' on':''}" data-carpc="${c}" title="${esc(n)}" aria-label="${esc(n)}" style="background:${c}"></button>`).join('')}<label class="psw pcustom" title="Any colour" style="background:${o.col||CARP_FINISH[0][1]}"><input type="color" value="${o.col||CARP_FINISH[0][1]}" data-carpwheel aria-label="Any colour"></label></div>
    <p class="muted">The Paint tool colours it too. ${fmt(o.w)} mm long, front ${(o.w*H/1e6).toFixed(2)} m².</p>`}
/* Details while the tool is on: what the next run will be. The sizes are kept per type */
function carpToolHTML(){const sp=carpSpec();return`<p class="big">Carpentry</p><p class="muted">Built-in joinery, drawn like a wall: ${tT('click')} points along a wall and it sits in the room, against the wall. ${TOUCH?'':'Enter or double-click ends the run. '}Each straight piece is its own run.</p>
    <div class="fld" style="margin-top:10px"><label class="full">Type<select data-ct="type">${carpTypeOpts(sp.type)}</select></label>
    <label>Depth (mm)<input type="number" data-ct="d" min="1" value="${sp.d}"></label><label>Height (mm)<input type="number" data-ct="h" min="1" value="${sp.h>0?sp.h:''}" placeholder="to ceiling"${sp.h>0?'':' disabled'}></label>
    <label>Above floor (mm)<input type="number" data-ct="z" min="0" step="50" value="${sp.z}"></label><span></span>
    ${carpChk('fullh',!(sp.h>0),'Full height: the top follows the ceiling','data-ct')}</div>
    <div class="row"><button class="btn sm" type="button" data-carp="side">Flip side${TOUCH?'':' · X'}</button><button class="btn sm" type="button" data-carp="reset">Reset sizes</button></div>
    <p class="muted">These sizes are starting points for ${esc(CARP_TYPES[sp.type].n.toLowerCase())}, kept for the next run. Change any run afterwards in Details.</p>`}
function carpToolSet(k,v,el){P.carp=P.carp||{};const type=carpType();if(k==='type'){if(CARP_TYPES[v])P.carp.type=v}else{const def=P.carp.def=P.carp.def||{},u=def[type]=Object.assign({},carpSpec(type),def[type]||{});delete u.type;const n=num(v,NaN);
    if(k==='d'){if(n>0)u.d=Math.round(n)}else if(k==='h'){if(n>0)u.h=Math.round(n)}else if(k==='z'){if(n>=0)u.z=Math.round(n)}else if(k==='fullh')u.h=el.checked?0:(CARP_TYPES[type].h||2100)}
  savePrefs();updateHint();drawOverlay();carpStrip()}
$('#p-sel').addEventListener('click',e=>{const b=e.target.closest('[data-carp]');if(b){const a=b.dataset.carp;if(a==='flip')carpFlipSel();else if(a==='side')carpFlipKey();else if(a==='reset'){if(P.carp&&P.carp.def)delete P.carp.def[carpType()];savePrefs();updateHint();drawOverlay();renderInspector()}return}
  const c=e.target.closest('[data-carpc]');if(c){const l=selList().filter(isCarp);if(l.length){checkpoint();l.forEach(o=>{o.col=c.dataset.carpc;if(o.faces)delete o.faces});render();schedule3D();renderInspector()}}});
$('#p-sel').addEventListener('input',e=>{const t=e.target;if(t.matches('[data-carpwheel]')){const l=selList().filter(isCarp);if(!l.length)return;if(!editSession){pushPast(snapState());future=[];editSession=true}l.forEach(o=>{o.col=t.value;if(o.faces)delete o.faces});markDirty();render();schedule3D();const pc=t.closest('.pcustom');if(pc)pc.style.background=t.value;return}
  if(t.dataset.ct&&tool==='carp'){carpToolSet(t.dataset.ct,t.value,t);if(t.dataset.ct==='type'||t.dataset.ct==='fullh'){t.blur();renderInspector()}}});
$('#p-sel').addEventListener('change',e=>{if(e.target.matches('[data-carpwheel]'))editSession=false});
/* ---- Push/Pull: the height in 3D, the depth on the plan ---- */
function carpPP(o){const id=o.id;if(is3D)return{key:'h:'+id,label:'Height',get:()=>{const q=byId(id);return q?Math.round(carpH(q)):0},set:v=>{const q=byId(id);if(q){q.h=Math.round(Math.max(10,Math.min(30000,v)));delete q.fullh}},ids:[id]};
  return{key:'cd:'+id,label:'Depth',get:()=>{const q=byId(id);return q?+q.d||0:0},set:v=>{const q=byId(id);if(q)carpDepth(q,Math.max(10,Math.min(5000,v)))},ids:[id]}}
/* ---- schedule: one line per type and size, by length and front area ---- */
function carpSched(){const g=new Map();S.objs.filter(isCarp).forEach(o=>{const H=Math.round(carpH(o)),z=Math.round(+o.z||0),k=[o.carp,r1(o.d),H,z,o.label||''].join('|');if(!g.has(k))g.set(k,{type:o.carp,name:o.label||o.name,d:r1(o.d),h:H,z,qty:0,len:0,area:0});const e=g.get(k);e.qty++;e.len+=o.w/1000;e.area+=o.w*H/1e6});
  const order=Object.keys(CARP_TYPES);return[...g.values()].sort((a,b)=>order.indexOf(a.type)-order.indexOf(b.type)||a.d-b.d||a.h-b.h)}
function carpSchedHTML(L){if(!L||!L.length)return'';return`<div class="sec">Carpentry</div><table class="sch"><thead><tr><th>Run</th><th style="text-align:right">Qty</th><th style="text-align:right">Length m</th><th style="text-align:right">Front m²</th></tr></thead><tbody>${L.map(c=>`<tr><td>${esc(c.name)}<br><span class="muted" style="font-size:11px">${fmt(c.d)} deep · ${fmt(c.h)} high${c.z?' · '+fmt(c.z)+' above floor':''}</span></td><td class="n">${c.qty}</td><td class="n">${c.len.toFixed(2)}</td><td class="n">${c.area.toFixed(2)}</td></tr>`).join('')}</tbody><tfoot><tr><td><b>Total</b></td><td class="n"><b>${L.reduce((a,c)=>a+c.qty,0)}</b></td><td class="n"><b>${L.reduce((a,c)=>a+c.len,0).toFixed(2)}</b></td><td class="n"><b>${L.reduce((a,c)=>a+c.area,0).toFixed(2)}</b></td></tr></tfoot></table>`}
/* ---- phone: Details is shut while drawing, so the type and the side are on a strip above the bottom bar ---- */
function carpStrip(){if(tool!=='carp'&&!carpStripEl)return;/* while a line is being drawn the walls bar (points, length, Done) has that place */const on=tool==='carp'&&PHONE()&&!(polyPts&&polyPts.length);
  if(on&&!carpStripEl){const el=carpStripEl=document.createElement('div');el.id='carpstrip';el.className='paintstrip';el.innerHTML='<select aria-label="Carpentry type" style="flex:1;min-width:0"></select><button class="btn sm" type="button" data-cs="side">Flip side</button><button class="btn sm" type="button" data-cs="done">Done</button>';$('#main').appendChild(el);
    el.addEventListener('change',e=>{if(e.target.tagName==='SELECT')carpToolSet('type',e.target.value)});el.addEventListener('click',e=>{const b=e.target.closest('[data-cs]');if(!b)return;if(b.dataset.cs==='side')carpFlipKey();else setTool('select')})}
  if(!carpStripEl)return;carpStripEl.hidden=!on;if(on){const s=carpStripEl.querySelector('select'),cur=carpType();if(s.dataset.cur!==cur||!s.options.length){s.innerHTML=carpTypeOpts(cur);s.dataset.cur=cur}}}
/* plan colours for the Carpentry category (kept out of the first page) */
{const st=document.createElement('style');st.textContent=':root{--c-carp:#c9aa80}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--c-carp:#8f7250}}:root[data-theme="dark"]{--c-carp:#8f7250}.cat-carp .b{fill:var(--c-carp)}';document.head.appendChild(st)}
/*@dev-only*/if(window.__osp)Object.assign(window.__osp,{carpMake:(p,t,f)=>carpMake(p,t,f),carpItem:(t,w,x,y,r)=>carpItem(t,w,x,y,r),carpH:o=>carpH(o),carpSpec:t=>carpSpec(t),carpTypes:()=>CARP_TYPES,carpSched:()=>carpSched(),carpFlip:o=>carpFlip(o),carpSide:()=>carpSide,isCarp:o=>isCarp(o)});/*@end-dev-only*/
