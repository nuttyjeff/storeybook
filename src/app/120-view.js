/* ================= view ================= */
const svg=$('#plan');
const V={x:-2000,y:-2000,k:0.04};
let W=800,H=600;
/* hidden behind the 3D and Building views the plan has no size: the last real one is kept, or a floor fitted meanwhile comes out very small */
function resize(){const r=svg.getBoundingClientRect();if(r.width&&r.height){W=r.width;H=r.height}else if(!W||!H){W=800;H=600}applyView()}
function applyView(){if(typeof rotChip!=='undefined'&&rotChip&&!rotChip.hidden)rotChipHide();svg.setAttribute('viewBox',`${V.x} ${V.y} ${W/V.k} ${H/V.k}`);$('#z-val').textContent=Math.round(V.k/0.04*100)+'%'}
/* ---- north: one angle per plan, clockwise from screen-up; the arrow widget, the Building tab, the Sun bar and the PNG export all read it ---- */
function setNorth(v,opts={}){if(!isFinite(+v))return;v=((Math.round(+v||0)%360)+360)%360;if(v===num(S.north,0)&&!opts.force)return;if(!opts.quiet)checkpoint();S.north=v;markDirty();drawNorth();if(SUN.on&&typeof applySun==='function')applySun();if(!opts.quiet)toast(v===0?'North is up':`North is ${v}° clockwise from up`)}
/* in 3D the arrow turns with the camera: project the plan's up direction to the screen and add the plan's north angle */
function northScreenAngle(){if(!is3D||!T3||!T3.camera)return 0;/* in Walk it is the way you face: the point the 3D view turned round may lie behind you */if(WALK.on)return WALK.yaw*180/Math.PI;const {camera,controls}=T3;const a=controls.target.clone(),b=a.clone();b.z-=1;a.project(camera);b.project(camera);const dx=b.x-a.x,dy=-(b.y-a.y);if(Math.abs(dx)+Math.abs(dy)<1e-6)return 0;return Math.atan2(dx,-dy)*180/Math.PI}
/* the dock grew with the SketchUp tools: whatever sits in the bottom right corner (Measurements box, coordinates, the 2D / 3D button, the Push/Pull value box) moves up above it when the window is too narrow for both, so nothing ends up under the dock */
const dockNat=new Map();let dockKey='';
function dockClear(){const d=$('.dock'),m=$('#main');if(!d||!m)return;const r=d.getBoundingClientRect(),mr=m.getBoundingClientRect(),dt=mr.bottom-r.top,key=innerWidth+'x'+innerHeight;/* messages sit above the dock, however many rows it has */m.style.setProperty('--dockh',Math.max(0,Math.round(dt))+'px');if(key!==dockKey){dockKey=key;dockNat.clear()}
  /* where each sits by its own style sheet rule: measured once per window size, with anything set here taken off first */
  const nat=e=>{if(!e)return null;const c=getComputedStyle(e);if(c.display==='none'||c.visibility==='hidden')return null;let n=dockNat.get(e);if(!n){const b0=e.style.bottom,r0=e.style.right;e.style.bottom='';e.style.right='';const b=e.getBoundingClientRect();e.style.bottom=b0;e.style.right=r0;if(!b.width)return null;n={b:mr.bottom-b.bottom,h:b.height,gap:mr.right-b.right};dockNat.set(e,n)}const w=e.getBoundingClientRect().width;return{b:n.b,h:n.h,l:mr.right-n.gap-w,r:mr.right-n.gap}};
  const under=n=>r.width>0&&n.r>r.left&&n.l<r.right&&n.b<dt&&n.b+n.h>mr.bottom-r.bottom,put=(e,b,rt)=>{if(e.style.bottom!==b)e.style.bottom=b;if(e.style.right!==rt)e.style.right=rt};
  const dw=$('.drawer.right'),q=dw&&!dw.hidden?dw.getBoundingClientRect():null,side=q&&q.width>0&&q.bottom>r.top-60?Math.round(mr.right-q.left+8)+'px':'';const col=[],scol=[];/* what already stands in the corner, and beside the drawer, bottom to top */
  /* bars that come and go near the corner (the walls line's bar, the Done chip, Select several, the sun bar) are obstacles too: nothing is lifted onto them */
  for(const q of ['#polybar','#esc','#multibar','#sun-bar','#pstrip','#hint']){const e=$(q);if(!e||e.hidden)continue;const b=e.getBoundingClientRect();if(!b.width||!b.height)continue;const c=[mr.bottom-b.bottom,mr.bottom-b.top];if(b.right>mr.right-260)col.push(c);if(q&&dw&&!dw.hidden){const qq=dw.getBoundingClientRect();if(b.right>qq.left-260&&b.left<qq.left)scol.push(c)}}const stack=(c,b,h)=>{c.sort((x,y)=>x[0]-y[0]).forEach(k=>{if(b<k[1]&&b+h>k[0])b=k[1]+8});c.push([b,b+h]);return b};
  /* the readout goes above the dock; with Details open it stands left of that drawer, not behind it */
  [$('#vcb'),$('.coords')].forEach(e=>{const n=nat(e);if(!n)return;if(under(n))put(e,Math.round(stack(side?scol:col,dt+8,n.h))+'px',side);else{put(e,'','');col.push([n.b,n.b+n.h])}});
  /* the view button and the value box keep their own place unless the dock or the readout is in it; then they stack upward */
  [$('#b-view'),$('#su-chip')].forEach(e=>{const n=nat(e);if(!n)return;const u=under(n),sd=u&&side?side:'',b=stack(sd?scol:col,u?dt+8:n.b,n.h);put(e,!sd&&Math.abs(b-n.b)<1?'':Math.round(b)+'px',sd)})}
