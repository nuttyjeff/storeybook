/* ================= walkthrough =================
   First person at eye height. W A S D or arrows move, mouse looks (click to capture it), Shift runs.
   Walls stop you, door openings let you through, furniture taller than 300 mm blocks you. C walks through walls. */
const WALK={dist:3200,on:false,yaw:0,pitch:0,pos:[0,0],keys:new Set(),last:0,collide:true,R:250,eye:1630,look:null,z:0,vz:0,map:null,third:false,height:1750};
/* the person marker used when picking the start: body circle and a view cone */
function walkerSVG(a){const r=Math.max(260,fs(10));
  return `<ellipse class="walk-body" cx="${a[0]}" cy="${a[1]+r*0.5}" rx="${r*1.2}" ry="${r*1.65}"/><circle class="walk-head" cx="${a[0]}" cy="${a[1]-r*1.1}" r="${r}"/>`}
function walkPickStart(){if(WALK.on)return;if(!S.objs.length&&!roofMode){toast('Draw a room first, then walk through it');return}if(roofMode)exitRoof();if(is3D)set3D(false);calib=null;detBox=false;underMove=false;setTool('select');walkPick=true;svg.style.cursor='crosshair';updateHint();render();toast((TOUCH?'Tap where you want to stand. Drag to face a direction.':'Click where you want to stand. Drag to face a direction.'))}
/* leaving the stand-here pick (Esc, the Walk button again, another plan tab) gives the plan back the cursor of the tool in use */
/* another view or tool chosen while Walk asks where to stand gives the walk up: the question stayed, and the next click on the plan walked off */function walkPickOff(){if(!walkPick)return;walkPickEnd();const t=$('#toast');if(t&&/where you want to stand/.test(t.textContent))t.hidden=true;updateHint();escSync()}
function walkPickEnd(){walkPick=false;hoverWalk=null;svg.style.cursor=tool==='pan'?'grab':(tool==='select'?'default':'crosshair')}
function walkStart(opt){
  /* the first Walk of a session, before any 3D view: the 3D library is still to load, so the walk starts when it is there (the spot was lost, and the 3D view opened instead; found 25 Dec 2026) */
  if(!T3&&!threeHere()){toast('Loading 3D…');ensureThree().then(()=>walkStart(opt),e=>threeNo(e,()=>walkStart(opt)));return}
  if(roofMode)exitRoof();if(!d3Ok('floor',()=>walkStart(opt)))return;if(!is3D)set3D(true);if(!T3||!is3D)return;const{camera,controls,THREE}=T3;
  let st=opt&&opt.pos?opt.pos.slice():null;const r=selList().find(o=>o.t==='room');if(!st&&r)st=centroid(r.pts);
  if(!st){const rooms=S.objs.filter(o=>o.t==='room'&&visible(o));const t=[controls.target.x/0.001,controls.target.z/0.001];const inR=rooms.find(o=>pointInPoly(t[0],t[1],o.pts));
    st=inR?t:(rooms.length?centroid(rooms.slice().sort((a,b)=>Math.abs(polyArea(b.pts))-Math.abs(polyArea(a.pts)))[0].pts):t)}
  const dir=new THREE.Vector3();camera.getWorldDirection(dir);
  WALK.on=true;WALK.gz=0;WALK.roof=false;WALK.joy=null;if(T3&&T3.controls)T3.controls.enabled=false;const jy=$('#joy');if(jy)jy.hidden=!TOUCH;try{build3D()}catch(e){}WALK.pos=[st[0],st[1]];WALK.yaw=opt&&opt.yaw!=null?opt.yaw:Math.atan2(-dir.x,-dir.z);WALK.pitch=0;WALK.z=0;WALK.vz=0;WALK.keys.clear();WALK.last=performance.now();
  controls.enabled=false;camera.fov=70;camera.near=0.05;camera.far=500;camera.updateProjectionMatrix();
  WALK.edgeSaid=null;sel.clear();renderInspector();build3D();walkResolve(WALK.pos);/* where one sees something (480-walk-see.js) */if(!opt||opt.yaw==null||opt.see)walkSee(!!opt&&!!opt.pos);walkOnFloor(WALK.pos);
  /* the message that asked where to stand has been answered */$('#toast').hidden=true;$('#walk-hud').hidden=false;$('#walk-map').hidden=false;$('#main').classList.add('walking');$('#v3-top').style.display='none';$('#v3-persp').style.display='none';$('#v3-pov').style.display='';$('#v3-pov').textContent=WALK.third?'1st person':'3rd person';walkWho();mapBuild();$('#v3-walk').classList.add('on');$('#v3-walk').textContent='Exit walk';$('#b-walk').classList.add('on');updateHint();walkHud();
}
function walkStop(silent){WALK.roof=false;drWalkEnd();
  WALK.on=false;WALK.keys.clear();WALK.joy=null;if(T3&&T3.controls)T3.controls.enabled=true;{const jy=$('#joy');if(jy)jy.hidden=true}if(document.pointerLockElement)document.exitPointerLock();
  $('#walk-hud').hidden=true;$('#walk-map').hidden=true;$('#main').classList.remove('walking');$('#walk-tip').hidden=true;$('#v3-top').style.display='';$('#v3-persp').style.display='';$('#v3-pov').style.display='none';walkWho();if(T3&&T3.avatar)T3.avatar.visible=false;$('#v3-walk').classList.remove('on');$('#v3-walk').textContent='Walk';$('#b-walk').classList.remove('on');
  if(T3&&!silent){T3.controls.enabled=true;T3.camera.fov=45;T3.camera.updateProjectionMatrix();build3D();frame3D('persp')}else if(T3){T3.controls.enabled=true;T3.camera.fov=45;T3.camera.updateProjectionMatrix()}
  updateHint();
}
function walkHud(){const h=$('#walk-hud');if(!h)return;const locked=!!document.pointerLockElement;
  if(TOUCH){const lift=liftHere();h.innerHTML='<b>Walkthrough</b> left stick to walk · drag the view to look · doors open as you walk up · tap one to open or shut it'+(lift?'<div class="row" style="justify-content:center;margin-top:6px;gap:8px"><button class="btn sm" type="button" data-lift="1">▲ Floor up</button><button class="btn sm" type="button" data-lift="-1">▼ Floor down</button></div>':'');WALK.hudLift=!!lift;return}
  h.innerHTML=`<b>Walkthrough</b> ${locked?'Move the mouse to look around':'Click the view to look with the mouse'} · <span class="kbd">W A S D</span> move · <span class="kbd">Shift</span> run · <span class="kbd">Space</span> jump · <span class="kbd">E</span>${locked?' or click':''} open or shut a door or lift · <span class="kbd">V</span> ${WALK.third?'first':'third'} person · <span class="kbd">C</span> walls ${WALK.collide?'solid':'walk-through'} · <span class="kbd">Esc</span> ${locked?'shows the cursor, again to exit':'exits'}`}
