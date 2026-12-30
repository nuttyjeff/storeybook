/* ================= 3D framing: Perspective and Top down show the whole plan ================= */
/* Two faults users saw (BACKLOG, 17 and 18 Dec 2026): 3D opened zoomed in on a corner of a room, and the walls of a room open to the soffit ran off
   the top. The camera stood at a fixed multiple of the plan's width, aimed at the floor, whatever the height of the walls, the shape of the window or
   the panels over it. Now it stands as near as it can with the whole box (plan, floor to wall top) inside the part of the view that nothing covers:
   between the open panels, under the 3D bar and above the tools. The direction it looks from is the one it always had. As SketchUp's Zoom Extents. */
/* what covers the 3D view, as the share of the half view left free each way from its middle: {l, r, t, b}, 1 is all of it */
function frameFree(){/* the Accept bar first in its place (499) */try{uxClear()}catch(e){}const box=$('#v3').getBoundingClientRect(),F={l:1,r:1,t:1,b:1};if(!(box.width>0&&box.height>0))return F;const cx=box.left+box.width/2,cy=box.top+box.height/2,hw=box.width/2,hh=box.height/2,
    at=e=>{if(!e||e.hidden)return null;const r=e.getBoundingClientRect();return r.width&&r.height&&r.right>box.left&&r.left<box.right&&r.bottom>box.top&&r.top<box.bottom?r:null};
  if(!PHONE()){const L=at($('#d-lib')),R=at($('#d-insp')),D=at($('.dock'));if(L&&L.right<cx)F.l=(cx-L.right)/hw;if(R&&R.left>cx)F.r=(R.left-cx)/hw;if(D&&D.top>cy)F.b=(D.top-cy-(TOUCH?0:56))/hh}
  else{/* a phone: the buttons along the foot, and the map credit over them */const D=[at($('#mbar')),at($('#map-credit')),at($('#whole-pg.shut')),at($('#ai-wstrip')),at($('#cmp-legend'))].filter(r=>r&&r.top>cy).sort((a,b)=>a.top-b.top)[0];if(D)F.b=(D.top-cy)/hh}
  const B=[at($('#v3 .v3bar')),PHONE()?(at($('#ai-bar'))||at($('#ai-did'))):null].filter(r=>r&&r.bottom<cy).sort((a,b)=>b.bottom-a.bottom)[0];if(B)F.t=(cy-B.bottom)/hh;
  /* a view covered almost wholly is framed as if nothing covered it; the smaller side sets both, so the plan stays in the middle */Object.keys(F).forEach(k=>{if(!(F[k]>0.3))F[k]=1});F.l=F.r=Math.min(F.l,F.r);
  /* on a phone the floors' names stand at the left edge of the building */if(PHONE()&&bldView&&S.bld&&S.bld.levels.length>1)F.l=F.r=0.86;
  /* a preview waiting on a phone: the building between the Accept bar and the strip at the foot, however short the phone */if(PHONE()&&(at($('#ai-bar'))||at($('#ai-did')))&&B){const D=[at($('#mbar')),at($('#map-credit')),at($('#whole-pg.shut')),at($('#ai-wstrip')),at($('#cmp-legend'))].filter(r=>r&&r.top>cy).sort((a,b)=>a.top-b.top)[0];if(D&&D.top-B.bottom>hh*0.3)return Object.assign(F,{t:(cy-B.bottom)/hh,b:(D.top-cy)/hh,aside:true})}
  const w=frameWin(box);return w?Object.assign(F,w,{aside:true}):BX.fitting?/* X-ray: clear of its key and the floors' names (498-xray-a-scene.js) */bxFree(F,box,at):F}
/* the assistant's window over the 3D view on a computer: the clear width beside it, from the panel on the one side to the window on the other, as shares of the half view
   from its middle (the one on the far side of the middle is negative). The wider side is used. null when no window is there, or it leaves too little beside it */