function drawNorth(){try{dockClear()}catch(e){}const n=num(S.north,0)+northScreenAngle();const w=$('#north');if(w){/* desktop: sit just left of the toolbar dock, whatever its width */if(!PHONE()){const d=$('.dock');if(d){const r=d.getBoundingClientRect(),m=$('#main').getBoundingClientRect();if(r.width){const room=r.left-m.left-w.offsetWidth-14;/* no room beside the dock (a narrow window, or the longer SketchUp dock): sit above it and clear of an open Library drawer, never under either */let L=Math.max(8,room);if(room<8){const dl=$('.drawer.left'),q=dl&&!dl.hidden?dl.getBoundingClientRect():null;if(q&&q.width&&q.bottom>r.top-8-w.offsetHeight)L=Math.round(q.right-m.left+8)}w.style.left=L+'px';w.style.bottom=room<8?Math.round(m.bottom-r.top+8)+'px':''}}}else{w.style.left='';w.style.bottom=''}w.style.setProperty('--n',n+'deg');w.title=is3D?`North · ${num(S.north,0)}° clockwise from plan-up · turns with the camera · drag to rotate, double-click to set north up`:`North · ${num(S.north,0)}° clockwise from up · drag to rotate, double-click to set north up`;w.querySelector('.nv').textContent=num(S.north,0)+'°';w.setAttribute('aria-valuenow',num(S.north,0));w.setAttribute('aria-valuetext',num(S.north,0)+' degrees clockwise from up')}
  const a=$('#bld-north');if(a&&document.activeElement!==a)a.value=+num(S.north,0).toFixed(1);/* the Sun bar shows plan north, as the Floors panel does: it showed the camera's angle with 15 decimals, and editing that set north wrongly (audit U10) */const b=$('#sun-north');if(b&&document.activeElement!==b)b.value=+num(S.north,0).toFixed(1)}
function northSVG(cx,cy,r,n){/* arrow for exports, in world units */
  return `<g transform="translate(${cx} ${cy}) rotate(${n})" font-family="Inter,Arial,sans-serif"><circle r="${r}" fill="none" stroke="#1d2a38" stroke-width="${r*0.06}"/><path d="M0 ${-r*0.82} L${r*0.26} ${r*0.3} L0 ${r*0.1} L${-r*0.26} ${r*0.3} Z" fill="#1d2a38"/><text y="${-r*0.95}" text-anchor="middle" font-size="${r*0.5}" font-weight="700" fill="#1d2a38">N</text></g>`}
