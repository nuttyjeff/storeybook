/* ================= floors and furniture that look like what they are: finishes, contact shadows and room light =================
   - A room's floor can have a finish: carpet, stone, tiles, timber, concrete, grass or crazy paving, chosen in the Selection panel (o.fin). It is a small grey picture laid
     over the floor's own colour at true size (one tile is 600 mm), so painting a floor still gives that colour. A room without one is plain, as every plan drawn before was.
   - The plan's furniture and walls darken the floor where they meet it: one flat mesh for the whole floor, one draw call.
   - The room light of the 3D view and of Walk.
   The pictures are drawn once here (nothing is fetched) and kept from one build to the next. Looks only: no product, and nothing here is measured or priced. */
const FIN_KINDS=[['','Plain'],['carpet','Carpet'],['stone','Stone'],['tile','Tiles, 600 mm'],['wood','Timber boards'],['conc','Concrete'],['grass','Grass'],['crazy','Crazy paving']];
const finOk=v=>FIN_KINDS.some(k=>k[0]&&k[0]===v);
const finOf=o=>finOk(o.fin)?o.fin:'plain';
/* the pictures: grey, near white, so a floor's colour stays what was chosen. [side in metres, the drawing] */
const FIN_TEX={};
function finCanvas(kind){const c=document.createElement('canvas'),n=256;c.width=c.height=n;const x=c.getContext('2d');let sd=kind.length*7919+kind.charCodeAt(0);const R=()=>(sd=(sd*16807)%2147483647)/2147483647,g=(v,a,b,w,h)=>{x.fillStyle=typeof v==='string'?v:`rgb(${v},${v},${v})`;x.fillRect(a,b,w,h)},px=(i,j)=>[(i+n)%n,(j+n)%n];
  if(kind==='carpet'){/* tiles laid quarter-turned: each square's pile runs the other way */g(238,0,0,n,n);for(let q=0;q<4;q++){const X=(q%2)*128,Y=(q>>1)*128,h=q===0||q===3;g(h?'rgba(255,255,255,.05)':'rgba(0,0,0,.025)',X,Y,128,128);for(let i=0;i<2600;i++){const v=R()<0.5?'rgba(0,0,0,.05)':'rgba(255,255,255,.10)',a=X+R()*124,b=Y+R()*124;h?g(v,a,b,4,1):g(v,a,b,1,4)}}}
  else if(kind==='stone'){/* slabs 1,200 with a fine joint, soft clouds and flecks */g(244,0,0,n,n);for(let i=0;i<70;i++){const X=R()*n,Y=R()*n,r=14+R()*40,q=x.createRadialGradient(X,Y,0,X,Y,r);q.addColorStop(0,`rgba(90,85,75,${0.022*R()})`);q.addColorStop(1,'rgba(90,85,75,0)');x.fillStyle=q;x.fillRect(X-r,Y-r,2*r,2*r)}for(let i=0;i<1500;i++)g(R()<0.6?'rgba(70,65,60,.13)':'rgba(255,255,255,.5)',R()*n,R()*n,1+R()*1.6,1+R()*1.6);g('rgba(60,58,54,.30)',0,0,n,1.4);g('rgba(60,58,54,.30)',0,0,1.4,n)}
  else if(kind==='tile'){g(247,0,0,n,n);for(let q=0;q<4;q++)g(`rgba(80,90,95,${0.02+R()*0.04})`,(q%2)*128,(q>>1)*128,128,128);[0,128].forEach(k=>{g('rgba(70,78,82,.38)',0,k,n,3);g('rgba(70,78,82,.38)',k,0,3,n)})}
  else if(kind==='wood'||kind==='grain'){const nb=kind==='wood'?8:1,bh=n/nb;g(240,0,0,n,n);for(let i=0;i<nb;i++){const off=R()*n;if(nb>1)g(`rgba(70,45,20,${R()*0.13})`,0,i*bh,n,bh);for(let k=0;k<(nb>1?16:90);k++)g(`rgba(80,50,20,${0.03+R()*0.09})`,0,i*bh+R()*bh,n,0.6+R()*1.6);if(nb>1){g('rgba(50,32,15,.40)',0,i*bh,n,1.4);g('rgba(50,32,15,.36)',off,i*bh,1.6,bh)}}}
  else if(kind==='conc'){g(240,0,0,n,n);for(let i=0;i<500;i++)g(`rgba(80,80,80,${R()*0.045})`,R()*n,R()*n,4+R()*22,4+R()*22)}
  else if(kind==='grass'){g(222,0,0,n,n);for(let i=0;i<9000;i++){const v=135+Math.round(R()*120);g(`rgba(${v},${v},${v},.55)`,R()*n,R()*n,1.5,3+R()*3)}}
  else if(kind==='crazy'){/* broken slabs: each point belongs to its nearest seed, and a line is drawn where two seeds are as near */const m=7,S0=[];for(let i=0;i<m;i++)for(let j=0;j<m;j++)S0.push([(i+0.15+R()*0.7)*n/m,(j+0.15+R()*0.7)*n/m,196+Math.round(R()*56)]);const I=x.createImageData(n,n);for(let Y=0;Y<n;Y++)for(let X=0;X<n;X++){let a=1e9,b=1e9,v=0;for(const s of S0){let dx=Math.abs(s[0]-X),dy=Math.abs(s[1]-Y);if(dx>n/2)dx=n-dx;if(dy>n/2)dy=n-dy;const d=dx*dx+dy*dy;if(d<a){b=a;a=d;v=s[2]}else if(d<b)b=d}const e=Math.sqrt(b)-Math.sqrt(a);if(e<2.6)v=118;v+=Math.round((R()-0.5)*14);const k=(Y*n+X)*4;I.data[k]=I.data[k+1]=I.data[k+2]=v;I.data[k+3]=255}x.putImageData(I,0,0)}
  else if(kind==='rug'){/* a patchwork of squares and diamonds */const m=8,q=n/m;for(let i=0;i<m;i++)for(let j=0;j<m;j++){const v=[250,214,176,232,150][Math.floor(R()*5)];g(v,i*q,j*q,q,q);x.fillStyle=`rgba(${R()<0.5?'255,255,255':'30,40,50'},${0.15+R()*0.3})`;x.beginPath();if(R()<0.5){x.moveTo((i+0.5)*q,j*q+3);x.lineTo((i+1)*q-3,(j+0.5)*q);x.lineTo((i+0.5)*q,(j+1)*q-3);x.lineTo(i*q+3,(j+0.5)*q)}else{x.moveTo(i*q,j*q);x.lineTo((i+1)*q,j*q);x.lineTo(i*q,(j+1)*q)}x.fill()}}
  return c}