/* doors swing towards open or shut a little each frame */
function doorsAnimate(){if(!T3)return false;let moving=false;/* eased by the clock, not by the frame: a door takes the same time to swing on a slow graphics card as on a fast one (it used to move 18% of the way per frame, so at 3 frames a second a lift door took over six seconds and kept the view redrawing) */const now=performance.now(),dt=T3.doorMoving?Math.min(1000,Math.max(1,now-(T3.doorT||now))):16.7,K=1-Math.pow(0.82,dt/16.7);T3.doorT=now;Object.entries(T3.doorPiv).forEach(([id,piv])=>{const ds=T3.doorState[id];if(!ds)return;const tg=ds.open?Math.PI/2:0;if(Math.abs(ds.a-tg)<0.002)return;moving=true;ds.a+=(tg-ds.a)*K;if(Math.abs(ds.a-tg)<0.01)ds.a=tg;piv.forEach(q=>{if(q.mv)q.mv(ds.a/(Math.PI/2));else if(q.up)q.pv.position.y=q.up*ds.a/(Math.PI/2);else q.pv.rotation.y=-q.dir*ds.a})});
  Object.entries(T3.liftPiv).forEach(([id,lp])=>{const ds=T3.doorState[id];const tg=ds&&ds.open?1:0;if(ds&&ds.s==null)ds&&(ds.s=tg);const cur=ds?ds.s:0;if(Math.abs(cur-tg)<0.002)return;moving=true;const nv=cur+(tg-cur)*K,v=Math.abs(nv-tg)<0.01?tg:nv;if(ds)ds.s=v;lp.left.position.x=(lp.lx-v*lp.slide)*0.001;lp.right.position.x=(lp.rx+v*lp.slide)*0.001});T3.doorMoving=moving;return moving}
