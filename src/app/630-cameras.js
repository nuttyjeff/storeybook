/* ================= cameras ================= */
/* what a camera can see on plan: rays across its field of view, each stopped by the first wall or column */
function cctvPoly(o,runs){runs=runs||wallRuns();const segs=runs.map(r=>[r.a,r.b]);
  S.objs.forEach(c=>{if(isCol(c)&&visible(c)){const q=toW(c,rectP(-c.w/2,-c.d/2,c.w/2,c.d/2));for(let i=0;i<4;i++)segs.push([q[i],q[(i+1)%4]])}});
  const R=o.range||15000,f=(o.fov||90)*Math.PI/180,a0=((o.r||0)+90)*Math.PI/180-f/2,n=Math.max(12,Math.round((o.fov||90)/1.5));const pts=[[o.x,o.y]];
  for(let i=0;i<=n;i++){const a=a0+f*i/n,dx=Math.cos(a),dy=Math.sin(a);let t=R;
    segs.forEach(([p,q])=>{const ex=q[0]-p[0],ey=q[1]-p[1],den=dx*ey-dy*ex;if(Math.abs(den)<1e-9)return;const wx=p[0]-o.x,wy=p[1]-o.y;const u=(wx*ey-wy*ex)/den,v=(wx*dy-wy*dx)/den;if(u>60&&u<t&&v>=0&&v<=1)t=u});
    pts.push([o.x+dx*t,o.y+dy*t])}
  return pts}
/* the camera's own picture: the 3D scene rendered from the lens. Past 100° it is a panorama: narrow strips of about 10°, all with the same
   vertical angle, so straight lines bend gently the way a wide lens shows them (two or three wide views side by side made a straight row of
   desks look broken at each seam, found on an iPad, 27 Nov 2026) */
let povT=null;function schedulePOV(){clearTimeout(povT);povT=setTimeout(renderPOV,120)}
function renderPOV(){const cv=$('#cctv-pov');if(!cv)return;const o=selList()[0];if(!isCCTV(o))return;const g2=cv.getContext('2d');
  const note=t=>{g2.fillStyle='#1b2026';g2.fillRect(0,0,cv.width,cv.height);g2.fillStyle='#c9d1d9';g2.font='13px sans-serif';g2.textAlign='center';g2.fillText(t,cv.width/2,cv.height/2)};
  if(bldView)return note('Open the floor in 2D or 3D to see the camera view');
  if(!is3D&&!(curTab&&curTab.d3yes)&&d3Over('floor'))return note('A very full floor: open it in 3D to see the camera view');
  if(!T3&&!(window.THREE&&window.THREE.OrbitControls)){note('Loading 3D…');ensureThree().then(()=>schedulePOV()).catch(()=>note('3D is not available here'));return}
  try{if(!T3)init3D()}catch(e){return note('3D is not available here')}
  const{THREE,renderer:R,scene,group}=T3,s=0.001;
  if(!is3D){const keep=P.wall3d;P.wall3d='full';T3.framed=true;build3D();P.wall3d=keep}
  const me=group.children.filter(c=>c.userData.id===o.id);me.forEach(c=>c.visible=false);
  const ceil=S.bld?lvVal(S.bld,bldLevel(S),'ceiling'):2800,y=(ceil-(o.drop||0)-(o.h||100)*0.6)*s;
  const cam=T3.povCam||(T3.povCam=new THREE.PerspectiveCamera(60,1.6,0.05,200));const fov=o.fov||90,k=fov>100?Math.ceil(fov/10):1,slice=fov/k,tilt=(o.tilt||0)*Math.PI/180,base=((o.r||0)+90)*Math.PI/180;
  /* above the walls the camera would see the empty background (black in dark mode, a bar across the top of the picture): it sees a ceiling colour instead */const bg0=scene.background;scene.background=new THREE.Color(isDark()?'#3a4048':'#eef0f2');
  const sz=R.getSize(new THREE.Vector2()),pr=R.getPixelRatio();const W=cv.width,H=cv.height;R.setPixelRatio(1);R.setSize(W,H,false);R.setScissorTest(true);
  for(let i=0;i<k;i++){const x0=Math.floor(i*W/k),w=Math.floor((i+1)*W/k)-x0;R.setViewport(x0,0,w,H);R.setScissor(x0,0,w,H);
    if(k===1){cam.aspect=w/H;cam.fov=2*Math.atan(Math.tan(slice*Math.PI/360)/cam.aspect)*180/Math.PI}else{const V=Math.min(100,fov*H/W);cam.fov=V;cam.aspect=Math.tan(slice*Math.PI/360)/Math.tan(V*Math.PI/360)}cam.updateProjectionMatrix();
    const a=base+(-fov/2+slice*(i+0.5))*Math.PI/180;cam.position.set(o.x*s,y,o.y*s);cam.up.set(0,1,0);cam.lookAt(o.x*s+Math.cos(a)*Math.cos(tilt),y-Math.sin(tilt),o.y*s+Math.sin(a)*Math.cos(tilt));R.render(scene,cam)}
  R.setScissorTest(false);g2.drawImage(R.domElement,0,0,W,H,0,0,W,H);
  scene.background=bg0;me.forEach(c=>c.visible=true);R.setPixelRatio(pr);R.setViewport(0,0,sz.x,sz.y);if(is3D)size3D();else R.setSize(sz.x,sz.y,false);
  g2.fillStyle='rgba(0,0,0,.55)';g2.fillRect(0,H-22,W,22);g2.fillStyle='#fff';g2.font='12px sans-serif';g2.textAlign='left';g2.fillText(`${o.label||o.name} · ${Math.round(fov)}° · tilt ${Math.round(o.tilt||0)}°${k>1?' · panorama':''}`,8,H-7);
}

