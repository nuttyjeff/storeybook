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
];