/* a shut door blocks the opening like a thin wall */
function doorCols(){const out=[];if(!T3)return out;S.objs.forEach(o=>{if(o.t!=='item'||!visible(o))return;
  if(/^door/.test(o.shape)){const ds=T3.doorState[o.id];let B=[-o.w/2,o.w/2];if(doorLeaf(o)){B=doorBlocks(o,ds);if(!B)return}else if(!ds||ds.open)return;const p=toW(o,[[B[0],0],[B[1],0]]);out.push({a:p[0],b:p[1],t:60});return}
  if(isCore(o)&&o.shape==='lift'){const ds=T3.doorState[o.id];if(ds&&ds.open)return;const t=200,hd=o.d/2,oh=Math.min(550,Math.max(60,(o.w-2*t-200)/2));const p=toW(o,[[-oh,hd-t/2],[oh,hd-t/2]]);out.push({a:p[0],b:p[1],t:60})}});return out}
/* the door you are looking at, within reach */
function walkTarget(){const f=[-Math.sin(WALK.yaw),-Math.cos(WALK.yaw)];let best=null;
  S.objs.forEach(o=>{if(o.t!=='item'||!(/^door/.test(o.shape)&&doorLeaf(o)!=='open'||o.shape==='lift')||!visible(o))return;/* a lift is reached at its doors, not its middle: measured from the middle, a deep lift car (2.5 m in generated buildings) was out of reach from the lobby */const at=o.shape==='lift'?toW(o,[[0,o.d/2-100]])[0]:[o.x,o.y];const dx=at[0]-WALK.pos[0],dy=at[1]-WALK.pos[1],d=Math.hypot(dx,dy);if(d>2200)return;const dot=d<1?1:(dx*f[0]+dy*f[1])/d;if(dot<0.4&&d>800)return;const sc=d*(1.7-dot);if(!best||sc<best.sc)best={o,sc}});return best?best.o:null}
function walkInteract(){const o=walkTarget();if(!o)return toast('Nothing to open within reach. Walk up to a door or lift and look at it.');const isLift=o.shape==='lift';
  let ds;if(isLift){ds=T3.doorState[o.id]||(T3.doorState[o.id]={open:false,s:0});ds.open=!ds.open}else ds=drPress(o);if(!ds.open)walkResolve(WALK.pos);
  if(isLift)toast(ds.open?'Lift doors opening':'Lift doors closing')}
/* keep the walker out of walls and furniture */
function walkResolve(p){
  if(!WALK.collide||!T3||!T3.cols)return p;const R=WALK.R;const cols=T3.cols.concat(doorCols());
  for(let it=0;it<3;it++)cols.forEach(c=>{
    if(c.poly){const P2=c.poly;const inside=pointInPoly(p[0],p[1],P2);let best=null;
      for(let i=0;i<P2.length;i++){const a=P2[i],b=P2[(i+1)%P2.length];const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1;let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L2;t=Math.max(0,Math.min(1,t));const q=[a[0]+t*dx,a[1]+t*dy],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(!best||d<best.d)best={d,q}}
      if(!best)return;if(inside||best.d<R){let nx=p[0]-best.q[0],ny=p[1]-best.q[1],L=Math.hypot(nx,ny);if(L<1e-6){nx=1;ny=0;L=1}if(inside){nx=-nx;ny=-ny}p[0]=best.q[0]+nx/L*R;p[1]=best.q[1]+ny/L*R}}
    else{const a=c.a,b=c.b,dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1;let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L2;t=Math.max(0,Math.min(1,t));const q=[a[0]+t*dx,a[1]+t*dy];const d=Math.hypot(p[0]-q[0],p[1]-q[1]),m=R+c.t/2;
      if(d<m){let nx=p[0]-q[0],ny=p[1]-q[1],L=Math.hypot(nx,ny);if(L<1e-6){nx=-dy;ny=dx;L=Math.hypot(nx,ny)||1}p[0]=q[0]+nx/L*m;p[1]=q[1]+ny/L*m}}});
  return p;
}
/* keep the follow camera on this side of the walls (only when walls are drawn full height) */
function camClear(tg,dir,dist){if(P.wall3d!=='full'||!T3.cols)return dist;const ax=tg[0],az=tg[2],bx=tg[0]-dir[0]*dist,bz=tg[2]-dir[2]*dist;let best=1;
  T3.cols.forEach(c=>{if(!c.a)return;const cx=c.a[0],cz=c.a[1],dx=c.b[0]-cx,dz=c.b[1]-cz,ex=bx-ax,ez=bz-az;const den=ex*dz-ez*dx;if(Math.abs(den)<1e-9)return;
    const t=((cx-ax)*dz-(cz-az)*dx)/den,u=((cx-ax)*ez-(cz-az)*ex)/den;if(t>0&&t<best&&u>=0&&u<=1)best=t});
  return best<1?Math.max(500,best*dist-300):dist}
