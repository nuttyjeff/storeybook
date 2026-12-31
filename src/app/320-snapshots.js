/* ================= version control: snapshots and whole-building compare ================= */
let cmp=null; /* active comparison: {snapId,name,time,map:id->('add'|'mod'|'same'),removed:[o],counts,list} */
function snaps(){if(!Array.isArray(S.snaps))S.snaps=[];return S.snaps}
/* a snapshot holds geometry only: no earlier snapshots and no underlay image (that is carried back on restore), so files and autosave stay small */
/* over a preview, the plan from before it (585) */function snapData(){return onKept(snapDataOf)}
function snapDataOf(){syncFloorOut(S);const out=Object.assign({},S,{app:'layout-planner',appVersion:APP_VERSION,v:Math.max(PLAN_V,num(S.v,PLAN_V))});
  delete out.snaps;delete out.saved;delete out.extraObjs;out.objs=roofMode?activeStored():S.objs;/* always said, also by a plan that has never had it set */out.wallT=P.wall;
  if(out.underlay&&out.underlay.src)out.underlay=Object.assign({},out.underlay,{src:null,imgKept:true});
  return JSON.parse(JSON.stringify(out))}
function snapTake(name,silent){const list=snaps();const n=(name||'').trim()||('Snapshot '+(list.length+1));const data=snapData();const s={id:uid(),name:n,time:Date.now(),kb:Math.round(JSON.stringify(data).length/1024),data};list.push(s);const kept=!!keptPre(S);keptBoth('snaps',L=>L.push(s));
  const total=list.reduce((a,x)=>a+(x.kb||0),0);if(!silent){/* stored now, not with the next change */markDirty();toast('Snapshot saved: '+n+(S.blocks?'. It keeps where the blocks stand, not the floors inside them':'')+(kept?'. It is the plan without the change you have not accepted yet':'')+(total>2500?' · snapshots now '+(total/1024).toFixed(1)+' MB, consider deleting old ones':''))}return s}
function snapDelete(id){const list=snaps();const i=list.findIndex(s=>s.id===id);if(i<0)return;const nm=list[i].name;if(cmp&&cmp.snapId===id)cmpClear();list.splice(i,1);keptBoth('snaps',L=>{const j=L.findIndex(s=>s.id===id);if(j>=0)L.splice(j,1)});markDirty();toast('Snapshot deleted: '+nm);renderSnaps()}
function snapRestore(id){const s=snaps().find(x=>x.id===id);if(!s)return;if(!confirm('Restore "'+s.name+'"? This replaces the current layout with that snapshot. Your snapshots are kept, and Undo brings the current layout back.'+(S.blocks?'\n\nThe blocks go back to where they stood. The rooms and floors inside them stay as they are now: they are not in this snapshot.':'')))return;
  const noPic=planBackTo(s.data);if(noPic!=null)toast('Restored snapshot: '+s.name+(noPic?' · '+NO_PIC:'')+(S.blocks?' · The blocks are back where they stood; the floors inside them were not in it and are as they were':'')+' · Undo brings the previous layout back. Accepted review issues and revisions stay as they are')}
