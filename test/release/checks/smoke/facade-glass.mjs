/* smoke checks: glass shows between the fins (15 Dec 2026). The owner's AI-built building showed broad white fins with nothing between them: the
   fins' glass was one flat dark tint, see-through as a whole, and read as the dark rooms behind. Now the panes are a lighter blue-grey with the sky
   reflected in them, set in solid mullions, transoms and spandrels. The building is drawn with the app's own command runner (as the AI does it),
   then in the Building view and in the 3D view the camera looks square at a long side at eye level; a point between two fins, on the glass, is read
   off the drawn picture with the glass shown and again with it hidden. The glass must change that point, and be glass-coloured (blue over red) */
const BLD=facade=>[{do:'plan',name:'Glass'},{do:'building',ceiling:2800,void:900,slab:250,parapet:1000},{do:'add_floor',total:3},{do:'room',name:'A',x:0,y:0,w:20000,h:12000,floors:'L1-L3'},
  ...['L1','L2','L3'].map(f=>({do:'floor',floor:f,facade}))];
/* in the page: look square at the y=0 side from 14 m out at eye level; take the point between the two fins nearest the middle (or, with no fins, the
   middle of the side) on the glass, and read its colour with the glass on and off. skin: the curtain wall's own meshes (a picture, see-through, flat) */
const probe=(pg,ev)=>ev(pg,()=>{const o=window.__osp,T=o.T3(),THREE=window.THREE,{camera,renderer,scene,controls}=T;
  const isSkin=m=>m.isMesh&&m.material&&m.material.map&&m.material.transparent&&m.geometry.type==='ShapeGeometry'&&!m.userData.shop;
  const vis=m=>{for(let p=m;p;p=p.parent)if(p.visible===false)return false;return true};
  const skins=[];T.group.traverse(m=>{if(isSkin(m)&&vis(m))skins.push(m)});
  const fins=[];T.group.traverse(m=>{if(m.isMesh&&m.userData.fac&&m.geometry.type==='BoxGeometry'){const p=m.geometry.parameters;if(Math.abs(p.width-0.42)<0.01&&Math.abs(p.depth-1.2)<0.01){const w=new THREE.Vector3();m.getWorldPosition(w);if(w.z<-0.2&&w.z>-1.2)fins.push(w)}}});
  /* a floor's mid height on the ground floor: the middle of the fins, or 1.5 m */
  const xs=[...new Set(fins.map(f=>Math.round(f.x*1000)))].sort((a,b)=>a-b),mid=10000;let px=mid,py=1500;
  if(xs.length>1){let best=null;for(let i=0;i+1<xs.length;i++){const m=(xs[i]+xs[i+1])/2;if(!best||Math.abs(m-mid)<Math.abs(best-mid))best=m}px=best;const ys=fins.filter(f=>Math.abs(f.x*1000-xs[0])<5).map(f=>f.y*1000).sort((a,b)=>a-b);py=ys[0]}
  camera.position.set(px/1000,py/1000,-14);controls.target.set(px/1000,py/1000,6);controls.update();camera.updateMatrixWorld();
  const v=new THREE.Vector3(px/1000,py/1000,-0.18).project(camera),W=renderer.domElement.width,H=renderer.domElement.height,X=Math.round((v.x+1)/2*W),Y=Math.round((1-v.y)/2*H);
  const read=()=>{renderer.render(scene,camera);const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(renderer.domElement,0,0);const d=x.getImageData(X-3,Y-3,7,7).data;let r=0,g=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2]}const n=d.length/4;return [Math.round(r/n),Math.round(g/n),Math.round(b/n)]};
  const on=read();skins.forEach(m=>m.visible=false);const off=read();skins.forEach(m=>m.visible=true);
  const mt=skins[0]&&skins[0].material;
  return {skins:skins.length,fins:xs.length,at:[px,py],px:[X,Y,W,H],on,off,diff:Math.abs(on[0]-off[0])+Math.abs(on[1]-off[1])+Math.abs(on[2]-off[2]),opacity:mt?mt.opacity:null,depthWrite:mt?mt.depthWrite:null}});