function walkView(third,quiet){WALK.third=third!=null?third:!WALK.third;if(WALK.third&&WALK.dist<900)WALK.dist=quiet?1200:3200;$('#v3-pov').textContent=WALK.third?'1st person':'3rd person';walkWho();walkHud();/* the shadow comes and goes with the person */if(T3)T3.sh=true;
  if(!quiet)toast(WALK.third?(TOUCH?'Third person: drag the view to look around':'Third person: scroll to zoom, all the way in for first person'):'First person: eye height 1.63 m'+(TOUCH?'':' · scroll out for third person'))}
function walkZoom(dir){/* dir>0 zooms out */if(!WALK.third){if(dir>0)walkView(true,true);return}WALK.dist*=dir>0?1.15:1/1.15;if(WALK.dist<800){WALK.dist=800;walkView(false,true);return}WALK.dist=Math.min(6000,WALK.dist)}
$('#v3c').addEventListener('wheel',e=>{if(!WALK.on)return;e.preventDefault();walkZoom(e.deltaY>0?1:-1)},{passive:false});
/* ground under the walker: 0 on the floor, rising along a stair that goes up from this floor */
function stairLocal(c,p){const a=-(c.r||0)*Math.PI/180,dx=p[0]-c.x,dy=p[1]-c.y;return[dx*Math.cos(a)-dy*Math.sin(a),dx*Math.sin(a)+dy*Math.cos(a)]}
function stairGeo(c,ftf){const g0=100,fw=(c.w-g0)/2,Ld=Math.min(fw,c.d*0.4),R=c.d-Ld,n=Math.max(4,Math.round(ftf/170)),n1=Math.ceil(n/2),ri=ftf/n;return{g0,Ld,R,n1,n2:n-n1,ri,hw:c.w/2,hd:c.d/2}}
function stairH(c,q,ftf){const G=stairGeo(c,ftf);const[x,y]=q;if(Math.abs(x)>G.hw||Math.abs(y)>G.hd)return 0;
  if(y<-G.hd+G.Ld)return G.n1*G.ri;if(x<0)return Math.max(0,Math.min(1,(G.hd-y)/G.R))*G.n1*G.ri;return G.n1*G.ri+Math.max(0,Math.min(1,(y-(-G.hd+G.Ld))/G.R))*G.n2*G.ri}
function walkFloorInfo(){const b=S.bld;if(!b)return null;const i=b.levels.indexOf(bldLevel(S)),st=levelStack(b);return{b,i,ftf:st[i]?st[i].ftf:3950,/* the storey below */ftfB:i>0&&st[i-1]?st[i-1].ftf:0,stairs:S.objs.filter(o=>isCore(o)&&o.shape==='stair')}}
function walkLiftAt(p){const b=S.bld;if(!b)return null;for(const c of S.objs){if(!isCore(c)||c.shape!=='lift')continue;const q=stairLocal(c,p),t=200;if(Math.abs(q[0])<c.w/2-t&&Math.abs(q[1])<c.d/2-t)return c}return null}
function walkGround(p){if(WALK.roof)return 0;const F=walkFloorInfo();if(!F)return 0;let h=0;F.stairs.forEach(c=>{if(coreUp(F.b,c,F.i))h=Math.max(h,stairH(c,stairLocal(c,p),F.ftf))});
  if(F.b)S.objs.forEach(o=>{if(o.t==='room'&&o.raise>0&&pointInPoly(p[0],p[1],o.pts))h=Math.max(h,o.raise)});return h}
