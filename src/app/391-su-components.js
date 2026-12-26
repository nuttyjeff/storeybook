/* ================= components: which copies there are, and how an edit reaches them =================
   A copy is the objects that share a group (gid). A group drawn round several copies gives them all one gid, so each then keeps a mark of its own (cmi); before 26 Dec 2026 it did not, and an edit
   of a third copy made one of the two in the group vanish. A plan saved in that time has copies without the mark: a part that comes twice in one group starts another copy.
   Copies may stand on any floor and on the roof, be turned, and be mirrored: an edit reaches them all, each the way it lies (26 Dec 2026: only the open floor's were changed, and a mirrored
   one was turned back) */
const suCmpKey=o=>o.gid+'|'+(o.cmi||'');
/* the copies of a component in a list of objects: key -> its parts */
function suInstances(d,L){const by=new Map();(L||S.objs).forEach(o=>{if(!o||o.cmp!==d||!o.gid)return;const k=suCmpKey(o);let n=0,q;for(;;n++){q=n?k+'#'+n:k;const m=by.get(q);if(!m){by.set(q,[o]);return}if(o.cmk==null||!m.some(x=>x.cmk===o.cmk)){m.push(o);return}}});return by}
/* into one group, the copies in it still told apart. all: the copies of an array will be added to the same group */
function suGroupIds(l,g,all){const m=new Map();l.forEach(o=>{if(o.cmp&&o.gid)m.set(suCmpKey(o),null)});const mark=all?m.size>0:m.size>1||m.size===1&&l.some(o=>!(o.cmp&&o.gid));l.forEach(o=>{if(o.cmp&&o.gid&&mark){const k=suCmpKey(o);if(!m.get(k))m.set(k,uid());o.cmi=m.get(k)}});l.forEach(o=>{o.gid=g})}
/* one group less: a component that was in it is a copy by itself again */
function suUngroupIds(l){const m=new Map();l.forEach(o=>{if(!o.cmi){o.gid=null;return}const k=suCmpKey(o);if(!m.has(k))m.set(k,uid());o.gid=m.get(k);delete o.cmi})}
/* every floor and the roof: fn(whose layout it is: 'typ', the floor's own id or 'roof', the floor, is it the one on screen) with that floor in S.objs. Only the floors that hold the component */
function suAcross(d,fn){ensureBld(S);const b=S.bld,act=bldLevel(S),has=L=>(L||[]).some(o=>o&&o.cmp===d),g=l=>l.unique?l.id:'typ',rm=roofMode;fn(rm?'roof':g(act),rm?'roof':act.id,true);syncFloorOut(S);
  const was=b.active,mine=S.objs,rest=b.levels.filter(l=>(rm||l!==act)&&(has(l.fit)||has(l.unique?l.base:b.typical)||has(b.cores)));
  try{roofMode=false;rest.forEach(l=>{b.active=l.id;syncFloorIn(S);fn(g(l),l.id,false);syncFloorOut(S)});if(!rm&&has(b.roofFit)){S.objs=clone(b.roofFit);fn('roof','roof',false);b.roofFit=S.objs}}finally{b.active=was;roofMode=rm;S.objs=mine}}
/* how many copies the building has, and how many of them are on the floor on screen */
function suCount(d){syncFloorOut(S);const b=S.bld,all=new Set(),ty=[].concat(b.typical||[],b.cores||[]),add=(L,at)=>suInstances(d,L).forEach((m,k)=>all.add(at+'|'+k));add(ty,'typ');b.levels.forEach(l=>{if(l.unique)add((l.base||[]).concat(l.fit||[]),l.id);else suInstances(d,l.fit||[]).forEach((m,k)=>{if(!all.has('typ|'+k))all.add(l.id+'|'+k)})});add(b.roofFit||[],'roof');return{all:all.size,here:suInstances(d).size}}
/* mirrored in x, as suFlip does it */
function suMir(o){const n=v=>((-(+v||0)%360)+360)%360;if(o.t==='item'||o.t==='text'){o.x=-o.x;if(o.r!=null)o.r=n(o.r);if(o.t==='item'){if(o.flip)delete o.flip;else o.flip=true}}
  else if(o.pts){o.pts=o.pts.map(p=>[-p[0],p[1]]);if(Array.isArray(o.bulge))o.bulge=o.bulge.map(v=>v?-v:v)}else if(o.t==='dim'){o.a=[-o.a[0],o.a[1]];o.b=[-o.b[0],o.b[1]]}return o}