(function(){const w=$('#north');if(!w)return;let drag=null;
  const ang=e=>{const r=w.getBoundingClientRect();return Math.atan2(e.clientX-(r.left+r.width/2),-(e.clientY-(r.top+r.height/2)))*180/Math.PI};
  w.addEventListener('pointerdown',e=>{/* works in 2D and 3D: the drag turns north by the same angle the finger turns round the arrow, whatever way the camera faces */e.stopPropagation();if(e.button!==0&&e.pointerType==='mouse')return;drag={a0:ang(e),n0:num(S.north,0),moved:false};capPtr(w,e.pointerId);e.preventDefault()});
  w.addEventListener('pointermove',e=>{if(!drag)return;const d=ang(e)-drag.a0;if(Math.abs(d)>2)drag.moved=true;if(drag.moved){const v=Math.round((drag.n0+d)/5)*5,nv=((v%360)+360)%360;if(nv!==S.north){S.north=nv;drawNorth();/* 3D: shadows follow while dragging */if(is3D&&SUN.on&&!drag.raf)drag.raf=requestAnimationFrame(()=>{if(drag)drag.raf=0;try{applySun()}catch(e){}})}}});
  const end=e=>{if(!drag)return;const m=drag.moved,n0=drag.n0;drag=null;if(m){const nv=S.north;S.north=n0;checkpoint();S.north=nv;markDirty();if(SUN.on)applySun();toast(num(S.north,0)===0?'North is up':`North is ${S.north}° clockwise from up`)}};
  w.addEventListener('pointerup',end);w.addEventListener('pointercancel',end);
  w.addEventListener('dblclick',()=>setNorth(0));})();
function toWorld(ev){const r=svg.getBoundingClientRect();return[V.x+(ev.clientX-r.left)/V.k,V.y+(ev.clientY-r.top)/V.k]}
function zoomAt(f,sx,sy){/* 0.0002 shows about 7 km across a desktop screen (was 700 m, too little for a 70,000 m² floor) */const nk=Math.max(0.0002,Math.min(2,V.k*f));const wx=V.x+sx/V.k,wy=V.y+sy/V.k;V.k=nk;V.x=wx-sx/nk;V.y=wy-sy/nk;applyView();render()}
function fit(){if(typeof SU!=='undefined'&&SU)suPushView();if(typeof TUT!=='undefined'&&TUT&&TUT.on)TUT.f.fit=1;
  const pts=[];S.objs.forEach(o=>{if(lookFar(o))return;const b=objBox(o);pts.push([b.x0,b.y0],[b.x1,b.y1])});
  if(S.underlay&&S.underlay.src&&S.underlay.visible!==false&&!(S.underlay.map&&pts.length)){const u=S.underlay;pts.push([u.x,u.y],[u.x+u.w*u.mpp,u.y+u.h*u.mpp])}
  {const g=typeof gridBox==='function'?gridBox():null;if(g&&pts.length)pts.push([g.x0,g.y0],[g.x1,g.y1])}
  if(!pts.length){V.k=0.04;V.x=-2000;V.y=-2000;applyView();render();return}
  /* clear of the panels, and of the assistant's window while its answer waits as a preview */const b=bboxPts(pts),ai=typeof aiWinPad==='function'&&aiWinPad()||{},padL=Math.max(P.lib&&!PHONE()?310:20,ai.l||0),padR=Math.max(P.insp&&!PHONE()?330:20,ai.r||0),padT=60,padB=100;
  const aw=Math.max(100,W-padL-padR),ah=Math.max(100,H-padT-padB);
  V.k=Math.min(aw/Math.max(1,b.x1-b.x0),ah/Math.max(1,b.y1-b.y0),1);
  V.x=b.x0-(padL+(aw-(b.x1-b.x0)*V.k)/2)/V.k;V.y=b.y0-(padT+(ah-(b.y1-b.y0)*V.k)/2)/V.k;applyView();render();
}

/* zoom to one box, keeping it clear of the drawers and the AI panel */
function fitBox(b){if(typeof SU!=='undefined'&&SU)suPushView();const ai=$('#ai-panel')&&!$('#ai-panel').hidden&&!PHONE()?420:0,padL=(P.lib&&!PHONE()?310:20),padR=Math.max(P.insp&&!PHONE()?330:20,ai),padT=70,padB=110,aw=Math.max(100,W-padL-padR),ah=Math.max(100,H-padT-padB);V.k=Math.min(aw/Math.max(1,b.x1-b.x0),ah/Math.max(1,b.y1-b.y0),1);V.x=b.x0-(padL+(aw-(b.x1-b.x0)*V.k)/2)/V.k;V.y=b.y0-(padT+(ah-(b.y1-b.y0)*V.k)/2)/V.k;applyView();render()}
function centerOn(px,py){V.x=px-(W/2)/V.k;V.y=py-(H/2)/V.k;applyView();render()}
