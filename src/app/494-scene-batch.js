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
  if(o.faces||/* its door moves by itself */WALK.on&&isCubicle(o))return furnitureModel(o,g,K);
  const G=cache.__geo||(cache.__geo=new Map());let key;try{key=JSON.stringify(Object.assign({},o,{id:0,x:0,y:0,r:0,gid:0,label:o.shape==='xsign'?o.label:0}))}catch(e){return furnitureModel(o,g,K)}
  const had=G.get(key);if(had){had.forEach(m=>g.add(m.clone()));return}
  furnitureModel(o,g,K);let fi=0;g.traverse(m=>{if(m.isMesh)m.userData.fid=fi++});mergeItemGroup(g,K.THREE);
  /* a copy shares the shapes and materials and has its own place, face numbers and visibility */G.set(key,g.children.slice())}
/* told before the floors are drawn: with this many openings their pieces go straight into the big merge, not into one mesh per window first */
const bldIsBig=()=>S.bld.levels.length*S.objs.filter(isOpening).length*5>=BLD_MERGE;
/* may this piece be folded in with others of its material? See-through pieces too (the panes of the windows), as long as they leave no mark for what is drawn after them: 88 windows on each of 37 floors were 3,300 calls a frame */
const bldCan=(o,id)=>{const g=o.geometry,m=o.material;if(!o.isMesh||o.isInstancedMesh||!m||!g||!g.attributes.position||!g.attributes.normal||g.attributes.color||id&&sel.has(id)||!(o.matrixWorld.determinant()>0))return false;return(Array.isArray(m)?m:[m]).every(x=>x&&x.visible!==false&&(x.transparent?!x.depthWrite:!o.renderOrder))};
/* what is only in the picture and not in the model keeps to itself, but for the rooms' false ceilings (449-ceilings.js), one a room on every floor, and the sheets on stepped roofs */
const bldAside=u=>u.noExport&&!u.fcKind&&!u.sheet;
function bldList(root,ok){const list=[],walk=(o,id)=>{const u=o.userData;if(!o.visible||bldAside(u)||u.level!=null||u.campus!=null&&o!==root)return;if(u.id)id=u.id;if(bldCan(o,id)&&(!ok||ok(o)))list.push([o,id]);for(const c of o.children)walk(c,id)};root.updateMatrixWorld(true);walk(root,null);return list}
/* the numbers of an attribute, k to a point */
function bldArr(A,k){if(A.array instanceof Float32Array&&A.itemSize===k&&!A.normalized&&!A.isInterleavedBufferAttribute)return A.array;const o=new Float32Array(A.count*k);for(let i=0;i<A.count;i++){o[i*k]=A.getX(i);o[i*k+1]=A.getY(i);if(k>2)o[i*k+2]=A.getZ(i)}return o}
/* the pieces of a list as one mesh for each material, placed as inv says, and taken out of the scene. cut: for a box, which of its six sides to leave out (repBuried, 494-scene-repeat.js). own: the only piece of its material stays as it is */
function bldFold(list,inv,THREE,ids,cut,own){const by=new Map(),M=new THREE.Matrix4(),N=new THREE.Matrix3(),out=[],used=new Set();
  list.forEach(([m,id])=>{const ge=m.geometry,gone=cut&&cut.get(m)||0,A=Array.isArray(m.material),n=ge.index?ge.index.count:ge.attributes.position.count;(A&&ge.groups.length?ge.groups:[{start:0,count:n,materialIndex:0}]).forEach(q=>{const mt=A?m.material[q.materialIndex||0]:m.material;let c=Math.min(q.count,n-q.start);if(!mt||c<3)return;const k=mt.uuid+(m.castShadow?1:0)+(m.receiveShadow?1:0)+(ge.attributes.uv?1:0)+(m.userData.noExport?1:0)+m.renderOrder;
      /* one side of a box whose sides have materials of their own: only its own corners go along */let vs=null,ix=null;if(c<n||gone){const at=new Map();vs=[];ix=[];for(let i=q.start;i<q.start+c;i++){if(gone&&gone>>Math.floor(i/6)&1)continue;const v=ge.index?ge.index.getX(i):i;let j=at.get(v);if(j===undefined){at.set(v,j=vs.length);vs.push(v)}ix.push(j)}c=ix.length;if(!c){used.add(m);return}}
      let l=by.get(k);if(!l)by.set(k,l=[]);l.push({m,id,mt,vs,ix,nv:vs?vs.length:ge.attributes.position.count,ni:c})})});
  by.forEach(all=>{if(own&&all.length<2&&!Array.isArray(all[0].m.material))return;const m0=all[0].m,hasUv=!!m0.geometry.attributes.uv;let i0=0;
    while(i0<all.length){let nv=0,ni=0,i1=i0;while(i1<all.length){const c=all[i1].nv;if(i1>i0&&nv+c>BATCH_VERTS)break;nv+=c;ni+=all[i1].ni;i1++}
      const pos=new Float32Array(nv*3),nor=new Float32Array(nv*3),uv=hasUv?new Float32Array(nv*2):null,idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let vo=0,io=0;
      for(let k=i0;k<i1;k++){const{m,id,vs,ix,nv:c,ni:n}=all[k],ge=m.geometry,P=bldArr(ge.attributes.position,3),Q=bldArr(ge.attributes.normal,3),U=uv&&bldArr(ge.attributes.uv,2);M.multiplyMatrices(inv,m.matrixWorld);N.getNormalMatrix(M);const e=M.elements,f=N.elements;
        for(let i=0;i<c;i++){const v=vs?vs[i]:i,w=v*3,x=P[w],y=P[w+1],z=P[w+2],a=Q[w],b=Q[w+1],d=Q[w+2],j=(vo+i)*3;pos[j]=e[0]*x+e[4]*y+e[8]*z+e[12];pos[j+1]=e[1]*x+e[5]*y+e[9]*z+e[13];pos[j+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
          const p=f[0]*a+f[3]*b+f[6]*d,q=f[1]*a+f[4]*b+f[7]*d,r=f[2]*a+f[5]*b+f[8]*d,l=Math.sqrt(p*p+q*q+r*r)||1;nor[j]=p/l;nor[j+1]=q/l;nor[j+2]=r/l;if(uv){uv[(vo+i)*2]=U[v*2];uv[(vo+i)*2+1]=U[v*2+1]}}
        const ia=ix||ge.index&&ge.index.array;for(let i=0;i<n;i++)idx[io+i]=(ia?ia[i]:i)+vo;vo+=c;io+=n;if(id)ids.add(id);used.add(m)}
      const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.BufferAttribute(nor,3));if(uv)geo.setAttribute('uv',new THREE.BufferAttribute(uv,2));geo.setIndex(new THREE.BufferAttribute(idx,1));
      const me=new THREE.Mesh(geo,all[0].mt);me.castShadow=m0.castShadow;me.receiveShadow=m0.receiveShadow;me.renderOrder=m0.renderOrder;me.userData.batch=true;if(m0.userData.noExport)me.userData.noExport=true;out.push(me);i0=i1}});
  used.forEach(m=>{if(m.parent)m.parent.remove(m)});return{out,n:used.size}}
function bldMerge(root,THREE){const list=bldList(root);if(list.length<BLD_MERGE&&!T3.bldBig&&!T3.bldRep)return;
  const ids=T3.bldIds||new Set(),r=bldFold(list,root.matrixWorld.clone().invert(),THREE,ids,null,true);r.out.forEach(m=>root.add(m));T3.bldMerged+=r.n;bldPrune(root);T3.bldIds=ids}
/* the empty holders the folded pieces leave behind: the page would go over each of them for every frame */
function bldPrune(root){const go=o=>{for(let i=o.children.length-1;i>=0;i--){const c=o.children[i];go(c);if(c.isGroup&&!c.children.length)o.children.splice(i,1),c.parent=null}};go(root)}
/* something merged into the big picture has been selected: it needs its own mesh to be shown */
const bldNeedsOwn=()=>{if(!bldView||!T3||!T3.bldIds)return false;for(const id of sel)if(T3.bldIds.has(id))return true;return false};