/* T: mirrored (m), then turned (r), then moved (t); inv: back again */
function suXf(o,T,inv){if(inv){moveObj(o,clone(o),-T.t[0],-T.t[1]);turnObj(o,0,0,-T.r);if(T.m)suMir(o)}else{if(T.m)suMir(o);turnObj(o,0,0,T.r);moveObj(o,clone(o),T.t[0],T.t[1])}const R=v=>Math.round(v*1000)/1000;if(o.x!=null){o.x=R(o.x);o.y=R(o.y)}if(o.r!=null)o.r=R(((o.r%360)+360)%360);if(o.pts)o.pts=o.pts.map(p=>[R(p[0]),R(p[1])]);if(o.a&&o.b){o.a=[R(o.a[0]),R(o.a[1])];o.b=[R(o.b[0]),R(o.b[1])]}return o}
/* how a copy lies, from its first part that the definition has too. Mirrored or not is whichever puts all its parts nearer to where they are */
function suInstT(members,def){const pr=members.filter(m=>m.cmk!=null).sort((a,b)=>a.cmk-b.cmk).map(m=>[m,def.objs.find(x=>x.cmk===m.cmk)]).filter(p=>p[1]);if(!pr.length)return{r:0,t:[0,0],m:false};
  const at=mir=>{const pm=suPose(pr[0][0]),pd=suPose(mir?suMir(clone(pr[0][1])):pr[0][1]),r=pm.a-pd.a,q=rotPt(pd.p[0],pd.p[1],0,0,r),T={r,t:[pm.p[0]-q[0],pm.p[1]-q[1]],m:mir};let e=0;
    pr.forEach(([m,d])=>{const c=suXf(clone(d),T,false),D=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);if(m.x!=null&&c.x!=null){e+=D([m.x,m.y],[c.x,c.y]);const a=Math.abs((((+m.r||0)-(+c.r||0))%360+540)%360-180);e+=a;if(!m.flip!==!c.flip)e+=50}else if(m.pts&&c.pts)m.pts.forEach((p,i)=>{if(c.pts[i])e+=D(p,c.pts[i])});else if(m.a&&c.a)e+=D(m.a,c.a)+D(m.b,c.b)});return{T,e}},n=at(false),y=at(true);return y.e+1<n.e?y.T:n.T}
/* what is being edited: the copy itself, or, in a group round several things, each copy in it. What was put into a plain copy becomes part of the component; what stands beside copies in a group does not */
function suEditOpen(gid){const mem=S.objs.filter(o=>o.gid===gid),L=[];[...new Set(mem.map(o=>o.cmp).filter(d=>d&&S.comps&&S.comps[d]))].forEach(d=>suInstances(d,mem).forEach((m,key)=>L.push({key,d,m})));if(!L.length)return null;
  const one=L.length===1&&!L[0].m.some(o=>o.cmi);return{gid,L:L.map(e=>({key:e.key,d:e.d,one,T:suInstT(e.m,S.comps[e.d]),sig:JSON.stringify(one?mem:e.m)}))}}
const suEditNow=(ce,e)=>e.one?S.objs.filter(o=>o.gid===ce.gid):suInstances(e.d,S.objs.filter(o=>o.gid===ce.gid)).get(e.key)||[];
/* the copies edited have changed: the others follow. A copy with nothing left (deleted, or not on this floor) changes none */
function suEditShut(ce){let n=0,did=false;const seen=new Set();ce.L.forEach(e=>{const m=suEditNow(ce,e);if(!m.length||seen.has(e.d)||JSON.stringify(m)===e.sig)return;if(!did){did=true;checkpoint()}seen.add(e.d);n+=suCompPropagate(ce,e,m)});return{n,did}}
function suCompPropagate(ce,e,mem){const d=e.d,def=S.comps&&S.comps[d];if(!def||!mem.length)return 0;let k=Math.max(-1,...def.objs.map(c=>+c.cmk||0))+1;mem.forEach(o=>{if(o.cmp!==d){o.cmp=d;o.cmk=k++}});
  const src=mem.map(o=>o.id),nd=mem.map(o=>{const c=clone(o);delete c.id;delete c.gid;delete c.cmi;return suXf(c,e.T,true)}),old=new Set(def.objs.map(c=>c.cmk)),Ts=new Map(),done=new Set(),added=new Set(),shared=o=>isBaseObj(o)||isBldObj(o);let eg=null;
  suAcross(d,(grp,lid,open)=>{if(open)eg=grp;const whole=open&&(roofMode||S.bld.levels.length<2),dk=o=>(isBldObj(o)?'all':isBaseObj(o)?grp:lid)+'|'+o.id;suInstances(d).forEach((m2,key)=>{if(key===e.key&&grp===eg)return;const tk=grp+'|'+key;/* a copy with its room in the shared layout is met on every floor: it lies the same way each time */if(!Ts.has(tk))Ts.set(tk,suInstT(m2,def));
    const T2=Ts.get(tk),g=m2[0].gid,ci=m2[0].cmi,own=m2.some(o=>!shared(o)),used=new Set(),put=[];
    /* each part keeps the id it had in this copy, and items follow the room of their own copy. On a building of several floors a copy may have its room on all of them and its furniture on one: only parts new in this edit are added */
    const ids=nd.map((c,i)=>{const was=m2.find(x=>x.cmk===c.cmk&&!used.has(x));if(was){used.add(was);if(!done.has(dk(was)))put.push(i);return was.id}
      if(!(whole||!old.has(c.cmk)&&(shared(c)?!added.has(tk+'|'+c.cmk):open||own||grp!=='typ')))return null;added.add(tk+'|'+c.cmk);put.push(i);return uid()});
    const gone=new Set(m2.filter(o=>!done.has(dk(o))));S.objs=S.objs.filter(o=>!gone.has(o));
    put.forEach(i=>{const o=clone(nd[i]);o.id=ids[i];o.gid=g;if(ci)o.cmi=ci;['tp','link'].forEach(f=>{if(!o[f])return;const j=src.indexOf(o[f]);if(j>=0&&ids[j])o[f]=ids[j];else delete o[f]});suXf(o,T2,false);S.objs.push(o);done.add(dk(o))})})});
  def.objs=nd;return Ts.size}
/* the component of the first thing picked: all the parts of that one copy */
function suPicked(){const o=selList().find(x=>x.cmp);if(!o)return null;for(const m of suInstances(o.cmp).values())if(m.includes(o))return{d:o.cmp,m};return{d:o.cmp,m:selList().filter(x=>x.cmp===o.cmp)}}