function frameWin(box){const e=$('#ai-panel .ai-panel');if(PHONE()||!e||$('#ai-panel').hidden)return null;const r=e.getBoundingClientRect();if(!r.width||r.right<=box.left||r.left>=box.right)return null;
  const side=q=>{const p=$(q);if(!p||p.hidden)return null;const b=p.getBoundingClientRect();return b.width?b:null},wp=side('#whole-pg'),L0=side('#d-lib'),R0=side('#d-insp'),cx=box.left+box.width/2,hw=box.width/2;
  let l=box.left,q=box.right;[wp,L0].forEach(b=>{if(b&&b.right<cx)l=Math.max(l,b.right)});if(R0&&R0.left>cx)q=Math.min(q,R0.left);
  /* and room for the floors' names at the building's left edge */if(bldView&&S.bld&&S.bld.levels.length>1)l+=34;
  const A=[l,Math.min(q,r.left)],B=[Math.max(l,r.right),q],[a,b]=A[1]-A[0]>=B[1]-B[0]?A:B;return b-a<hw*0.4?null:{l:(cx-a)/hw,r:(b-cx)/hw}}
/* the box to frame, in 3D units, about the point looked at: half its width, height and depth */
function frameBox(){const h=T3.box;return h?{x:h[0]/2,y:h[1]/2,z:h[2]/2}:{x:T3.span/2,y:0,z:T3.span/2}}
/* stand the camera in direction dir (from the point looked at) as near as shows the whole box */
/* pts: the corners to show in place of the whole box, [x,y,z] in 3D units from the point looked at: a building seen from a corner is much narrower than its box */
function frameFit(dir,pts){const{THREE,camera,controls}=T3,C=controls.target,D=new THREE.Vector3(...dir).normalize(),r=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),D);if(r.lengthSq()<1e-6)r.set(1,0,0);r.normalize();const u=new THREE.Vector3().crossVectors(D,r),
    F=pts?Object.assign(frameFree(),{aside:true}):frameFree(),H=frameBox(),tv=Math.tan((camera.fov||45)*Math.PI/360),th=tv*(camera.aspect||1),m=0.94,f=v=>v*m-(v<0?0.06:0),L=f(F.l),R=f(F.r),T=f(F.t),B=f(F.b);let d=0,x1=-Infinity,x2=Infinity,y1=-Infinity,y2=Infinity;
  for(const q of pts||[-1,1].flatMap(i=>[-1,1].flatMap(j=>[-1,1].map(k=>[i*H.x,j*H.y,k*H.z])))){const p=new THREE.Vector3(q[0],q[1],q[2]),x=p.dot(r),y=p.dot(u),z=p.dot(D);
    if(!F.aside)d=Math.max(d,z+Math.abs(x)/(th*(x<0?F.l:F.r)*m),z+Math.abs(y)/(tv*(y<0?F.b:F.t)*m));d=Math.max(d,z);x1=Math.max(x1,x+R*th*z);x2=Math.min(x2,x-L*th*z);y1=Math.max(y1,y+T*tv*z);y2=Math.min(y2,y-B*tv*z)}
  /* beside a window or between two bars: as near as fits the clear part, and the point looked at moved across so the building stands in the middle of it */
  if(F.aside){d=Math.max(d,(x1-x2)/((L+R)*th),(y1-y2)/((T+B)*tv));C.addScaledVector(r,(x1-R*th*d+x2+L*th*d)/2).addScaledVector(u,(y1-T*tv*d+y2+B*tv*d)/2)}
  d=Math.max(d,0.5);camera.position.copy(C).addScaledVector(D,d);return d}
/* something was added beside the plan while 3D is open (a room from a template): show it all once it is drawn */
function frameNext(){if(is3D&&T3&&!WALK.on){T3.framed=false;schedule3D()}}
/* name and value rows whose value may be long: side by side when they fit on one line, else the value on its own line under the name, never broken up
   in a narrow column (the conference room measurements) */
{const st=document.createElement('style');st.textContent='.kv-fit{display:block}.kv-fit>div{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 12px;padding:2px 0}.kv-fit dt{flex:0 1 auto}.kv-fit dd{flex:1 0 auto;max-width:100%;overflow-wrap:anywhere}';document.head.appendChild(st)}