/* of a site of several blocks only the site's own plan is in it (27 Dec 2026): each block is a plan of its own, with snapshots of its own */
const snapSite=()=>S.blocks?'On a site a snapshot or a revision keeps where the blocks stand and the ground round them, not the rooms and floors inside them. To keep those, open a block and take one there.':'';
const NO_PIC='The picture of its drawing is no longer in this browser: load the drawing again';
/* an earlier state of a plan (a snapshot, a version) with its drawing's own picture, or none: the one under the plan now may be another drawing (26 Dec 2026) */
function planPic(data){const u=data.underlay,n=S.underlay;if(!u||!u.imgKept||u.src)return false;const src=u.uid&&underCache[u.uid]||n&&n.src&&(u.uid&&n.uid===u.uid||/* the same drawing loaded again has another uid */['name','w','h','page'].every(k=>u[k]===n[k]))&&n.src||null;if(src)data.underlay=Object.assign({},u,{src});else if(!u.map)return true;return false}
/* put the plan on screen back to such a state: true or false says whether its drawing's picture is gone, null that it could not be done */
function planBackTo(state){const keep=clone(snaps());cmpClear();const data=Object.assign({},state),noPic=planPic(data);const text=JSON.stringify(Object.assign({},data,{snaps:keep,name:S.name,pid:S.pid}));
  /* in place: same tab, same plan id, one undo step back to what was there */
  let m;try{m=migratePlan(JSON.parse(text))}catch(e){toast('Could not restore: '+(e.message||e));return null}
  const P2=m.plan;ensureBld(P2);if(P2.underlay&&P2.underlay.src){P2.underlay.uid=P2.underlay.uid||uid();underCache[P2.underlay.uid]=P2.underlay.src}
  checkpoint();restoreState(JSON.stringify(Object.assign({objs:P2.objs,locked:P2.locked,name:S.name,u:P2.underlay?Object.assign({},P2.underlay,{src:null}):null,style:P2.style||null,section:P2.section||null,fire:P2.fire||null,notes:P2.notes||'',pins:P2.pins||[],bld:P2.bld||null,/* and the rest of what a plan holds (audit, 23 Dec 2026: north, the axes and the sheets stayed as they were). The accepted issues of the review and the issued revisions are records of what was done, and are left */north:num(P2.north,0),axes:P2.axes||0,site:P2.site||null,guides:P2.guides||[],scenes:P2.scenes||[],comps:P2.comps||null,svz:P2.svz===1?1:0,sheets:P2.sheets||null,elec:P2.elec||null,design:P2.design||null,/* the snapshot's own cost, brief and programme: left out, restoring wiped them */cost:P2.cost||null,brief:P2.brief||null,prog:P2.prog||null,wallT:P2.wallT,roof:false,blocks:siteSnap(P2),part:S.part},/* the brief agreed for it, last (485). A state kept without one says nothing of it, and leaves the one there is */P2.agreed?{agreed:P2.agreed}:null)));
  sel.clear();clashDirty=true;setTimeout(renderFloorUI,0);renderInspector();if(is3D)build3D();return noPic}
/* ---- floors that are only read ----
   A check of the whole building asks for every floor many times over, and each time was a fresh copy of it: on 40 floors that was half the time of a review. While fn runs and nothing in the plan
   changes (a review, the plan checks), each floor is put together once and handed out again. fn, and all it calls, must leave the things it is given as they are: smoke check s-tall-same looks */
let FLOORS=null,KEEP=true;
/* a long text as a short key: 128 bits and the length, so two texts with one key do not happen */
function textKey(s){if(s.length<90)return s;const x=Math.imul,n=s.length;let a=0x811c9dc5,b=0x9e3779b9,c=0x41c6ce57,d=0x2545f491;for(let i=0;i<n;i++){const q=s.charCodeAt(i);a=x(a^q,0x01000193);b=x(b^q,0x5bd1e995);b^=b>>>13;c=x(c+q|0,0x85ebca6b);c^=c>>>16;d=x(d^q,0x9e3779b1);d=d<<13|d>>>19}return[n,a>>>0,b>>>0,c>>>0,d>>>0].join('.')}
function floorsOnce(fn){if(!KEEP||FLOORS&&FLOORS.S===S)return fn();const was=FLOORS;FLOORS={S,m:new Map(),k:new Map(),base:null,bk:'',spr:new Map()};try{return fn()}finally{FLOORS=was}}
/* the same for a generator that reads S in parts (breathe): the floors put together in one part are still there in the next, as long as it is the same plan, and are seen by nothing in between */
function* floorsHeld(g){let H=null;for(;;){if(!KEEP){const q=g.next();if(q.done)return q.value;yield q.value;continue}
  if(!H||H.S!==S)H={S,m:new Map(),k:new Map(),base:null,bk:'',spr:new Map()};const was=FLOORS;let q;FLOORS=H;try{q=g.next()}finally{FLOORS=was}if(q.done)return q.value;yield q.value}}