const FIN_SIZE={carpet:1.2,stone:1.2,tile:1.2,wood:1.2,grain:1,conc:4,grass:1.6,crazy:3,rug:2};
function finTex(kind){let t=FIN_TEX[kind];if(t)return t;const T=window.THREE,k=1/(FIN_SIZE[kind]||1);t=FIN_TEX[kind]=new T.CanvasTexture(finCanvas(kind));t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(k,k);t.encoding=T.sRGBEncoding;if(T3&&T3.renderer)t.anisotropy=Math.min(T3.lowGPU?2:8,T3.renderer.capabilities.getMaxAnisotropy());/* kept from one build to the next (build3D lets every other picture go) */t.__keep=true;return t}
/* the same material with a picture over its colour, made once a build. m: a material of build3D's own cache */
const FIN_MAT=new WeakMap();
function finMat(m,kind){/* the Building view shows the outside: its furniture stays plain */if(bldView&&kind==='grain')return m;let by=FIN_MAT.get(m);if(!by)FIN_MAT.set(m,by={});let q=by[kind];if(!q){q=by[kind]=m.clone();q.map=finTex(kind);q.userData=Object.assign({},m.userData)}return q}
function finFloor(o,m){const k=finOf(o);return k==='plain'?m:finMat(m,k)}
/* ---- in the Selection panel, under the floor's colour ---- */
const finRow=o=>`<div class="fld"><label>Floor finish<select data-fin="1">${FIN_KINDS.map(([k,n])=>`<option value="${k}"${(finOk(o.fin)?o.fin:'')===k?' selected':''}>${esc(n)}</option>`).join('')}</select></label><span></span></div>`;
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||!t.dataset.fin)return;const l=selList().filter(o=>o.t==='room');if(!l.length)return;checkpoint();l.forEach(o=>{if(t.value)o.fin=t.value;else delete o.fin});markDirty();render()});