/* after a move: climb off the top of a stair onto the floor above, or step down into the stair from the floor below */
function walkStairs(prev,gz0){const F=walkFloorInfo();if(!F)return false;
  if(WALK.roof){for(const c of F.stairs){if(!coreUp(F.b,c,F.i))continue;const q0=stairLocal(c,prev),q1=stairLocal(c,WALK.pos),G=stairGeo(c,F.ftf);
      if(q1[0]>G.g0/2&&q1[0]<G.hw&&q0[1]>G.hd&&q1[1]<=G.hd){WALK.roof=false;build3D();WALK.gz=walkGround(WALK.pos);return true}}return false}
  for(const c of F.stairs){const q0=stairLocal(c,prev),q1=stairLocal(c,WALK.pos),G=stairGeo(c,F.ftf);const inX=x=>x>G.g0/2&&x<G.hw;
    if(coreUp(F.b,c,F.i)&&inX(q0[0])&&q0[1]<=G.hd&&q1[1]>G.hd&&gz0>F.ftf*0.7){const nx=F.b.levels[F.i+1];if(!nx){if(WALK.roof||c.roof===false)return false;WALK.roof=true;WALK.gz=0;build3D();notice('Roof',['You are on the roof.','Walk back into the stair housing to go down.']);return true}
      switchFloor(nx.id,true);WALK.gz=0;return true}
    const below=F.i>0&&coreUp(F.b,c,F.i-1);if(below&&inX(q1[0])&&q0[1]>G.hd&&q1[1]<=G.hd&&gz0<300){const pv=F.b.levels[F.i-1];switchFloor(pv.id,true);WALK.gz=walkGround(WALK.pos);return true}}return false}
function insideLift(o,p){const t=200,hw=o.w/2,hd=o.d/2,q=stairLocal(o,p);return Math.abs(q[0])<hw-t&&Math.abs(q[1])<hd-t}
function liftHere(){return S.bld?S.objs.find(o=>isCore(o)&&o.shape==='lift'&&insideLift(o,WALK.pos)):null}
function rideLift(dir){const b=S.bld;if(!b)return;const lift=liftHere();if(!lift)return toast(TOUCH?'Step inside a lift to change floor':'Step inside a lift, then use PageUp / PageDown to change floor');
  const[lo,hi]=coreRange(b,lift),i=b.levels.indexOf(bldLevel(S)),ni=i+dir;
  if(ni<lo||ni>hi)return toast(dir>0?'This lift stops here at the top':'This lift stops here at the bottom');
  const target=b.levels[ni];switchFloor(target.id,true);WALK.gz=walkGround(WALK.pos);WALK.z=0;WALK.vz=0;
  const ds=T3.doorState[lift.id]||(T3.doorState[lift.id]={open:false,s:0});ds.open=true;if(is3D&&T3)build3D();
  toast('Lift: '+(levelNames(b)[target.id]||target.id))}
