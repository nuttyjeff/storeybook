/* ================= 3D framing: Perspective and Top down show the whole plan ================= */
/* Two faults users saw (BACKLOG, 17 and 18 Dec 2026): 3D opened zoomed in on a corner of a room, and the walls of a room open to the soffit ran off
   the top. The camera stood at a fixed multiple of the plan's width, aimed at the floor, whatever the height of the walls, the shape of the window or
   the panels over it. Now it stands as near as it can with the whole box (plan, floor to wall top) inside the part of the view that nothing covers:
   between the open panels, under the 3D bar and above the tools. The direction it looks from is the one it always had. As SketchUp's Zoom Extents. */
/* what covers the 3D view, as the share of the half view left free each way from its middle: {l, r, t, b}, 1 is all of it */
function frameFree(){const box=$('#v3').getBoundingClientRect(),F={l:1,r:1,t:1,b:1};if(!(box.width>0&&box.height>0))return F;const cx=box.left+box.width/2,cy=box.top+box.height/2,hw=box.width/2,hh=box.height/2,
    at=e=>{if(!e||e.hidden)return null;const r=e.getBoundingClientRect();return r.width&&r.height&&r.right>box.left&&r.left<box.right&&r.bottom>box.top&&r.top<box.bottom?r:null};
  if(!PHONE()){const L=at($('#d-lib')),R=[at($('#d-insp')),at($('#ai-panel'))].filter(Boolean).sort((a,b)=>a.left-b.left)[0],D=at($('.dock'));if(L&&L.right<cx)F.l=(cx-L.right)/hw;if(R&&R.left>cx)F.r=(R.left-cx)/hw;if(D&&D.top>cy)F.b=(D.top-cy-(TOUCH?0:56))/hh}
  else{/* a phone: the buttons along the foot, and the map credit over them */const D=[at($('#mbar')),at($('#map-credit'))].filter(r=>r&&r.top>cy).sort((a,b)=>a.top-b.top)[0];if(D)F.b=(D.top-cy)/hh}
  const B=at($('#v3 .v3bar'));if(B&&B.bottom<cy)F.t=(cy-B.bottom)/hh;
  /* a view covered almost wholly is framed as if nothing covered it; the smaller side sets both, so the plan stays in the middle */Object.keys(F).forEach(k=>{if(!(F[k]>0.3))F[k]=1});F.l=F.r=Math.min(F.l,F.r);return F}
/* the box to frame, in 3D units, about the point looked at: half its width, height and depth */
function frameBox(){const h=T3.box;return h?{x:h[0]/2,y:h[1]/2,z:h[2]/2}:{x:T3.span/2,y:0,z:T3.span/2}}
/* stand the camera in direction dir (from the point looked at) as near as shows the whole box */
function frameFit(dir){const{THREE,camera,controls}=T3,C=controls.target,D=new THREE.Vector3(...dir).normalize(),r=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),D);if(r.lengthSq()<1e-6)r.set(1,0,0);r.normalize();const u=new THREE.Vector3().crossVectors(D,r),
    F=frameFree(),H=frameBox(),tv=Math.tan((camera.fov||45)*Math.PI/360),th=tv*(camera.aspect||1),m=0.94;let d=0;
  for(const i of[-1,1])for(const j of[-1,1])for(const k of[-1,1]){const p=new THREE.Vector3(i*H.x,j*H.y,k*H.z),x=p.dot(r),y=p.dot(u),z=p.dot(D);
    d=Math.max(d,z+Math.abs(x)/(th*(x<0?F.l:F.r)*m),z+Math.abs(y)/(tv*(y<0?F.b:F.t)*m))}
  d=Math.max(d,0.5);camera.position.copy(C).addScaledVector(D,d);return d}
/* something was added beside the plan while 3D is open (a room from a template): show it all once it is drawn */
function frameNext(){if(is3D&&T3&&!WALK.on){T3.framed=false;schedule3D()}}
/* name and value rows whose value may be long: side by side when they fit on one line, else the value on its own line under the name, never broken up
   in a narrow column (the conference room measurements) */
{const st=document.createElement('style');st.textContent='.kv-fit{display:block}.kv-fit>div{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 12px;padding:2px 0}.kv-fit dt{flex:0 1 auto}.kv-fit dd{flex:1 0 auto;max-width:100%;overflow-wrap:anywhere}';document.head.appendChild(st)}
