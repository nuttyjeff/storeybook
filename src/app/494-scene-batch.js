/* ================= big buildings in 3D =================
   Two savings, both invisible (measured 22 Dec 2026 on a 20-storey plan of 11,000 objects, 1,000 pieces a floor):
   - the 3D view makes the model of a piece of furniture once and uses it for every piece that is the same, instead of building 100 desks one by one;
   - the Building view of a big building (BLD_MERGE meshes or more) draws everything that stands still as one mesh per material. The frame time goes with the
     number of draw calls, and 20 storeys of walls and windows were 10,000 of them. A smaller building is left exactly as it was. What is selected, see-through or
     laid over the picture (floor boxes to click, the ground) keeps its own mesh; selecting something that was merged builds the picture again without it. */
let BLD_MERGE=2000;
/* the theme's colours are read once per build, not once per piece (they cannot change while a build runs) */
var cssHeld=null;function cssHold(){cssHeld=new Map();Promise.resolve().then(()=>{cssHeld=null})}
/* the graphics card's programs live as long as a material uses them: throwing every old material away before the new scene was drawn made the card compile all of
   them again after every edit (half the wait in the Building view). The old ones are now let go one build later */
let mat3Old=[];const mat3Drop=m=>{mat3Old.push(m)};/* the last material that uses a drawing program is put aside, not thrown away: the graphics card would build the same program again for the next floor, and that is most of what a floor waits for. The last 16 */
let mat3Pin=[];function mat3Next(){const l=mat3Old,R=T3&&T3.renderer;mat3Old=[];new Set(l).forEach(m=>{const p=R&&R.properties&&R.properties.get(m).currentProgram;if(p&&p.usedTimes===1){if(!mat3Pin.includes(m))mat3Pin.push(m);if(mat3Pin.length>16)mat3Pin.shift().dispose()}else m.dispose()})}
function furnitureShared(o,g,K,cache){
  if(o.faces)return furnitureModel(o,g,K);
  const G=cache.__geo||(cache.__geo=new Map());let key;try{key=JSON.stringify(Object.assign({},o,{id:0,x:0,y:0,r:0,gid:0,label:0}))}catch(e){return furnitureModel(o,g,K)}
  const had=G.get(key);if(had){had.forEach(m=>g.add(m.clone()));return}
  furnitureModel(o,g,K);let fi=0;g.traverse(m=>{if(m.isMesh)m.userData.fid=fi++});mergeItemGroup(g,K.THREE);
  /* a copy shares the shapes and materials and has its own place, face numbers and visibility */G.set(key,g.children.slice())}
/* told before the floors are drawn: with this many openings their pieces go straight into the big merge, not into one mesh per window first */
const bldIsBig=()=>S.bld.levels.length*S.objs.filter(isOpening).length*5>=BLD_MERGE;
function bldMerge(root,THREE){T3.bldIds=null;T3.bldMerged=0;const list=[];root.updateMatrixWorld(true);
  const walk=(o,id)=>{const u=o.userData;if(!o.visible||u.noExport||u.level!=null||u.campus!=null&&o!==root)return;if(u.id)id=u.id;
    if(o.isMesh&&!o.isInstancedMesh&&!o.renderOrder&&!Array.isArray(o.material)&&o.material&&!o.material.transparent&&o.geometry&&o.geometry.attributes.position&&o.geometry.attributes.normal&&!o.geometry.attributes.color&&!(id&&sel.has(id))&&o.matrixWorld.determinant()>0)list.push([o,id]);
    for(const c of o.children)walk(c,id)};
  walk(root,null);if(list.length<BLD_MERGE&&!T3.bldBig)return;
  const inv=root.matrixWorld.clone().invert(),by=new Map(),ids=new Set(),M=new THREE.Matrix4(),N=new THREE.Matrix3();
  list.forEach(x=>{const m=x[0],k=m.material.uuid+(m.castShadow?1:0)+(m.receiveShadow?1:0)+(m.geometry.attributes.uv?1:0);let l=by.get(k);if(!l)by.set(k,l=[]);l.push(x)});
  by.forEach(all=>{if(all.length<2)return;const m0=all[0][0],hasUv=!!m0.geometry.attributes.uv;let i0=0;
    while(i0<all.length){let nv=0,ni=0,i1=i0;while(i1<all.length){const ge=all[i1][0].geometry,c=ge.attributes.position.count;if(i1>i0&&nv+c>BATCH_VERTS)break;nv+=c;ni+=ge.index?ge.index.count:c;i1++}
      const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=hasUv?new Float32Array(nv*2):null,idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let vo=0,io=0;
      for(let k=i0;k<i1;k++){const[m,id]=all[k],ge=m.geometry,P=ge.attributes.position,Q=ge.attributes.normal,U=ge.attributes.uv,c=P.count;M.multiplyMatrices(inv,m.matrixWorld);N.getNormalMatrix(M);const e=M.elements,f=N.elements;
        for(let i=0;i<c;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),a=Q.getX(i),b=Q.getY(i),d=Q.getZ(i),j=(vo+i)*3;pos[j]=e[0]*x+e[4]*y+e[8]*z+e[12];pos[j+1]=e[1]*x+e[5]*y+e[9]*z+e[13];pos[j+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
          const p=f[0]*a+f[3]*b+f[6]*d,q=f[1]*a+f[4]*b+f[7]*d,r=f[2]*a+f[5]*b+f[8]*d,l=Math.hypot(p,q,r)||1;nor[j]=p/l;nor[j+1]=q/l;nor[j+2]=r/l;if(uv){uv[(vo+i)*2]=U.getX(i);uv[(vo+i)*2+1]=U.getY(i)}}
        const n=ge.index?ge.index.count:c;if(ge.index){const ia=ge.index.array;for(let i=0;i<n;i++)idx[io+i]=ia[i]+vo}else for(let i=0;i<n;i++)idx[io+i]=vo+i;vo+=c;io+=n;if(id)ids.add(id);if(m.parent)m.parent.remove(m);T3.bldMerged++}
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));if(uv)geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(new THREE.BufferAttribute(idx,1));
      const me=new THREE.Mesh(geo,m0.material);me.castShadow=m0.castShadow;me.receiveShadow=m0.receiveShadow;me.userData.batch=true;root.add(me);i0=i1}});
  T3.bldIds=ids}
/* something merged into the big picture has been selected: it needs its own mesh to be shown */
const bldNeedsOwn=()=>{if(!bldView||!T3||!T3.bldIds)return false;for(const id of sel)if(T3.bldIds.has(id))return true;return false};