function floorOnce(p,lid){const F=FLOORS,b=p.bld;let L=F.m.get(lid);if(L)return L.slice();const l=b&&Array.isArray(b.levels)?b.levels.find(x=>x.id===lid):null;if(!l)return null;
  /* the shared layout is copied once for all the floors that have it; a floor with names of its own has copies of those rooms */const nm=l.unique?null:l.names,own=l.unique?clone(l.base||[]):(F.base=F.base||clone(b.typical||[])).map(o=>nm&&o.t==='room'&&nm[o.id]!=null?Object.assign({},o,{name:nm[o.id]}):o);
  L=own.concat(clone((b.cores||[]).filter(c=>coreOn(b,c,b.levels.indexOf(l)))),clone(l.fit||[]),fitsOf(b,l));F.m.set(lid,L);return L.slice()}
/* what is on a floor, as a key: two floors, or one floor before and after a change, with the same key hold the same things in the same order. Worked out once inside floorsOnce */
/* furniture that many floors share (071) has an id of its own on each: the floor is in the key then, unless alike is asked for */
function floorKey(lid,alike){const F=FLOORS||{k:new Map(),bk:''},b=S.bld,l=b.levels.find(x=>x.id===lid),end=!alike&&l.fits&&l.fits.length?'@'+lid:'';let k=F.k.get(lid);if(k)return k+end;const fk=F.fk=F.fk||new Map(),J=v=>textKey(JSON.stringify(v));if(!l.unique&&!F.bk)F.bk=J(b.typical||[]);
  k=[l.unique?J(l.base||[]):F.bk,l.unique?'':J(l.names||{}),J((b.cores||[]).filter(c=>coreOn(b,c,b.levels.indexOf(l)))),J(l.fit||[]),...(l.fits||[]).map(q=>{let t=fk.get(q);if(t==null)fk.set(q,t=q+J(b.fits&&b.fits[q]||[]));return t})].join('|');F.k.set(lid,k);return k+end}
/* what decides which walls and rooms a floor's outline is traced from, besides the floor itself: the wall and gap settings and what is hidden */
const viewKey=()=>textKey(JSON.stringify([/* a measured building hides nothing (050) */MEASURING?1:0,P.wall,P.det&&P.det.gap,P.layers,P.hideCats,P.rcp?1:0,DISC_VIEW||0,is3D?1:0,typeof SU!=='undefined'&&SU&&SU.hidden.size?[...SU.hidden]:0]));
/* what was worked out for a thing, kept by all that it was worked out from (k, a text), so the same floor before and after a change, or one floor above another, is worked out once.
   The oldest goes when there are too many. What stops half-way (aicWatch) is never kept, as nothing comes back from it */
function keepOf(max){const m=new Map();return(k,fn)=>{if(!KEEP)return fn();k=textKey(k);let v=m.get(k);if(v!==undefined){m.delete(k);m.set(k,v);return v}v=fn();if(m.size>=max)m.delete(m.keys().next().value);m.set(k,v);return v}}
/* the things of a floor as they stand in the plan, in the order floorObjsOf gives them, not copied: only for a look at them (what kind, where), by code that changes none of them and keeps none.
   Copies of whole floors that were only looked at were a good part of the time of the drains. floorObjsOf is the one to use for everything else */
function floorSeen(p,lid){const b=p.bld;if(!b||!Array.isArray(b.levels))return p.objs||[];const l=b.levels.find(x=>x.id===lid);if(!l)return null;const nm=l.unique?null:l.names;
  return(l.unique?l.base||[]:b.typical||[]).map(o=>nm&&o.t==='room'&&nm[o.id]!=null?Object.assign({},o,{name:nm[o.id]}):o).concat((b.cores||[]).filter(c=>coreOn(b,c,b.levels.indexOf(l))),fitAll(b,l))}