const look=async(pg,ev,view)=>{await pg.click(view);await pg.waitForTimeout(2200);return probe(pg,ev)};
/* glass: drawn, changes what shows behind it, blue over red, not a dark void: the light theme's glass reads at least mid blue-grey (the old fins glass read 57,81,102 here, as dark as the rooms) */const glassy=r=>r&&r.skins>0&&r.diff>=40&&r.on[2]>r.on[0]+15&&Math.max(...r.on)>120&&r.opacity>0.3;
export const checks=[
{id:'s-facg-fins',name:'Glass between the fins: a "fins" facade built by the AI\'s floor command shows blue-grey glass between two fins, seen square on at eye level, in both the Building view and the 3D view',
  run:async(pg,{ev})=>{const d={};d.err=await ev(pg,c=>window.__osp.aiRun(c).err,BLD('fins'));
    d.bld=await look(pg,ev,'#vbld');d.v3d=await look(pg,ev,'#v3d');
    return {pass:!d.err.length&&d.bld.fins>=8&&d.v3d.fins>=8&&glassy(d.bld)&&glassy(d.v3d)&&!pg.pe.length,detail:d}}},
{id:'s-facg-glass',name:'Glass curtain wall: a "glass" facade shows glass panes (blue-grey, changing what is seen behind it) in both the Building view and the 3D view',
  run:async(pg,{ev})=>{const d={};d.err=await ev(pg,c=>window.__osp.aiRun(c).err,BLD('glass'));
    d.bld=await look(pg,ev,'#vbld');d.v3d=await look(pg,ev,'#v3d');
    return {pass:!d.err.length&&glassy(d.bld)&&glassy(d.v3d)&&!pg.pe.length,detail:d}}},
/* the owner's AI build of the new CMPB building (15 Dec 2026): ribbon windows broke into slanted dashes from a distance, fins 600 mm apart closed up into a white wall,
   and a terracotta strip up the middle read as a flat painted band */
{id:'s-facg-far-bands',name:'Ribbon windows from afar: a precast slab with ribbon windows, seen in the Building view from 720 m zoomed in, is drawn as it is with the depth buffer at its sharpest (no slanted dashes where the windows and the wall behind them fight)',
  run:async(pg,{ev})=>{const d={};d.err=await ev(pg,c=>window.__osp.aiRun(c).err,[{do:'plan',name:'Bands'},{do:'building',ceiling:2800,void:900,slab:250,parapet:1000,facade:'precast',facade_options:{precast:{win:2,wh:1200,col:1}}},{do:'add_floor',total:6},{do:'room',name:'Slab',x:0,y:0,w:60000,h:20000,floors:'L1-L6'}]);
    await pg.click('#vbld');await pg.waitForTimeout(2200);
    Object.assign(d,await ev(pg,()=>{const o=window.__osp,T=o.T3(),{camera,renderer,scene,controls}=T,tg=[30,10,0],dir=[-0.5,0.25,-0.83],L=Math.hypot(...dir),dist=720,fov0=camera.fov;
      camera.fov=2*Math.atan(Math.tan(20*Math.PI/180)/12)*180/Math.PI;camera.position.set(tg[0]+dir[0]/L*dist,tg[1]+dir[1]/L*dist,tg[2]+dir[2]/L*dist);controls.target.set(...tg);controls.update();
      const read=()=>{camera.updateProjectionMatrix();renderer.render(scene,camera);const W=renderer.domElement.width,H=renderer.domElement.height,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(renderer.domElement,0,0);return x.getImageData(Math.round(W*0.25),Math.round(H*0.25),Math.round(W*0.5),Math.round(H*0.5)).data};
      /* as the app draws it (its loop fits the near plane before each frame), then with the near plane at half the distance, which nothing of the building comes inside */
      if(o.nearFit3D)o.nearFit3D();const near=camera.near,a=read();camera.near=dist/2;const b=read();camera.near=near;camera.fov=fov0;camera.updateProjectionMatrix();
      let s=0,bad=0,n=0;for(let i=0;i<a.length;i+=4){const e=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);s+=e;if(e>60)bad++;n++}return {diff:+(s/n).toFixed(2),badShare:+(bad/n).toFixed(4),near:+near.toFixed(3)}}));
    return {pass:!d.err.length&&d.badShare<0.005&&!pg.pe.length,detail:d}}},
{id:'s-facg-fin-spacing',name:'Fins never close up: fins asked 600 mm apart, 300 wide and 900 deep are drawn at least 3 widths and a depth plus a width (less a fifth) apart, with their sides shaded, and from the Building view\'s own camera glass shows between them',
  run:async(pg,{ev})=>{const d={};d.err=await ev(pg,c=>window.__osp.aiRun(c).err,[{do:'plan',name:'Fins'},{do:'building',ceiling:2800,void:900,slab:250,parapet:1000,facade:'fins',facade_options:{fins:{sp:600,fw:300,fd:900}}},{do:'add_floor',total:4},{do:'room',name:'Slab',x:0,y:0,w:40000,h:16000,floors:'L1-L4'}]);
    await pg.click('#vbld');await pg.waitForTimeout(2200);
    Object.assign(d,await ev(pg,()=>{const o=window.__osp,T=o.T3(),THREE=window.THREE,{camera,renderer,scene}=T,fins=[];
      T.group.traverse(m=>{if(m.isMesh&&m.userData.fac&&m.geometry.type==='BoxGeometry'){const p=m.geometry.parameters;if(Math.abs(p.width-0.3)<0.005&&Math.abs(p.depth-0.9)<0.005){const w=new THREE.Vector3();m.getWorldPosition(w);fins.push({w,shaded:Array.isArray(m.material)})}}});
      /* the side at y=0 (z below 0), lowest floor: the gap between neighbours */const row=fins.filter(f=>f.w.z<0&&f.w.z>-1.2).sort((a,b)=>a.w.y-b.w.y),y0=row.length?row[0].w.y:0,xs=row.filter(f=>Math.abs(f.w.y-y0)<0.01).map(f=>f.w.x).sort((a,b)=>a-b),gaps=xs.slice(1).map((x,i)=>Math.round((x-xs[i])*1000));
      /* from the view's own camera: of the screen box round that side's fins, how much is glass (blue over red) */const v=new THREE.Vector3();let x0=1e9,x1=-1e9,yA=1e9,yB=-1e9;renderer.render(scene,camera);const W=renderer.domElement.width,H=renderer.domElement.height;
      row.forEach(f=>{v.copy(f.w).project(camera);const X=(v.x+1)/2*W,Y=(1-v.y)/2*H;x0=Math.min(x0,X);x1=Math.max(x1,X);yA=Math.min(yA,Y);yB=Math.max(yB,Y)});
      const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.drawImage(renderer.domElement,0,0);const bx=[Math.max(0,Math.round(x0)),Math.max(0,Math.round(yA)),Math.max(1,Math.round(x1-x0)),Math.max(1,Math.round(yB-yA))],px=x.getImageData(...bx).data;let g=0,n=0;for(let i=0;i<px.length;i+=4){n++;if(px[i+2]>px[i]+15)g++}
      return {n:fins.length,gaps:[...new Set(gaps)],shaded:fins.every(f=>f.shaded),glass:+(g/n).toFixed(3),box:bx}}));
    return {pass:!d.err.length&&d.n>0&&d.gaps.length>0&&d.gaps.every(g=>g>=1020)&&d.shaded&&d.glass>=0.05&&!pg.pe.length,detail:d}}},
{id:'s-facg-feature',name:'A feature block: a terracotta strip of its own between two precast parts of a slab stands proud of them, with darker returns at its sides and a lip on top, floor after floor; a row of colonial shop units of different colours does not',
  run:async(pg,{ev})=>{const d={};const B=[{do:'building',ceiling:2800,void:900,slab:250,parapet:1000,facade:'precast',facade_options:{precast:{win:2,col:1}}},{do:'add_floor',total:3}];
    d.err=await ev(pg,c=>window.__osp.aiRun(c).err,[{do:'plan',name:'Strip'},...B,{do:'room',name:'W',x:0,y:0,w:30000,h:16000,floors:'L1-L3'},{do:'room',name:'Strip',x:30000,y:0,w:8000,h:16000,floors:'L1-L3',facade:'render',facade_colour:5},{do:'room',name:'E',x:38000,y:0,w:30000,h:16000,floors:'L1-L3'}]);
    await pg.click('#vbld');await pg.waitForTimeout(2000);
    const count=()=>ev(pg,()=>{const T=window.__osp.T3(),THREE=window.THREE,out={n:0,skins:[],plain:[]},w=new THREE.Vector3();T.group.traverse(m=>{if(!m.isMesh||m.geometry.type!=='ShapeGeometry'&&!m.userData.feature)return;if(m.geometry.type==='ShapeGeometry'&&Math.abs(m.rotation.y)<0.01){m.getWorldPosition(w);if(w.z<0)(m.userData.feature?out.skins:out.plain).push(Math.round(w.z*1000))}if(m.userData.feature)out.n++});out.plain=[...new Set(out.plain)];return out});
    d.strip=await count();
    d.err2=await ev(pg,c=>{const o=window.__osp;o.newTab(o.blankPlan());return o.aiRun(c).err},[{do:'building',ceiling:3200,void:800,slab:250,parapet:900,facade:'colonial',facade_options:{colonial:{win:1}}},{do:'add_floor',total:2},
      ...[0,1,2,3].map(i=>({do:'room',name:'U'+i,x:i*5500,y:0,w:5500,h:18000,floors:'L1-L2',facade:'colonial',facade_colour:i+2}))]);
    await pg.waitForTimeout(1500);d.row=await count();
    /* three floors, front and back: a face, two returns and a lip each; at the front its face 250 mm further out than the precast beside it */
    return {pass:!d.err.length&&!d.err2.length&&d.strip.n===24&&d.strip.skins.length===3&&d.strip.plain.length>0&&d.strip.skins.every(z=>d.strip.plain.every(p=>p-z===250))&&d.row.n===0&&!pg.pe.length,detail:d}}},
];
