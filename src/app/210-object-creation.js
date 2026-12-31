/* ================= object creation ================= */
function itemFromLib(l,x,y,r){const D=doorOf(l),o=itemFromLib0(l,x,y,r);if(D){o.shape=D.shape;o.leaf=D.leaf;if(D.glass)o.glass=true}return o}
function itemFromLib0(l,x,y,r){return{id:uid(),t:'item',arms:l.shape==='chair'?hasArms(l):undefined,code:l.code,name:l.name,cat:l.cat,shape:l.shape,w:l.w,d:l.d,h:l.h,a:l.a,seats:l.seats,cf:l.cf,cb:l.cb,nests:!!l.nests,rate:l.rate,pts:l.pts?clone(l.pts):null,x,y,r:r||0,gid:null,label:'',sill:l.shape==='window'?(+l.a||0):undefined,drop:libCeil(l)?(l.mount==='ceiling'&&l.mh!=null?+l.mh||0:(+l.a||0)):undefined,mount:l.mount||undefined,z:!libCeil(l)&&l.mh>0?+l.mh:undefined,from:l.cat==='Core'?null:undefined,to:l.cat==='Core'?null:undefined,roof:l.cat==='Core'?l.shape==='stair':undefined,cov:libCeil(l)?0:undefined,tilt:/^cctv/.test(l.shape)?20:undefined,fov:/^cctv/.test(l.shape)?90:undefined,range:/^cctv/.test(l.shape)?15000:undefined}}
function snapV(v){return P.snap?Math.round(v/P.snapSize)*P.snapSize:Math.round(v)}
/* a library entry becomes one item, or a grouped set of items */
function placeObjs(l,x,y,r){
  if(l.shape!=='set')return[itemFromLib(l,x,y,r)];
  const g=uid();const out=[];
  l.comps.forEach(c=>{const li=LIB.find(z=>z.code===c.code&&z.shape!=='set');if(!li)return;const p=rotPt(c.x,c.y,0,0,r||0);const o=itemFromLib(li,Math.round(x+p[0]),Math.round(y+p[1]),(((c.r||0)+(r||0))%360+360)%360);o.gid=g;o.setCat=l.cat;o.setName=l.name;out.push(o)});
  return out;
}
/* where the next placement lands: grid first, then flush to wall faces and item edges */
function ghostAt(w,alt){
  if(placeLib&&libWall(placeLib)&&!alt&&!altDown){const o=itemFromLib(placeLib,0,0,0);if(seatWindow(o,w,Math.max(700,fs(24))))return{objs:[o],g:''}}
  if(isDoorish(placeLib)&&!alt&&!altDown){const o=itemFromLib(placeLib,0,0,placeRot);if(placeFlip&&canFlip(o))o.flip=true;if(seatWindow(o,w,Math.max(700,fs(24))))return{objs:[o],g:''}}
  const objs=placeObjs(placeLib,snapV(w[0]),snapV(w[1]),placeRot);if(placeFlip)objs.forEach(o=>{if(canFlip(o))o.flip=true});
  if(!P.osnap||alt||altDown)return{objs,g:''};
  const r=objSnap(objs.map(o=>[o.id,o]),0,0);
  if(r[0]||r[1])objs.forEach(o=>{o.x=Math.round(o.x+r[0]);o.y=Math.round(o.y+r[1])});
  return{objs,g:r[2]};
}
/* drag-to-array: copies at the item's own pitch (its footprint, plus the clearance in front of a single item), filling the dragged box */
/* pitch of a dragged row or grid: the footprint plus each item's clearance zone, and a 1.2 m circulation band in front of any workstation (so rows of desks never touch the chairs of the row before) */
const WS_ROW_GAP=1200;
function arrPitch(gh){const pts=[];gh.objs.forEach(o=>{const b=objBox(o);pts.push([b.x0,b.y0],[b.x1,b.y1]);if(o.t!=='item')return;zoneLocal(o).forEach(p=>toW(o,p).forEach(q=>pts.push(q)));
    if(/workstation/i.test(o.cat||'')&&o.shape!=='round')toW(o,rectP(-o.w/2,-o.d/2,o.w/2,o.d/2+WS_ROW_GAP)).forEach(q=>pts.push(q))});
  const bb=bboxPts(pts);return[Math.max(100,bb.x1-bb.x0),Math.max(100,bb.y1-bb.y0)]}
function arrCopies(d){const[pw,pd]=arrPitch(d.gh),dx=d.b[0]-d.a[0],dy=d.b[1]-d.a[1];let nx=1+Math.floor(Math.abs(dx)/pw+0.15),ny=1+Math.floor(Math.abs(dy)/pd+0.15);
  if(nx*ny>400){const f=Math.sqrt(400/(nx*ny));nx=Math.max(1,Math.floor(nx*f));ny=Math.max(1,Math.floor(ny*f))}
  const sx=dx<0?-1:1,sy=dy<0?-1:1,out=[];
  /* a single item dragged out becomes an array you can edit later in Details (rows, columns, gaps) */
  const items=d.gh.objs.every(o=>o.t==='item')&&nx*ny>1,one=items&&d.gh.objs.length===1,o0=d.gh.objs[0];
  let arr=null,bb=null;
  if(one)arr={id:uid(),rows:ny,cols:nx,gx:pw-o0.w,gy:pd-o0.d,w:o0.w,d:o0.d,ox:Math.round(o0.x+(sx<0?-(nx-1)*pw:0)),oy:Math.round(o0.y+(sy<0?-(ny-1)*pd:0)),r:o0.r||0};
  /* a set (desk + chair + pedestal) becomes a set array: every member remembers its cell and its offset from the cell's corner */
  else if(items){bb=bboxPts(d.gh.objs.flatMap(o=>{const b=objBox(o);return[[b.x0,b.y0],[b.x1,b.y1]]}));const w=bb.x1-bb.x0,dd=bb.y1-bb.y0;
    arr={id:uid(),rows:ny,cols:nx,gx:pw-w,gy:pd-dd,w,d:dd,ox:Math.round(bb.x0+(sx<0?-(nx-1)*pw:0)),oy:Math.round(bb.y0+(sy<0?-(ny-1)*pd:0)),r:0,set:d.gh.objs.length}}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const gm={};out.push(d.gh.objs.map(o=>{const c=clone(o);c.id=uid();if(o.gid){gm[o.gid]=gm[o.gid]||uid();c.gid=gm[o.gid]}c.x=Math.round(o.x+sx*i*pw);c.y=Math.round(o.y+sy*j*pd);
    if(arr){c.arr=Object.assign({},arr);if(bb){c.arr.cell=[sy<0?ny-1-j:j,sx<0?nx-1-i:i];c.arr.off=[Math.round(o.x-bb.x0),Math.round(o.y-bb.y0)]}}return c}))}
  return out}
function addObjs(list,select,after){checkpoint();if(after)after(list);list.forEach(o=>S.objs.push(siteFloor(o)));{const n=poolTreesOut(list,S.objs);if(n)toast('A tree stands in water only in a box, so it was put at the edge of the pool. Details: In a box')};clashDirty=true;if(select){sel=new Set(list.map(o=>o.id))}/* placed by a click: the room picked before it is let go of, or the next Delete took that room (31 Dec 2026) */else if(select===null)sel.clear();render();renderInspector()}