/* a plan state's objects for one level id, rebuilt the way the editor composes a floor */
function floorObjsOf(p,lid){if(FLOORS&&FLOORS.S===p&&p.bld&&Array.isArray(p.bld.levels))return floorOnce(p,lid);const b=p.bld;if(!b||!Array.isArray(b.levels))return clone(p.objs||[]);const l=b.levels.find(x=>x.id===lid);if(!l)return null;
  const base=clone(l.unique?(l.base||[]):(b.typical||[]));const nm=l.unique?{}:(l.names||{});base.forEach(o=>{if(o.t==='room'&&nm[o.id]!=null)o.name=nm[o.id]});
  return base.concat(clone((b.cores||[]).filter(c=>coreOn(b,c,b.levels.indexOf(l)))),clone(fitAll(b,l)))}
/* every object across the whole building, 'where it is kept|id' -> {o,where}. A floor made unique keeps the ids of the floor it came from, so the id alone is not enough: a change on that
   floor was missed (audit, 23 Dec 2026). as: the plan it is compared with. A floor that is linked in one and unique in the other is read the way the other keeps it, so making a floor unique
   is not a change to everything on it */
function flattenPlan(p,as){const out=new Map();const add=(o,w,k)=>{k+='|'+(o&&o.id);if(o&&o.id!=null&&!out.has(k))out.set(k,{o,where:w})};const b=p.bld;
  if(!b||!Array.isArray(b.levels)){(p.objs||[]).forEach(o=>add(o,'',b?'':'typ'));return out}
  const nm=levelNames(b);const uq=new Set(((as&&as.bld&&as.bld.levels)||[]).filter(l=>l.unique).map(l=>l.id));/* the shared layout is always read, or a plan with every floor unique would lose it */(b.typical||[]).forEach(o=>add(o,'typical','typ'));
  b.levels.forEach(l=>{if(l.unique)(l.base||[]).forEach(o=>add(o,nm[l.id],l.id));else if(uq.has(l.id))(b.typical||[]).forEach(o=>add(o,nm[l.id],l.id));fitAll(b,l).forEach(o=>add(o,nm[l.id],l.id))});
  (b.cores||[]).forEach(o=>add(o,isSite(o)?'site':'cores','all'));(b.roofFit||[]).forEach(o=>add(o,'roof','roof'));return out}
const GEOK=['x','y','w','d','h','r','th','bulge','sill','pts','a','b','drop','tilt','z'];
function objStatus(a,b){if(JSON.stringify(a)===JSON.stringify(b))return'same';for(const k of GEOK)if(JSON.stringify(a[k])!==JSON.stringify(b[k]))return'moved';return'changed'}
function objLabel(o){return o.name||o.code||(o.t==='wall'?(isPaving(o)?pvName(o):o.site==='road'?'Road':o.site==='boundary'?'Site boundary':o.site?'Fence':'Wall'):o.t==='room'?'Room':o.t==='item'?(o.cat||'Item'):o.t==='text'?'Text':o.t==='dim'?'Dimension':o.t==='trunk'?SVC_SYS[svcSys(o)].n:o.t||'Object')}
function snapCompare(id){const s=snaps().find(x=>x.id===id);if(!s)return;try{cmpWith(s.data,s.name,s.id)}catch(e){console.warn('snapshot',e);cmpClear();toast(`"${s.name}" is damaged and cannot be compared`);return}toast('Comparing with: '+s.name+(S.blocks?'. Only where the blocks stand and the ground is compared: open a block to compare its floors':''))}
/* compare the plan now with any earlier plan state (a snapshot, or the plan before an AI change) */
function cmpWith(data,name,id){cmp=cmpOf(data,name,id);render();renderSnaps()}
/* the marks follow the plan: worked out again a moment after each change, Undo and change of floor, by the autosave (080), and on coming down from the roof (660): on the roof itself the floor's own things are not on the drawing. Drawn again only when they are not as they were */
function cmpAgain(){if(!cmp||cmp.snapId==null||AI.pending||VW||roofMode)return;const s=snaps().find(x=>x.id===cmp.snapId);if(!s){cmpClear();return}const k=c=>JSON.stringify([[...c.map],c.removed,c.counts,c.note,['added','removed','modified'].map(q=>c.list[q].map(x=>[x.o.id,x.where,x.st,objLabel(x.o)]))]);
  try{const was=k(cmp);cmp=cmpOf(s.data,s.name,s.id);if(k(cmp)!==was){render();renderSnaps()}}catch(e){console.warn('snapshot',e);cmpClear()}}
