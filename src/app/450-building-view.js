/* ================= Building view =================
   Every floor stacked at its level. Typical floors are drawn from the shared layout, furniture on the open floor only (or all, or none).
   Click a floor to open it in 2D. */
const BV={xray:false,explode:false,cut:'',furn:'active',hover:null,campus:false};
function bldObjs(l,real){const b=S.bld;if(l.id===b.active)return real||S.objs;const base=clone(l.unique?(l.base||[]):(b.typical||[]));const nm=l.unique?{}:(l.names||{});base.forEach(o=>{if(o.t==='room'&&nm[o.id]!=null)o.name=nm[o.id]});return base.concat(clone(coresOn(b,b.levels.indexOf(l))),fitAll(b,l))}
/* cut a core's footprint out of a slab outline (only when it sits inside that outline) */
function coreHoles(sh,cores,poly){const{THREE}=T3;cores.forEach(c=>{const q=toW(c,rectP(-c.w/2,-c.d/2,c.w/2,c.d/2));if(!q.every(p=>pointInPoly(p[0],p[1],poly)))return;sh.holes.push(new THREE.Path(q.map(p=>new THREE.Vector2(p[0]*0.001,-p[1]*0.001))))})}