/* on touch the lift buttons appear in the walk banner while you stand in a lift */
$('#walk-hud')&&$('#walk-hud').addEventListener('click',e=>{const b=e.target.closest('[data-lift]');if(!b)return;e.stopPropagation();rideLift(+b.dataset.lift);setTimeout(walkHud,50)});
function walkStep(){if(TOUCH&&WALK.on&&!!liftHere()!==!!WALK.hudLift)walkHud();
  const now=performance.now(),dt=Math.min(0.05,(now-WALK.last)/1000);WALK.last=now;const K=WALK.keys;
  if(K.has('arrowleft'))WALK.yaw+=1.8*dt;if(K.has('arrowright'))WALK.yaw-=1.8*dt;
  let f=0,r=0;if(K.has('w')||K.has('arrowup'))f++;if(K.has('s')||K.has('arrowdown'))f--;if(K.has('d'))r++;if(K.has('a'))r--;if(WALK.joy){f+=WALK.joy.f;r+=WALK.joy.r}
  if(f||r){T3.walkMoved=now;if(T3.fullDpr>1&&!T3.lowDpr&&T3.renderer){T3.lowDpr=true;T3.renderer.setPixelRatio(1)}
    const L=Math.hypot(f,r),fx=-Math.sin(WALK.yaw),fy=-Math.cos(WALK.yaw),rx=Math.cos(WALK.yaw),ry=-Math.sin(WALK.yaw),sp=walkPace(K.has('shift'),(fx*f+rx*r)/L,(fy*f+ry*r)/L)*dt*(WALK.joy&&!K.size?Math.min(1,L):1);
    const mx=(fx*f+rx*r)/L*sp,my=(fy*f+ry*r)/L*sp;/* a shut door on the way opens (494-doors.js) */drWalk(mx,my);const n=Math.max(1,Math.ceil(Math.hypot(mx,my)/(WALK.R/3)));
    for(let i=0;i<n;i++){const pp=WALK.pos.slice();WALK.pos[0]+=mx/n;WALK.pos[1]+=my/n;walkResolve(WALK.pos);
      const gz0=WALK.gz||0;if(walkStairs(pp,gz0))break;/* above the ground, the edge of the floor (480-walk-edge.js) */if(walkEdge(pp,WALK.pos))walkEdgeSay();
      /* a step up or down of more than a riser is a wall or a drop: walk back */const g=walkGround(WALK.pos);if(Math.abs(g-gz0)>320){WALK.pos=pp;break}WALK.gz=g}}
  else WALK.gz=walkGround(WALK.pos);
  {const inL=!!walkLiftAt(WALK.pos);if(inL&&!WALK.inLift)toast(TOUCH?'In the lift — tap ▲ Floor up or ▼ Floor down':'In the lift — PageUp / PageDown to change floor');WALK.inLift=inL}
  if(WALK.z>0||WALK.vz>0){WALK.vz-=9810*dt;WALK.z+=WALK.vz*dt;if(WALK.z<=0){WALK.z=0;WALK.vz=0}}
  const c=T3.camera,s=0.001;
  if(WALK.third){
    /* third person: a follow camera about 3.2 m behind and above the figure, pulled in when a wall is in the way */
    const yaw=WALK.yaw,pitch=Math.max(-1.1,Math.min(0.45,WALK.pitch));const gz=WALK.gz||0;const tg=[WALK.pos[0],1450+gz+WALK.z,WALK.pos[1]];
    const dir=[-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)];const dist=camClear(tg,dir,WALK.dist);
    c.position.set((tg[0]-dir[0]*dist)*s,Math.max(350+gz,tg[1]-dir[1]*dist+450)*s,(tg[2]-dir[2]*dist)*s);c.rotation.order='XYZ';c.lookAt(tg[0]*s,(tg[1]+100)*s,tg[2]*s);
    /* the person (480-walk-person.js): while it moves, its shadow moves with it */if(wfigStep(dt)){T3.last=now;T3.sh=true}
  }else{
    if(T3.avatar)T3.avatar.visible=false;c.position.set(WALK.pos[0]*s,(WALK.eye+(WALK.gz||0)+WALK.z)*s,WALK.pos[1]*s);
    /* point the camera where you are looking: turn (yaw) first, then tilt (pitch) */
    c.rotation.order='YXZ';c.rotation.set(WALK.pitch,WALK.yaw,0);
  }
  mapDraw();
  $('#coords').textContent=`${fmt(WALK.pos[0])}, ${fmt(WALK.pos[1])} mm`;
}
const WALK_CODES={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ArrowUp:'arrowup',ArrowDown:'arrowdown',ArrowLeft:'arrowleft',ArrowRight:'arrowright',ShiftLeft:'shift',ShiftRight:'shift'};
const walkKey=e=>WALK_CODES[e.code]||null;
const walkLook=(dx,dy)=>{if(Math.abs(dx)>200||Math.abs(dy)>200)return;WALK.yaw-=dx*0.0025;WALK.pitch=Math.max(-1.35,Math.min(1.35,WALK.pitch-dy*0.0025))};
$('#v3c').addEventListener('pointerdown',e=>{if(!WALK.on||e.button!==0)return;WALK.look=[e.clientX,e.clientY];if(!document.pointerLockElement){try{const pr=$('#v3c').requestPointerLock();if(pr&&pr.catch)pr.catch(()=>{WALK.noLock=true})}catch(err){WALK.noLock=true}}});
document.addEventListener('pointermove',e=>{if(!WALK.on)return;if(document.pointerLockElement===$('#v3c')){walkLook(e.movementX||0,e.movementY||0);return}if(!WALK.look)return;if(!e.buttons){WALK.look=null;return}walkLook(e.clientX-WALK.look[0],e.clientY-WALK.look[1]);WALK.look=[e.clientX,e.clientY]});
document.addEventListener('pointerup',()=>{WALK.look=null});
/* virtual joystick (touch): drag the knob to walk; a short tap on the view opens the door or lift in front of you */
{const jy=$('#joy');if(jy){const kn=jy.querySelector('.knob');let pid=null;const R=46;
  const setJ=(e)=>{const b=jy.getBoundingClientRect();let dx=e.clientX-(b.left+b.width/2),dy=e.clientY-(b.top+b.height/2);const L=Math.hypot(dx,dy)||1;if(L>R){dx=dx/L*R;dy=dy/L*R}kn.style.transform=`translate(${dx}px,${dy}px)`;WALK.joy={f:-dy/R,r:dx/R}};
  jy.addEventListener('pointerdown',e=>{pid=e.pointerId;capPtr(jy,pid);setJ(e);e.preventDefault()});
  jy.addEventListener('pointermove',e=>{if(e.pointerId===pid)setJ(e)});
  const end=e=>{if(e.pointerId!==pid)return;pid=null;WALK.joy=null;kn.style.transform=''};jy.addEventListener('pointerup',end);jy.addEventListener('pointercancel',end)}
 const c3=$('#v3c');let tapAt=null;c3.addEventListener('pointerdown',e=>{tapAt=(WALK.on&&e.pointerType==='touch')?[e.clientX,e.clientY,performance.now()]:null});
 c3.addEventListener('pointerup',e=>{if(tapAt&&WALK.on&&Math.hypot(e.clientX-tapAt[0],e.clientY-tapAt[1])<8&&performance.now()-tapAt[2]<350)walkInteract();tapAt=null})}