function cmpOf(data,name,id){const s={data,name,id,time:Date.now()};ensureBld(S);syncFloorOut(S);
  const cur=flattenPlan(S,s.data),old=flattenPlan(s.data,S);
  const added=[],removed=[],modified=[];
  cur.forEach((v,k)=>{if(!old.has(k))added.push({o:v.o,where:v.where});else{const st=objStatus(v.o,old.get(k).o);if(st!=='same')modified.push({o:v.o,where:v.where,st})}});
  old.forEach((v,k)=>{if(!cur.has(k))removed.push({o:v.o,where:v.where})});
  const curA=roofMode?[]:S.objs,oldRaw=floorObjsOf(s.data,S.bld.active),oldA=!roofMode&&oldRaw||[],oldMap=new Map(oldA.map(o=>[o.id,o])),map=new Map();
  curA.forEach(o=>{if(!oldMap.has(o.id))map.set(o.id,'add');else map.set(o.id,objStatus(o,oldMap.get(o.id))==='same'?'same':'mod')});
  const curIds=new Set(curA.map(o=>o.id));
  return{snapId:s.id,name:s.name,time:s.time,map,/* drawn on the plan, so made safe as anything opened is */removed:oldA.filter(o=>o&&!curIds.has(o.id)).map(o=>normObj(clone(o),new Set())).filter(o=>o&&o!=='unknown'),counts:{added:added.length,removed:removed.length,modified:modified.length},list:{added,removed,modified},note:[oldRaw?'':'This floor did not exist in that snapshot, so everything on it shows as added.',/* one figure for the whole plan, so no object shows it */wallTOk(s.data.wallT)&&s.data.wallT!==P.wall?`Walls round rooms were ${s.data.wallT?fmt(s.data.wallT)+' mm':'none'} then, and are ${P.wall?fmt(P.wall)+' mm':'none'} now.`:''].filter(Boolean).join(' ')};}
function cmpClear(){if(!cmp)return;cmp=null;render();renderSnaps()}
/* ---- revisions and revision clouds: issue a revision (a named snapshot with a number), then compare against it and the changes since are clouded and tagged with the next number ---- */
function revs(){if(!Array.isArray(S.revs))S.revs=[];return S.revs}
function revIssue(desc){const list=revs();const no=list.reduce((m,r)=>Math.max(m,r.no),0)+1;const sn=snapTake(`Rev ${no}${desc?' · '+desc:''}`,true);const rv={no,date:new Date().toISOString(),desc:desc||'',snapId:sn.id};list.push(rv);keptBoth('revs',L=>L.push(rv));dirty=true;markDirty();setStatus();toast(`Issued revision ${no}${desc?': '+desc:''}${S.blocks?'. It keeps where the blocks stand, not the floors inside them':''}${keptPre(S)?'. It is the plan without the change you have not accepted yet':''}`);return no}
function cmpRevNo(){const r=cmp&&revs().find(x=>x.snapId===cmp.snapId);return (r?r.no:revs().reduce((m,x)=>Math.max(m,x.no),0))+1}
function cloudBoxes(){if(!cmp)return[];const pad=500,bx=[];const add=o=>{const pts=[];cmpOutline(o).forEach(sg=>pts.push(...sg.pts));if(!pts.length)return;const b=bboxPts(pts);bx.push({x0:b.x0-pad,y0:b.y0-pad,x1:b.x1+pad,y1:b.y1+pad})};
  cmp.removed.forEach(add);S.objs.forEach(o=>{const st=cmp.map.get(o.id);if(st&&st!=='same')add(o)});
  for(let again=true;again;){again=false;outer:for(let i=0;i<bx.length;i++)for(let j=i+1;j<bx.length;j++){const a=bx[i],b=bx[j];if(a.x0<=b.x1+pad&&b.x0<=a.x1+pad&&a.y0<=b.y1+pad&&b.y0<=a.y1+pad){bx[i]={x0:Math.min(a.x0,b.x0),y0:Math.min(a.y0,b.y0),x1:Math.max(a.x1,b.x1),y1:Math.max(a.y1,b.y1)};bx.splice(j,1);again=true;break outer}}}
  return bx}
