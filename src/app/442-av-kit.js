/* ================= conference room kit: plan symbols and 3D models ================= */
/* Stage 1 of the conference room work (owner, 16 Dec 2026): displays, projectors and screens, speakers, cameras, microphones, acoustic wall panels,
   wall whiteboards and a lectern. They are ordinary library items (lib.js) with their own shapes; where each one goes (floor, wall, ceiling) is the
   general mounting in 040-categories.js. Nothing here checks a design: no sightline, coverage or acoustic rules.
   Every shape faces +y on the plan (the long room side of a wall item), which is +z in its 3D group.
   Sizes and default heights are product sizes, not rules; where they come from is in docs/geometry-schema.md.
   To add a shape: name it in AV_SHAPES, draw its plan symbol in avSVG and its model in avModel. */
const AV_SHAPES=['tv','wboard','screen','proj','spkbox','apan','cam','micarr','tmic','tbox','lectern'];
function avSVG(o){const w=o.w,d=o.d,hw=w/2,hd=d/2,m=Math.min(hw,hd),R=`<rect class="b" x="${-hw}" y="${-hd}" width="${w}" height="${d}"/>`;
  switch(o.shape){
    case 'tv':return R+`<path class="d" d="M${-hw*0.92} ${hd*0.4}H${hw*0.92}"/>`;
    case 'wboard':return R+`<path class="d" d="M${-hw} ${-hd+d*0.6}H${hw}"/>`;
    case 'screen':return R+`<path class="d" d="M${-hw*0.92} 0H${hw*0.92}"/>`;
    case 'proj':{const cx=hw*0.45;return R+`<circle class="d" cx="${cx}" cy="${hd}" r="${m*0.3}"/><path class="d" d="M${cx} ${hd}l${-m*0.6} ${m}M${cx} ${hd}l${m*0.6} ${m}"/>`}
    case 'spkbox':return R+(w>d*2.5?`<path class="d" d="M${-hw*0.9} ${hd*0.3}H${hw*0.9}"/>`:`<circle class="d" r="${m*0.6}"/>`);
    case 'apan':{let t='';const n=Math.max(1,Math.round(w/200));for(let i=1;i<n;i++)t+=`M${-hw+i*w/n} ${-hd}V${hd}`;return R+(t?`<path class="d" d="${t}"/>`:'')}
    case 'cam':return R+`<circle class="d" cy="${hd*0.5}" r="${m*0.45}"/>`;
    case 'micarr':return R+`<circle class="d" r="${m*0.6}"/><circle class="d" r="${m*0.12}"/>`;
    case 'tmic':return `<ellipse class="b" rx="${hw}" ry="${hd}"/><circle class="d" r="${m*0.4}"/>`;
    case 'tbox':return R+`<rect class="d" x="${-hw*0.75}" y="${-hd*0.6}" width="${w*0.75}" height="${d*0.6}" style="fill:none"/>`;
    case 'lectern':return R+`<path class="d" d="M${-hw} ${hd*0.5}H${hw}"/>`}
  return ''}
/* y0 is the height of the item's underside inside its group: 0 for a floor or wall item (the group itself is lifted by o.z), ceiling height less drop and
   height for a ceiling item. Returns false for a shape that is not one of these, so the caller draws it its usual way */