/* a mouse click does what E does, once the view has the mouse: the first click is the one that takes it. A turn of the head with the button down is no click */
{const c3=$('#v3c');let at=null;c3.addEventListener('pointerdown',e=>{at=WALK.on&&e.pointerType==='mouse'&&e.button===0&&(document.pointerLockElement===c3||WALK.noLock)?[WALK.yaw,WALK.pitch,e.timeStamp]:null});
 c3.addEventListener('pointerup',e=>{if(at&&WALK.on&&/* by the clock of the mouse: a slow picture between the two is no long press */e.timeStamp-at[2]<350&&Math.hypot(WALK.yaw-at[0],WALK.pitch-at[1])<0.04&&walkTarget())walkInteract();at=null})}
document.addEventListener('pointerlockchange',()=>{if(WALK.on)walkHud()});
window.addEventListener('blur',()=>{WALK.keys.clear();WALK.look=null});document.addEventListener('visibilitychange',()=>{WALK.keys.clear();WALK.look=null});
$('#v3-walk').addEventListener('click',()=>{WALK.on?walkStop():walkPickStart()});
$('#v3-pov').addEventListener('click',()=>walkView());
$('#b-walk').addEventListener('click',()=>{WALK.on?walkStop():walkPick?(walkPickEnd(),updateHint(),render()):walkPickStart()});
/* mini-map: the plan from above with you on it. Click it to jump there. */
/* the floor the small map was made for: another floor, or the roof, gets its own (a lift, a stair, the way on to the roof) */const walkMapOf=()=>(S.bld?S.bld.active:'')+'|'+!!WALK.roof;
function mapBuild(){const up=!!WALK.roof;
  const cv=$('#walk-map canvas');const dpr=Math.min(2,window.devicePixelRatio||1);const Wm=240,Hm=180;cv.width=Wm*dpr;cv.height=Hm*dpr;
  const objs=S.objs.filter(o=>visible(o)&&(o.t==='room'||!up&&(o.t==='wall'||o.t==='item')||isCore(o)));const pts=[];objs.forEach(o=>{const b=objBox(o);pts.push([b.x0,b.y0],[b.x1,b.y1])});pts.push(WALK.pos);
  const B=bboxPts(pts),pad=10,sc=Math.min((Wm-2*pad)/Math.max(1,B.x1-B.x0),(Hm-2*pad)/Math.max(1,B.y1-B.y0));
  const ox=pad+((Wm-2*pad)-(B.x1-B.x0)*sc)/2-B.x0*sc,oy=pad+((Hm-2*pad)-(B.y1-B.y0)*sc)/2-B.y0*sc;
  const base=document.createElement('canvas');base.width=cv.width;base.height=cv.height;const g=base.getContext('2d');g.scale(dpr,dpr);
  const css=v=>cssColor(v);g.fillStyle=css('--panel');g.fillRect(0,0,Wm,Hm);
  const path=(p,close)=>{g.beginPath();p.forEach((q,i)=>{const x=ox+q[0]*sc,y=oy+q[1]*sc;i?g.lineTo(x,y):g.moveTo(x,y)});if(close)g.closePath()};
  /* paths and paved areas lie under everything and are shown as ground */const flat=o=>o.t==='wall'&&isPaving(o);objs.filter(flat).forEach(o=>{pvLoops(o).forEach(q=>{path(q,true);g.fillStyle=pvFin(o).col;g.globalAlpha=.55;g.fill();g.globalAlpha=1})});
  objs.filter(o=>o.t==='room').forEach(o=>{path(o.pts,true);g.fillStyle=css('--room');g.globalAlpha=.5;g.fill();g.globalAlpha=1;if(!o.nowall&&!up){g.strokeStyle=css('--wall');g.lineWidth=Math.max(1,(P.wall||100)*sc);g.stroke()}});
  if(up)floorPlate().forEach(q=>{path(q,true);g.strokeStyle=css('--wall');g.lineWidth=1.2;g.stroke()});
  objs.filter(o=>o.t==='item'&&!isOpening(o)).forEach(o=>{path(toW(o,rectP(-o.w/2,-o.d/2,o.w/2,o.d/2)),true);g.strokeStyle=css('--muted');g.globalAlpha=.55;g.lineWidth=.6;g.stroke();g.globalAlpha=1});
  objs.filter(o=>o.t==='wall'&&!flat(o)).forEach(o=>{path(wallPathPts(o),o.closed);g.strokeStyle=css('--wall');g.lineWidth=Math.max(1.2,(o.th||100)*sc);g.lineCap='square';g.stroke()});
  WALK.map={of:walkMapOf(),base,sc,ox,oy,Wm,Hm,dpr};
}
function mapDraw(){if(WALK.map&&WALK.map.of!==walkMapOf())mapBuild();const M=WALK.map;if(!M)return;const cv=$('#walk-map canvas');const g=cv.getContext('2d');g.setTransform(1,0,0,1,0,0);g.drawImage(M.base,0,0);g.scale(M.dpr,M.dpr);
  const x=M.ox+WALK.pos[0]*M.sc,y=M.oy+WALK.pos[1]*M.sc;const col=cssColor('--danger'),ang=Math.atan2(-Math.cos(WALK.yaw),-Math.sin(WALK.yaw));
  /* facing cone */
  g.beginPath();g.moveTo(x,y);g.arc(x,y,30,ang-0.5,ang+0.5);g.closePath();g.fillStyle=cssColor('--accent');g.globalAlpha=.3;g.fill();g.globalAlpha=1;
  /* person dot */
  g.fillStyle=col;g.strokeStyle='#fff';g.lineWidth=1.5;g.beginPath();g.arc(x,y,5,0,Math.PI*2);g.fill();g.stroke()}
$('#walk-map').addEventListener('pointerdown',e=>{e.stopPropagation();if(WALK.on)mapDraw();const M=WALK.map;if(!M||!WALK.on)return;const r=e.currentTarget.querySelector('canvas').getBoundingClientRect();
  WALK.pos=[(e.clientX-r.left-M.ox)/M.sc,(e.clientY-r.top-M.oy)/M.sc];walkResolve(WALK.pos);walkOnFloor(WALK.pos)});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{render()});