/* a scalloped outline round a box, arcs bulging outwards, with a revision triangle on its top-right corner */
function cloudPath(b){const w=b.x1-b.x0,h=b.y1-b.y0,L=Math.max(fs(11),Math.min(1100,(w+h)/18)),side=(a,c)=>{const n=Math.max(2,Math.round(Math.hypot(c[0]-a[0],c[1]-a[1])/L));const o=[];for(let i=1;i<=n;i++)o.push([a[0]+(c[0]-a[0])*i/n,a[1]+(c[1]-a[1])*i/n]);return o};
  const C=[[b.x0,b.y0],[b.x1,b.y0],[b.x1,b.y1],[b.x0,b.y1]];let pts=[];for(let i=0;i<4;i++)pts=pts.concat(side(C[i],C[(i+1)%4]));const r=L*0.53;
  return 'M'+b.x0+' '+b.y0+pts.map(p=>`A${r} ${r} 0 0 1 ${p[0]} ${p[1]}`).join('')+'Z'}
function cloudSVG(){if(!cmp||!P.clouds)return'';const no=cmpRevNo(),T=fs(13);let s='<g class="rev-clouds" style="pointer-events:none">';
  cloudBoxes().forEach(b=>{s+=`<path class="rev-cloud" d="${cloudPath(b)}" fill="none" stroke="#d1453b" stroke-width="${fs(2.2)}" stroke-linejoin="round"/>`;const x=b.x1,y=b.y0;
    s+=`<path d="M${x} ${y-T*1.6}L${x+T*0.95} ${y}L${x-T*0.95} ${y}Z" fill="#fff" stroke="#d1453b" stroke-width="${fs(1.8)}" stroke-linejoin="round"/><text x="${x}" y="${y-T*0.32}" font-size="${T*0.82}" font-weight="700" text-anchor="middle" fill="#d1453b">${no}</text>`});
  return s+'</g>'}
/* the revision table drawn on exports: issued revisions, then the one these clouds belong to */
function revTableSVG(x,y,u){const rows=revs().slice().sort((a,b)=>a.no-b.no).map(r=>[r.no,dstr(r.date),r.desc||'']);const no=cmpRevNo();rows.push([no,dstr(new Date().toISOString()),`Changes since ${cmp?cmp.name:'last issue'} (clouded)`]);
  const rh=u*1.5,W=u*28;let s=`<g font-family="Inter,Arial,sans-serif" font-size="${u*0.8}"><rect x="${x}" y="${y}" width="${W}" height="${rh*(rows.length+1)}" fill="#fff" stroke="#1d2a38" stroke-width="${u*0.06}"/><text x="${x+u*0.5}" y="${y+rh*0.68}" font-weight="700" fill="#1d2a38">REVISIONS</text>`;
  rows.forEach((r,i)=>{const yy=y+rh*(i+1);s+=`<line x1="${x}" y1="${yy}" x2="${x+W}" y2="${yy}" stroke="#1d2a38" stroke-width="${u*0.04}"/><text x="${x+u*1.2}" y="${yy+rh*0.68}" text-anchor="middle" font-weight="700" fill="#d1453b">△${esc(r[0])}</text><text x="${x+u*2.4}" y="${yy+rh*0.68}" fill="#1d2a38">${esc(r[1])}</text><text x="${x+u*8.4}" y="${yy+rh*0.68}" fill="#1d2a38">${esc(String(r[2]).slice(0,60))}</text>`});
  return s+'</g>'}