/* ---- where things meet the floor ----
   A soft dark edge along the foot of every wall and under every piece that stands on the floor. One picture holds both: a blurred box (left) and a fade (right) */
let SOFT_TEX=null;
function softTex(){if(SOFT_TEX)return SOFT_TEX;const T=window.THREE,c=document.createElement('canvas');c.width=128;c.height=64;const x=c.getContext('2d'),I=x.createImageData(128,64),e=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
  for(let j=0;j<64;j++)for(let i=0;i<128;i++){let a;if(i<64){const f=q=>e((q+0.5)/16)*e((63.5-q)/16);a=0.30*f(i)*f(j)}else a=0.26*Math.pow(1-(j+0.5)/64,2);I.data[(j*128+i)*4+3]=Math.round(a*255)}x.putImageData(I,0,0);
  SOFT_TEX=new T.CanvasTexture(c);SOFT_TEX.__keep=true;SOFT_TEX.generateMipmaps=false;SOFT_TEX.minFilter=T.LinearFilter;return SOFT_TEX}
function softFloor(group,walls){const T=window.THREE,p=[],u=[],y=0.0165,s=0.001,quad=(a,b,c,d,U)=>{[a,b,c,a,c,d].forEach(q=>p.push(q[0]*s,y,q[1]*s));[0,1,2,0,2,3].forEach(i=>u.push(U[i][0],U[i][1]))};
  /* pictures are stored top row first: v 1 is the dark end of the fade */const W=[[0.53,0.99],[0.97,0.99],[0.97,0.02],[0.53,0.02]],B=[[0.004,0.01],[0.496,0.01],[0.496,0.99],[0.004,0.99]];
  walls.forEach(w=>{const a=w.a,b=w.b,L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<200)return;const nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,h=(w.t||100)/2-5,F=520;[1,-1].forEach(k=>{const q=(e,r)=>[e[0]+nx*k*r,e[1]+ny*k*r];k>0?quad(q(a,h),q(b,h),q(b,F),q(a,F),W):quad(q(b,h),q(a,h),q(a,F),q(b,F),W)})});
  S.objs.forEach(o=>{if(o.t!=='item'||!visible(o)||isOpening(o)||isCeil(o)||isDev(o)||isRiser(o)||isBeam(o)||isCore(o)||(+o.z||0)>40||o.mount==='wall'||(o.h||750)<60&&!isCol(o)||/^x(pave|roof|step|patio|bed|fern|cafe)$/.test(o.shape))return;const m=Math.min(190,60+(o.h||750)*0.14),hw=o.w/2+m,hd=o.d/2+m,q=toW(o,rectP(-hw,-hd,hw,hd));quad(q[0],q[1],q[2],q[3],B)});
  if(!p.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
  const m=new T.Mesh(g,new T.MeshBasicMaterial({map:softTex(),color:0x000000,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-75}));m.renderOrder=1;m.userData.soft=true;/* never what a click lands on */m.raycast=()=>{};group.add(m)}
/* the room light of the 3D view and of Walk. A floor in full light used to come out 1.34 times as bright as its colour, so anything paler than a mid grey burnt to
   white with no edge or shadow left in it. Now full light is 0.93 of the colour: a white desk is an off-white surface and shadows show on it. Walls get their light back from
   the floor (gnd, the colour of the light from below), as in a real room. The grass round the building is outside and keeps its brightness (grass: old light / new light).
   The Building view and the sun study keep the light they had */
const ROOM_LIGHT={dir:0.44,hemi:0.59,gnd:0xdce2ea,grass:1.44};
function roomLight(on){const{dir,hemi}=T3;dir.intensity=on?ROOM_LIGHT.dir:0.7;hemi.intensity=on?ROOM_LIGHT.hemi:0.8;roomBounce(on)}
/* the light from below and the grass, also put back when the sun study takes over */
function roomBounce(on){T3.hemi.groundColor.setHex(on?ROOM_LIGHT.gnd:0x6f7884);T3.group.children.forEach(m=>{if(!m.userData.ground||!m.material)return;const u=m.userData;if(!u.c0){u.c0=m.material.color.clone();m.material=m.material.clone()}m.material.color.copy(u.c0);if(on)m.material.color.multiplyScalar(ROOM_LIGHT.grass)})}