function avModel(o,g,K,y0,ceilH){const shp=o.shape;if(!AV_SHAPES.includes(shp))return false;
  const{THREE,mat,s,dark}=K,M=(c,opt)=>mat(c,Object.assign({},opt||{},{__hl:0.32}));
  const add=(geo,mm,x,y,z)=>{const me=new THREE.Mesh(geo,mm);me.position.set(x*s,(y0+y)*s,z*s);me.castShadow=true;me.receiveShadow=true;g.add(me);return me};
  const box=(x0,z0,x1,z1,ya,yb,mm)=>add(new THREE.BoxGeometry(Math.max(1,x1-x0)*s,Math.max(1,yb-ya)*s,Math.max(1,z1-z0)*s),mm,(x0+x1)/2,(ya+yb)/2,(z0+z1)/2);
  /* an upright cylinder, and one lying front to back (a lens, a speaker cone) */
  const cylY=(r,ya,yb,x,z,mm,rTop)=>add(new THREE.CylinderGeometry((rTop==null?r:rTop)*s,r*s,Math.max(1,yb-ya)*s,24),mm,x,(ya+yb)/2,z);
  const cylZ=(r,z0,z1,x,y,mm)=>{const geo=new THREE.CylinderGeometry(r*s,r*s,Math.max(1,z1-z0)*s,24);geo.rotateX(Math.PI/2);return add(geo,mm,x,y,(z0+z1)/2)};
  const H=Math.max(10,o.h||50),w=o.w,d=o.d,hw=w/2,hd=d/2,ceil=isCeil(o);
  const blk=M(o.col||'#1c2126'),glass=M('#0b1016',{roughness:0.15,metalness:0.2}),white=M(o.col||(dark?'#d5d9dd':'#f4f5f6')),paper=M('#fbfbf9'),grey=M('#8c939a'),mesh=M('#3a4048'),steel=M('#aeb5bc',{metalness:0.5,roughness:0.4});
  /* a ceiling item that hangs below the ceiling is held by rods */
  const rods=(rx,rz)=>{if(ceil&&ceilH-(y0+H)>5)[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>cylY(4,H,ceilH-y0,a*rx,b*rz,grey))};
  if(shp==='tv'){const b=Math.min(15,w*0.04);box(-hw,-hd,hw,hd,0,H,blk);box(-hw+b,hd,hw-b,hd+3,b,H-b,glass)}
  else if(shp==='wboard'){/* the board is the back 60 % of the depth, the pen tray the rest */const f=-hd+d*0.6;box(-hw,-hd,hw,f,0,H,steel);box(-hw+20,f,hw-20,f+3,20,H-20,paper);box(-hw*0.6,f,hw*0.6,hd,0,20,steel)}
  else if(shp==='screen'){
    /* a wall screen is a case at the top with the surface hanging from it; a ceiling screen shows only a trim at the ceiling and the surface */
    const ch=ceil?20:Math.min(120,H*0.2),inset=ceil?150:100;box(-hw,-hd,hw,hd,H-ch,H,white);box(-hw+inset,-3,hw-inset,3,25,H-ch,paper);box(-hw+inset,-12,hw-inset,12,0,25,M('#1c2126'))}
  else if(shp==='proj'){const r=Math.min(H*0.36,hw*0.3);box(-hw,-hd,hw,hd,0,H,white);cylZ(r,hd,hd+25,hw*0.45,H/2,M('#1c2126'));cylZ(r*0.7,hd+25,hd+28,hw*0.45,H/2,glass);
    if(ceil&&ceilH-(y0+H)>5)cylY(20,H,ceilH-y0,0,0,grey)}
  else if(shp==='spkbox'){box(-hw,-hd,hw,hd,0,H,M(o.col||'#23282e'));if(w>H*2.5)box(-hw*0.95,hd,hw*0.95,hd+3,H*0.15,H*0.85,mesh);else cylZ(Math.min(hw,H/2)*0.6,hd,hd+4,0,H/2,mesh)}
  else if(shp==='apan'){box(-hw,-hd,hw,hd,0,H,M(o.col||(dark?'#6e7782':'#7d8794')))}
  else if(shp==='cam'){const r=Math.min(hw,hd,H*0.35);box(-hw*0.8,-hd*0.8,hw*0.8,hd*0.8,0,H*0.3,blk);add(new THREE.SphereGeometry(r*s,16,12),blk,0,H*0.65,0);cylZ(r*0.45,r*0.5,r+12,0,H*0.65,glass)}
  else if(shp==='micarr'){box(-hw,-hd,hw,hd,0,H,white);rods(hw*0.8,hd*0.8)}
  else if(shp==='tmic'){cylY(hw,0,H,0,0,blk,hw*0.7)}
  else if(shp==='tbox'){box(-hw,-hd,hw,hd,0,H-2,mesh);box(-hw+10,-hd+10,hw-10,hd-10,H-2,H,M('#1c2126'))}
  else if(shp==='lectern'){const wood=M(o.col||(dark?'#8a5a3a':'#7a4a2c'));box(-hw*0.8,-hd*0.8,hw*0.8,hd*0.8,0,40,M('#1c2126'));box(-hw*0.7,-hd*0.4,hw*0.7,hd*0.4,40,H-150,wood);
    /* the top slopes down towards the speaker, who stands behind it */const top=box(-hw,-hd,hw,hd,H-110,H-80,wood);top.rotation.x=-0.25}
  return true}
/* which items show Mount in Details: furniture and equipment. Doors, windows, columns, cores and site items stay where their kind puts them,
   and the Ceiling category is on the ceiling by definition */
const canMount=o=>!!o&&o.t==='item'&&!isOpening(o)&&!isCore(o)&&!isCol(o)&&!isSite(o)&&o.shape!=='fcuw'&&o.cat!=='Ceiling';
/* change an item's mounting from Details. Returns a line to tell the user, or '' */
function setMount(o,m){const was=mountOf(o);if(!MOUNT_L[m]||m===was||!canMount(o))return'';
  if(was==='ceiling'){delete o.drop;delete o.cov}
  if(m==='floor'){delete o.mount;delete o.z;if(P.rcp)setRCP(false,true);return''}
  if(m==='ceiling'){o.mount='ceiling';delete o.z;o.drop=0;o.cov=0;if(!P.rcp&&!is3D)setRCP(true,true);return'Now a ceiling item. It is picked on the ceiling plan (Ceiling, C).'}
  o.mount='wall';if(!(o.z>0))o.z=1000;if(P.rcp)setRCP(false,true);
  return seatWindow(o,[o.x,o.y],3000)?'':'Drag it near a wall and it sits on the wall face.'}