function setClouds(on){P.clouds=!!on;savePrefs();render();renderSnaps()}
document.addEventListener('click',e=>{if(e.target&&e.target.closest&&e.target.closest('#cmp-cl'))setClouds(!P.clouds)});
function cmpOutline(o){if(o.pts&&o.pts.length>=2)return[{pts:o.pts,closed:o.t==='room'||o.closed}];
  if(o.t==='dim'&&o.a&&o.b)return[{pts:[o.a,o.b],closed:false}];
  if(o.t!=='text'){try{const bl=bodyLocal(o);if(bl&&bl.length)return bl.map(p=>({pts:toW(o,p),closed:true}))}catch(e){}}
  const b=objBox(o);return[{pts:[[b.x0,b.y0],[b.x1,b.y0],[b.x1,b.y1],[b.x0,b.y1]],closed:true}]}
function cmpSVG(){if(!cmp)return'';const col={add:'#2e9e5b',mod:'#e0a008',same:'#9aa3ab',rem:'#d1453b'},sw=fs(2.6);let s='';
  const path=(o,c,dash,fill)=>{cmpOutline(o).forEach(seg=>{if(!seg.pts||seg.pts.length<2)return;const d='M'+seg.pts.map(p=>p[0]+' '+p[1]).join('L')+(seg.closed?'Z':'');s+=`<path d="${d}" fill="${fill?c:'none'}" fill-opacity="${fill?0.1:0}" stroke="${c}" stroke-width="${sw}"${dash?` stroke-dasharray="${fs(9)} ${fs(6)}"`:''} stroke-linejoin="round" stroke-linecap="round"/>`})};
  cmp.removed.forEach(o=>path(o,col.rem,true,true));
  S.objs.forEach(o=>{const st=cmp.map.get(o.id);if(!st||st==='same')return;path(o,col[st],st==='mod',false)});
  return s+cloudSVG()}
function cmpDetail(){if(!cmp)return'';const row=(title,arr,cls)=>{if(!arr.length)return'';const li=arr.slice(0,14).map(x=>`<li>${esc(objLabel(x.o))}${x.where?` <span class="muted">· ${esc(x.where)}</span>`:''}${x.st==='moved'?' — moved/resized':x.st==='changed'?' — edited':''}</li>`).join('');const more=arr.length>14?`<li class="muted">…and ${arr.length-14} more</li>`:'';return `<div class="cmp-grp ${cls}"><div class="cmp-h">${title} (${arr.length})</div><ul>${li}${more}</ul></div>`};
  return `<div class="cmp-detail">${row('Added',cmp.list.added,'g-add')}${row('Changed',cmp.list.modified,'g-mod')}${row('Removed',cmp.list.removed,'g-rem')}</div>`}
function renderSnaps(){const body=$('#snap-body');if(!body||$('#snap-modal').hidden)return;const list=snaps();
  let h=`<div class="row" style="justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px"><span class="row" style="gap:6px;margin:0"><button class="btn sm primary" id="snap-take">Take snapshot now</button><button class="btn sm" id="rev-issue" title="Save a numbered revision (a snapshot) to compare and cloud against later">Issue revision</button></span><label style="font-size:13px"><input type="checkbox" id="snap-onsave" ${P.snapOnSave?'checked':''}> Snapshot on every save</label></div>`+(S.blocks?`<p class="muted" data-snapsite style="margin:0 0 10px">${snapSite()}</p>`:'');
  if(cmp)h+=`<div class="snap-cmp"><b>Comparing with "${esc(cmp.name)}"</b> <button class="btn sm ghost" id="snap-exit">Exit compare</button><label class="rev-cl"><input type="checkbox" id="snap-clouds"${P.clouds?' checked':''}> Revision clouds round the changes, tagged △${cmpRevNo()}</label><div class="cmp-sum"><span class="cmp-add">${cmp.counts.added} added</span> · <span class="cmp-mod">${cmp.counts.modified} changed</span> · <span class="cmp-rem">${cmp.counts.removed} removed</span> across the building</div>${cmp.note?`<div class="muted" style="font-size:12px">${esc(cmp.note)}</div>`:''}${S.blocks?'<div class="muted" style="font-size:12px">Only where the blocks stand and the ground round them: a change inside a block is not counted here.</div>':''}${cmpDetail()}</div>`;
  if(revs().length)h+=`<div class="sec">Revisions</div><table class="sch revs"><tbody>${revs().slice().sort((a,b)=>b.no-a.no).map(r=>`<tr><td style="color:#d1453b;font-weight:700">△${esc(r.no)}</td><td>${dstr(r.date)}</td><td>${esc(r.desc||'')}</td><td style="text-align:right">${snaps().some(x=>x.id===r.snapId)?`<button class="btn sm" data-snap-cmp="${esc(r.snapId)}">Compare</button>`:'<span class="muted">snapshot deleted</span>'}</td></tr>`).join('')}</tbody></table><div class="sec">Snapshots</div>`;
  if(!list.length)h+=`<p class="muted" style="margin:12px 0">No snapshots yet. Take one to capture the building now, then compare after making changes.</p>`;
  else h+='<div class="snap-list">'+list.slice().reverse().map(s=>`<div class="snap-row"><div class="snap-meta"><b>${esc(s.name)}</b><span class="muted">${new Date(s.time).toLocaleString()}${s.kb?' · '+(s.kb>=1024?(s.kb/1024).toFixed(1)+' MB':esc(s.kb)+' KB'):''}</span></div><div class="snap-acts"><button class="btn sm ${cmp&&cmp.snapId===s.id?'primary':''}" data-snap-cmp="${esc(s.id)}">${cmp&&cmp.snapId===s.id?'Comparing':'Compare'}</button><button class="btn sm ghost" data-snap-rest="${esc(s.id)}">Restore</button><button class="btn sm ghost" data-snap-del="${esc(s.id)}" aria-label="Delete snapshot">✕</button></div></div>`).join('')+'</div>';
  body.innerHTML=h}
$('#m-snaps')&&$('#m-snaps').addEventListener('click',()=>{closePops();$('#snap-modal').hidden=false;renderSnaps()});
$('#snap-close')&&$('#snap-close').addEventListener('click',()=>{$('#snap-modal').hidden=true});
$('#snap-modal')&&$('#snap-modal').addEventListener('click',e=>{if(e.target===$('#snap-modal'))$('#snap-modal').hidden=true});
$('#snap-body')&&$('#snap-body').addEventListener('click',e=>{const t=e.target.closest('[data-snap-cmp],[data-snap-rest],[data-snap-del],#snap-take,#snap-exit,#rev-issue');if(!t)return;
  if(t.id==='snap-take'){const nm=prompt('Name this snapshot:','Snapshot '+new Date().toLocaleString());if(nm===null)return;snapTake(nm);renderSnaps();return}
  if(t.id==='snap-exit'){cmpClear();return}
  if(t.id==='rev-issue'){const d=prompt(`Issue revision ${revs().reduce((m,r)=>Math.max(m,r.no),0)+1}. What is it for? (e.g. PDR issue, CDR comments incorporated)`,'');if(d===null)return;revIssue(d.trim());renderSnaps();return}
  if(t.dataset.snapCmp){snapCompare(t.dataset.snapCmp);return}
  if(t.dataset.snapRest){snapRestore(t.dataset.snapRest);return}
  if(t.dataset.snapDel){const sn=snaps().find(s=>s.id===t.dataset.snapDel);if(confirm('Delete the snapshot "'+(sn&&sn.name||'')+'"? This cannot be undone.'))snapDelete(t.dataset.snapDel);return}});
$('#snap-body')&&$('#snap-body').addEventListener('change',e=>{if(e.target.id==='snap-clouds'){setClouds(e.target.checked);return}if(e.target.id==='snap-onsave'){P.snapOnSave=e.target.checked;savePrefs();toast(P.snapOnSave?'A snapshot will be taken on each save':'Snapshot on save turned off')}});
document.addEventListener('click',e=>{if(e.target&&e.target.id==='cmp-x')cmpClear()});

