/* ================= services: typed service runs and risers ================= */
/* Goal step G1, slices 1 and 2 (owner, 18 Dec 2026): building services as real, typed objects that a person can draw by hand.

   A RUN is the object ceiling trunking always was, t 'trunk', and now also says which system it is.
     pts    the line on plan (mm). A run drawn with the Services tool is ONE STRAIGHT PIECE: exactly two points (owner, 18 Dec 2026: one run per
            straight piece, as Carpentry). A saved typed run with more points is split into its pieces when the plan is opened (svcSplit).
            Old trunking with no system keeps all its points and its old look: it is never split.
     sys    the system, a key of SVC_SYS below. Absent means old cable trunking, drawn exactly as trunking was before services
     w h    the section: width and height in mm. A pipe keeps its diameter in both and is drawn round in 3D
     sd     the level, as the top's distance below the SLAB SOFFIT, the underside of the slab above (owner, 18 Dec 2026: services are always
            measured down from the soffit, never from a ceiling). The soffit is the floor's ceiling height plus its ceiling void. OR
     z      the level, as the underside's height above the floor, OR
     drop   only in old data: the top's distance below the floor's ceiling, as trunking always had. Old trunking with no system keeps it, and a
            typed run saved with it stays exactly where it was; Details shows it from the soffit and writes sd when the level is next changed.
            A run stores one of the three, never more: z when it is there, otherwise sd, otherwise drop
     fall   a fall along a piece, as 1 in fall (40 is 1:40); absent means level. With it, the level above (z, sd or drop) is the level of the HIGH end, so
            changing the fall keeps the upstream end where it is (backlog item "Drainage falls", 20 Dec 2026)
     low    with a fall: which end is lower, 0 the start, 1 the end (absent: the end)
     col    a colour of the user's own; absent means the system's colour
     label  the user's own text on the plan in place of the code and size
   Pieces are loose objects (not grouped, as Carpentry's are not). What joins them is worked out each time the plan is drawn, never stored (svcJoints):
     a bend     two or more pieces of one system that end on the same point at the same level: the corner is closed on plan and in 3D
     a set      the same, but at different levels: a short vertical piece at that point joins them. It appears when a level is changed and goes when the levels match

   A RISER is a vertical run through floors: an ordinary item (t 'item', cat 'Services', shape 'riser') kept once for the building in bld.cores with
   from / to floors, exactly as lifts, stairs and shafts are, so it shows on every floor it passes and an edit on any floor edits the one riser.
     sys    the system        w d   the section on plan (a pipe keeps its diameter in both)        x y r   where it stands
     from to   the bottom and top floors (level ids; empty means the lowest and the highest floor)   label   the user's own text
   It runs from the bottom floor's finished floor level to the top floor's slab soffit: it ends where that floor's horizontal runs are, under the slab,
   and does not break through the slab above the last floor it serves.

   DRAWING ONLY. Nothing here sizes, spaces, slopes or checks a service. Every number below is a starting value for drawing chosen for this tool:
   the sizes are NOT engineering sizes, the colours are NOT a drawing standard, the starting levels are NOT a coordination standard, and the gap and
   length used by Pass under and Pass over are NOT clearances from any code. They are plain tables so they can be edited; all are listed in docs/geometry-schema.md. */
/* sd: the level a new run of that system starts at, as the distance from the slab soffit down to its top. FOUR BANDS, 50 apart, so that the
   kinds of service do not land on top of each other when first drawn: air ducts 30, pipes 380 (below the deepest duct, 300, plus 50),
   cable tray and trunking 530 (below the largest pipe, 100, plus 50); the data cable tray 730, 100 under the cable
   tray (rule ELE-36, the one level here that is from a rule). With the starting sizes that is 780 deep in all. Systems in one band share a
   starting level; two of them that cross are separated by hand with Pass under or Pass over. These are drawing defaults chosen for this app,
   NOT a coordination standard: the order and the gaps are the owner's to approve as rules later. (The first build gave each of the ten systems
   its own band; that came to 1,920 deep, more than a ceiling space holds, and put trunking 1.8 m below the ceiling, so it was changed on 18 Dec 2026.)
   Old trunking with no system keeps the 30 below the floor's ceiling it always had. */
const SVC_SYS={
  sa:{n:'Supply air duct',code:'SA',w:400,h:300,col:'#1b9aaa',sd:30},
  ra:{n:'Return air duct',code:'RA',w:400,h:300,col:'#b89b14',sd:30},
  ea:{n:'Exhaust air duct',code:'EA',w:300,h:250,col:'#9a6a3c',sd:30},
  chw:{n:'Chilled water pipe',code:'CHW',w:100,h:100,round:true,col:'#7a5fd0',sd:380},
  spm:{n:'Sprinkler main',code:'SPM',w:100,h:100,round:true,col:'#d2478f',sd:380},
  spb:{n:'Sprinkler branch',code:'SPB',w:40,h:40,round:true,col:'#dd77aa',sd:380},
  /* rising mains (469-fire-a-layout.js): red, as rule SVC-D03 has them painted. The size is a start; the layout takes it from rule MEC-10 */
  drm:{n:'Dry rising main',code:'DRM',w:100,h:100,round:true,col:'#c0271c',sd:380},
  wrm:{n:'Wet rising main',code:'WRM',w:150,h:150,round:true,col:'#8f1d2c',sd:380},
  dw:{n:'Domestic water pipe',code:'DW',w:50,h:50,round:true,col:'#4f7fa8',sd:380},
  dr:{n:'Drainage pipe',code:'DR',w:100,h:100,round:true,col:'#6e7a2e',sd:380},
  ct:{n:'Cable tray',code:'CT',w:300,h:100,col:'#e8711a',sd:530},
  /* cable trunking keeps the grey it always had (col null: the theme's grey on the plan and in 3D) */
  tr:{n:'Cable trunking',code:'TR',w:150,h:100,col:null,sd:530},
  /* data and telephone cables, apart from the power cables above. It starts 100 under the power tray: rule ELE-36 puts it lowest in a stack, 100 clear of the next tray */
  dt:{n:'Data cable tray',code:'DT',w:100,h:50,col:'#0f8a5f',sd:730}};
/* Pass under and Pass over: the gap left between the two runs, and how far the lowered or raised stretch carries on past each side of the run it passes.
   Starting values for drawing, not clearances; the user changes them in Details (kept in P.svc.gap and P.svc.side) */
const SVC_PASS={gap:50,side:150};
var svcStripEl=null,svcMode='run',svcRise={from:'',to:''};
/* (declared as functions so that code in earlier files can call them while the app is still starting) */
function svcHas(k){return typeof k==='string'&&Object.prototype.hasOwnProperty.call(SVC_SYS,k)}
/* the two that are drawn as an open tray */function svcOpenTray(k){return k==='ct'||k==='dt'}
function svcSys(o){return o&&svcHas(o.sys)?o.sys:'tr'}
function isRiser(o){return !!o&&o.t==='item'&&o.shape==='riser'}
function svcRun(o){return !!o&&o.t==='trunk'&&!!o.pts&&o.pts.length>=2}
/* a piece: a typed run of exactly two points */
function svcPiece(o){return svcRun(o)&&svcHas(o.sys)&&o.pts.length===2}
/* the floor's ceiling height, and the slab soffit above it (ceiling + ceiling void): both above the floor, mm. svcDatum holds another floor's pair while the
   Building view draws that floor */
var svcDatum=null;
const svcCeil=()=>svcDatum?svcDatum.ceil:S.bld?lvVal(S.bld,bldLevel(S),'ceiling'):2800;
const svcVoid=()=>svcDatum?svcDatum.sof-svcDatum.ceil:Math.max(0,S.bld?lvVal(S.bld,bldLevel(S),'void'):BLD_DEF.void);
const svcSoffit=()=>svcCeil()+svcVoid();
/* the finished floor level of the floor being edited, in mm (L1 is 0) */
const svcFloor=()=>{if(!S.bld)return 0;const r=levelStack(S.bld)[S.bld.levels.indexOf(bldLevel(S))];return r?r.ffl:0};
const svcKey=()=>svcHas(P.svc&&P.svc.sys)?P.svc.sys:'tr';
const svcKind=()=>svcMode==='riser'?'riser':'run';
const svcPassNum=k=>{const v=P.svc&&P.svc[k];return v>=0&&v!==''&&v!=null?+v:SVC_PASS[k]};
/* what the next drawn run will be: the system, its section and its level (the user's own for that system if they set them, otherwise the table's) */
function svcSpec(sys){sys=svcHas(sys)?sys:svcKey();const T=SVC_SYS[sys],u=(P.svc&&P.svc.def&&P.svc.def[sys])||{};
  let w=u.w>0?u.w:sys==='tr'?(+P.trunkW||T.w):T.w,h=u.h>0?u.h:sys==='tr'?(+P.trunkH||T.h):T.h;if(T.round)h=w;
  /* in One zone (455-services-zone.js) every system starts at the same level */const sd0=svcZoneOn()?SVC_ZONE.sd:T.sd,sd=u.sd>=0?+u.sd:sd0;return{sys,w,h,by:P.svc&&P.svc.by==='z'?'z':'sd',sd,z:u.z>=0?+u.z:Math.max(0,svcSoffit()-sd0-h),bend:svcBendNew(sys)}}
const svcSize=(sys,w,h)=>SVC_SYS[sys].round?'ø'+r1(w):r1(w)+'×'+r1(h);
/* one new piece, or (more than two points) one object for the whole line, which only old code paths and tests still make */
/* a new run carries its bend style (459-services-bends.js); a run with none, as every run before, is square */
function svcNew(pts,sys){const sp=svcSpec(sys),o={id:uid(),t:'trunk',sys:sp.sys,pts,w:sp.w,h:sp.h,bend:sp.bend,gid:null};if(sp.by==='z')o.z=sp.z;else o.sd=sp.sd;return o}
/* a drawn line: one run per straight piece */
function svcMake(pts,sys){const out=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];if(Math.hypot(b[0]-a[0],b[1]-a[1])<1)continue;out.push(svcNew([a.slice(),b.slice()],sys))}return out}
/* a saved typed run with more than two points becomes its pieces: the first keeps the id, each keeps the system, section, level, colour, label and group.
   Old trunking with no system is left exactly as it is */
function svcSplit(list,seen){if(!Array.isArray(list)||!list.some(o=>o&&o.t==='trunk'&&typeof o.sys==='string'&&o.sys&&Array.isArray(o.pts)&&o.pts.length>2))return list;const out=[];
  list.forEach(o=>{if(!(o&&o.t==='trunk'&&typeof o.sys==='string'&&o.sys&&Array.isArray(o.pts)&&o.pts.length>2)){out.push(o);return}
    /* a line that falls keeps falling: each piece's high end is lowered by the fall up to it */const F=+o.fall>0?+o.fall:0,cum=[0];for(let i=1;i<o.pts.length;i++)cum.push(cum[i-1]+Math.hypot(o.pts[i][0]-o.pts[i-1][0],o.pts[i][1]-o.pts[i-1][1]));const tot=cum[cum.length-1];
    for(let i=0;i<o.pts.length-1;i++){const n=Object.assign({},o,{pts:[o.pts[i].slice(),o.pts[i+1].slice()]});if(i){let id=o.id+'-'+(i+1);if(seen&&seen.has(id))id=uid();n.id=id}if(seen)seen.add(n.id);
      if(F){const dl=(o.low===0?tot-cum[i+1]:cum[i])/F;if(typeof n.z==='number')n.z=Math.round((n.z-dl)*10)/10;else if(typeof n.sd==='number')n.sd=Math.round((n.sd+dl)*10)/10;else n.drop=Math.round(((+n.drop||0)+dl)*10)/10}out.push(n)}});return out}
/* where a run sits on its floor: underside and top above the floor, the top's distance below the slab soffit (sd) and below the floor's ceiling (drop) */
/* bot, top, sd and drop are the stored level: the high end's when the piece falls. e: the start's and the end's [{bot, top}]; dz: the drop from the
   high end to the low end; mbot: the lowest underside (for headroom and false ceilings) */
function svcLevel(o,ceil){ceil=ceil==null?svcCeil():ceil;const sof=ceil+svcVoid(),h=Math.max(20,+o.h||100),by=typeof o.z==='number'&&isFinite(o.z)?'z':typeof o.sd==='number'&&isFinite(o.sd)?'sd':'drop',
    top=by==='z'?o.z+h:by==='sd'?sof-o.sd:ceil-(+o.drop||0),F=svcFall(o),dz=F?svcLen(o)/F.n:0,t0=F&&F.low===0?top-dz:top,t1=F&&F.low===1?top-dz:top;
  return{by,bot:top-h,top,sd:sof-top,drop:ceil-top,ceil,sof,h,fall:F?F.n:0,low:F?F.low:1,dz,e:[{bot:t0-h,top:t0},{bot:t1-h,top:t1}],mbot:top-h-dz}}
/* the fall of a piece: {n, low} (1 in n; low 0 the start is lower, 1 the end) or null when it is level. Only a typed straight piece falls */
function svcFall(o){const n=o?+o.fall:0;return n>0&&isFinite(n)&&svcPiece(o)?{n,low:o.low===0?0:1}:null}
/* the level at a place along a run, t 0 at its start to 1 at its end: {bot, top} */
function svcLvAt(o,t,ceil){const lv=svcLevel(o,ceil),k=Math.max(0,Math.min(1,+t||0)),top=lv.e[0].top+(lv.e[1].top-lv.e[0].top)*k;return{bot:top-lv.h,top}}
/* set a piece's stored level from its high end's underside (the same way it is stored now: z, or sd for sd and drop) */
function svcSetHi(n,bot,by,sof){const h=Math.max(20,+n.h||100);delete n.drop;if(by==='z'){n.z=Math.round(bot*10)/10;delete n.sd}else{n.sd=Math.max(0,Math.round((sof-bot-h)*10)/10);delete n.z}}
const svcLen=o=>{let t=0;for(let i=0;i<o.pts.length-1;i++)t+=Math.hypot(o.pts[i+1][0]-o.pts[i][0],o.pts[i+1][1]-o.pts[i][1]);return t};
/* a toast when something just drawn or placed is hidden in Layers, so it does not seem to vanish */
function svcHiddenNote(o){const k=isDev(o)?devSysOf(o):svcSys(o);if(!LY('svc'))toast('Services are hidden: show the Services tag in Tags to see it');else if(!LY('sv_'+k))toast(SVC_SYS[k].n+' ('+SVC_SYS[k].code+') is hidden in Tags, under Services')}
const svcColor=(o,dark)=>o.col||SVC_SYS[svcSys(o)].col||(dark?'#8a9097':'#b4b9bd');
/* in 3D a piece that clashes is tinted red (453-services-clash.js) */
const svcClr=(o,dark)=>{const c=svcPaint(svcSys(o),o.col,dark);return svc3DIds.has(o.id)?svcRed(c):c};
/* ---- the true 3D box of one piece (for the 3D view now, and for a clash check later) ----
   a, b    the piece's start and end on plan, mm          w, h   its section
   zb      its underside above its floor, mm              floor  that floor's finished level in the building, mm (0 for a single floor)
   opt     {shape:'round'} for a pipe: the box is then the bounding box and dia is the diameter. rise: how much higher its underside is at b than at a
           (a piece that falls); z0 and z1 are then the lowest underside and the highest top, and za, zb the underside at a and at b.
           {vert:true,d,ang} for a vertical piece (a set, a riser): a and b are the same point, w by d is its section on plan turned by ang, h is how tall it is
   Gives the centre line, the length, the plan corners and the levels: z0 z1 above the floor, wz0 wz1 in the building. */
function svcBox(a,b,w,h,zb,floor,opt){floor=+floor||0;opt=opt||{};const shape=opt.shape==='round'?'round':'rect';
  if(opt.vert){const g=+opt.ang||0,d=opt.d>0?+opt.d:w,u=[Math.cos(g),Math.sin(g)],n=[-u[1],u[0]],kx=d/2,ky=w/2,c=(i,j)=>[a[0]+u[0]*kx*i+n[0]*ky*j,a[1]+u[1]*kx*i+n[1]*ky*j];
    return{vert:true,shape,dia:shape==='round'?w:0,a:[a[0],a[1]],b:[a[0],a[1]],len:h,w,d,h,ang:g,u,n,cx:a[0],cy:a[1],z0:zb,z1:zb+h,floor,wz0:floor+zb,wz1:floor+zb+h,plan:[c(-1,1),c(1,1),c(1,-1),c(-1,-1)]}}
  const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),u=len?[dx/len,dy/len]:[1,0],n=[-u[1],u[0]],k=w/2,rise=+opt.rise||0,lo=zb+Math.min(0,rise),hi=zb+h+Math.max(0,rise);
  return{vert:false,shape,dia:shape==='round'?w:0,a:[a[0],a[1]],b:[b[0],b[1]],len,w,h,ang:Math.atan2(dy,dx),u,n,cx:(a[0]+b[0])/2,cy:(a[1]+b[1])/2,z0:lo,z1:hi,rise,za:zb,zb:zb+rise,floor,wz0:floor+lo,wz1:floor+hi,
    plan:[[a[0]+n[0]*k,a[1]+n[1]*k],[b[0]+n[0]*k,b[1]+n[1]*k],[b[0]-n[0]*k,b[1]-n[1]*k],[a[0]-n[0]*k,a[1]-n[1]*k]]}}
/* ---- what joins the pieces on this floor: worked out from the runs, never stored ----
   ends   'id:0' or 'id:1' (a piece's start or end) -> how far its drawn solid carries on past that end (half a width at a bend of a duct, tray or trunking)
   bends  the points where pieces of one system meet at one level        sets   the points where they meet at different levels, with the vertical piece's size */
function svcJoints(ceil){ceil=ceil==null?svcCeil():ceil;const at=new Map(),ends=new Map(),bends=[],sets=[],C=[];
  S.objs.forEach(o=>{if(!svcRun(o)||!svcHas(o.sys))return;[0,o.pts.length-1].forEach((pi,e)=>{const p=o.pts[pi],k=o.sys+'|'+Math.round(p[0])+'|'+Math.round(p[1]);let L=at.get(k);if(!L)at.set(k,L=[]);L.push({o,e,p})})});
  at.forEach(L=>{if(L.length<2||new Set(L.map(x=>x.o.id)).size<2)return;/* the level at the end that is on this point (a piece that falls is lower at one end) */const lv=L.map(x=>svcLevel(x.o,ceil).e[x.e]),o0=L[0].o,round=!!SVC_SYS[o0.sys].round,p=L[0].p,z0=Math.min(...lv.map(v=>v.bot)),z1=Math.max(...lv.map(v=>v.top)),w=Math.max(...L.map(x=>Math.max(20,+x.o.w||150))),ids=L.map(x=>x.o.id),col=svcColor(o0);
    const es=L.map(x=>x.e);if(lv.every(v=>Math.abs(v.bot-lv[0].bot)<0.5)){const b={p,sys:o0.sys,round,w,z0,z1,ids,es,col:o0.col||SVC_SYS[o0.sys].col};bends.push(b);C.push({kind:'bend',J:b,L});if(!round)L.forEach(x=>ends.set(x.o.id+':'+x.e,Math.max(20,+x.o.w||150)/2))}
    else{const q=o0.pts[L[0].e?0:o0.pts.length-1],d=round?w:Math.max(...L.map(x=>Math.max(20,+x.o.h||100)));const st={p,sys:o0.sys,round,w,d,ang:Math.atan2(p[1]-q[1],p[0]-q[0]),z0,z1,ids,es,col:o0.col||SVC_SYS[o0.sys].col,lv:L.map((x,i)=>({id:x.o.id,bot:lv[i].bot,top:lv[i].top}))};sets.push(st);C.push({kind:'set',J:st,L})}});
  /* the fittings of runs with 45° or Curved bends: the pieces are cut back and the fitting fills the gap (459-services-bends.js) */svcFits(C,{ends},ceil);
  /* drops: a run end that comes down to the unit under it (457-services-drops.js) */
  return{ends,bends,sets,drops:svcDropsOf(S.objs,ceil,at)}}
/* every straight piece of a run as a box. e0 and e1 say how far the drawn solid carries on past the piece's start and end: half a width at a bend,
   so the corner closes (a bend inside one object, or with another piece that ends on the same point); nothing at a free end or at a set.
   Old trunking with no system keeps its half width at both ends, as it was always drawn */
function svcBoxes(o,ceil,floor,J){if(!svcRun(o))return[];const lv=svcLevel(o,ceil),w=Math.max(20,+o.w||150),h=Math.max(20,+o.h||100),old=!svcHas(o.sys),out=[],n=o.pts.length,round=!old&&!!SVC_SYS[o.sys].round;if(!old&&!J)J=svcJoints(ceil);
  for(let i=0;i<n-1;i++){const a=o.pts[i],b=o.pts[i+1];if(Math.hypot(b[0]-a[0],b[1]-a[1])<1)continue;const rise=lv.dz?lv.e[1].bot-lv.e[0].bot:0,bx=svcBox(a,b,w,h,lv.dz?lv.e[0].bot:lv.bot,floor==null?svcFloor():floor,round||rise?{shape:round?'round':'rect',rise}:null);
    bx.id=o.id;bx.sys=svcSys(o);bx.i=i;bx.e0=old?w/2:i>0?(round?0:w/2):(J.ends.get(o.id+':0')||0);bx.e1=old?w/2:i<n-2?(round?0:w/2):(J.ends.get(o.id+':1')||0);out.push(bx)}return out}
/* the vertical piece of every set on this floor, as boxes from the same function */
/* (a set with a 45° or curved fitting has no vertical piece: the fitting is its solid) */
function svcSetBoxes(ceil,floor,J){J=J||svcJoints(ceil);const f=floor==null?svcFloor():floor;return J.sets.filter(s=>!s.fit).map(s=>{const b=svcBox(s.p,s.p,s.w,s.z1-s.z0,s.z0,f,{vert:true,d:s.d,ang:s.ang,shape:s.round?'round':'rect'});b.set=true;b.sys=s.sys;b.ids=s.ids;b.id=s.ids[0];b.s=s;return b})}
/* how much of a set is vertical run: the step between the levels (its whole height less one section) */
/* the piece whose size the upright part of a change of level has: the largest that meets there, so that it is booked to a size that is drawn */const svcSetOf=s=>s.ids.map(byId).filter(Boolean).sort((a,b)=>b.w*b.h-a.w*a.h)[0]||null;
const svcSetRise=s=>s.fit?0:Math.max(0,s.z1-s.z0-s.d);
/* ---- risers ---- */
function svcRiserNew(p,sys){const sp=svcSpec(sys),T=SVC_SYS[sp.sys];return{id:uid(),t:'item',code:'RISER-'+T.code,name:T.n+' riser',cat:'Services',shape:'riser',sys:sp.sys,w:sp.w,d:sp.h,h:0,a:0,seats:0,cf:0,cb:0,nests:false,rate:null,pts:null,x:Math.round(p[0]),y:Math.round(p[1]),r:0,gid:null,label:'',from:svcRise.from||null,to:svcRise.to||null}}
/* the floors a riser passes: indexes into the building's levels, bottom and top */
const svcRiserRange=(o,b)=>{b=b||S.bld;return b?coreRange(b,o):[0,0]};
/* one box per floor a riser passes, each on that floor's own level: floor to floor below the top floor, floor to slab soffit on the top floor */
function svcRiserBoxes(o,b){b=b||S.bld;const sys=svcSys(o),/* a riser's width is along x on the plan and its depth along y; the box takes the depth along its first direction, so it is turned a quarter */opt={vert:true,d:o.d,ang:(o.r||0)*Math.PI/180+Math.PI/2,shape:SVC_SYS[sys].round?'round':'rect'},mk=(h,ffl,i,id)=>{const x=svcBox([o.x,o.y],[o.x,o.y],o.w,h,0,ffl,opt);x.riser=true;x.id=o.id;x.sys=sys;x.lv=i;x.level=id;return x};
  if(!b)return[mk(svcSoffit(),0,0,null)];const st=levelStack(b),[lo,hi]=coreRange(b,o),out=[];for(let i=lo;i<=hi;i++)out.push(mk(i<hi?st[i].ftf:st[i].ceiling+Math.max(0,st[i].void),st[i].ffl,i,b.levels[i].id));return out}
const svcRiserHeight=(o,b)=>svcRiserBoxes(o,b).reduce((a,x)=>a+x.h,0);
/* every service box on the floor being edited: runs, sets, and this floor's piece of each riser */
function svcAllBoxes(){const ceil=svcCeil(),f=svcFloor(),J=svcJoints(ceil),out=[],li=S.bld?S.bld.levels.indexOf(bldLevel(S)):0;S.objs.forEach(o=>{if(svcRun(o))out.push(...svcBoxes(o,ceil,f,J));else if(isRiser(o))out.push(...svcRiserBoxes(o).filter(x=>x.lv===li))});return out.concat(svcSetBoxes(ceil,f,J))}
/* ---- crossings on plan ---- */
/* bot, top: the lowest underside and the highest top; b0, b1 the underside at a and at b (they differ where the piece falls); h its height. svcSegAt: the level at a place along it */
function svcSegs(ceil){ceil=ceil==null?svcCeil():ceil;const out=[];S.objs.forEach(o=>{if(!svcRun(o))return;const lv=svcLevel(o,ceil),w=Math.max(20,+o.w||150),b0=lv.e[0].bot,b1=lv.dz?lv.e[1].bot:b0;for(let i=0;i<o.pts.length-1;i++){const a=o.pts[i],b=o.pts[i+1];out.push({o,i,a,b,w,h:lv.h,b0,b1,bot:Math.min(b0,b1),top:Math.max(b0,b1)+lv.h,x0:Math.min(a[0],b[0]),x1:Math.max(a[0],b[0]),y0:Math.min(a[1],b[1]),y1:Math.max(a[1],b[1])})}});return out}
const svcSegAt=(A,t)=>{const bot=A.b0+(A.b1-A.b0)*t;return{bot,top:bot+A.h}};
/* where two pieces cross inside both (not at an end): how far along each (0 to 1), their lengths and the sine of the angle between them */
function svcCross(A,B){if(A.x1<B.x0||B.x1<A.x0||A.y1<B.y0||B.y1<A.y0)return null;const rx=A.b[0]-A.a[0],ry=A.b[1]-A.a[1],sx=B.b[0]-B.a[0],sy=B.b[1]-B.a[1],den=rx*sy-ry*sx;if(Math.abs(den)<1e-9)return null;
  const qx=B.a[0]-A.a[0],qy=B.a[1]-A.a[1],t=(qx*sy-qy*sx)/den,u=(qx*ry-qy*rx)/den,LA=Math.hypot(rx,ry),LB=Math.hypot(sx,sy);if(t*LA<1||(1-t)*LA<1||u*LB<1||(1-u)*LB<1)return null;return{t,u,LA,LB,sin:Math.abs(den)/(LA*LB)}}
/* the breaks to draw: where two runs cross and one is wholly below the other, the lower one is drawn with a small gap either side of the upper one
   (the drafting convention for "passes under"). Runs at the same level, or overlapping in height, are drawn through as before. id -> [[from,to] along the piece, 0 to 1] */
function svcBreaks(segs){const br=new Map(),g=Math.max(60,fs(3)),n=segs.length;if(n<2)return br;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const A=segs[i],B=segs[j];if(A.o===B.o||A.x1<B.x0||B.x1<A.x0||A.y1<B.y0||B.y1<A.y0)continue;const c=svcCross(A,B);if(!c)continue;/* the levels where they cross */const la=svcSegAt(A,c.t),lb=svcSegAt(B,c.u),lowA=la.top<=lb.bot+0.5,lowB=lb.top<=la.bot+0.5;if(!lowA&&!lowB)continue;
    const lo=lowA?A:B,up=lowA?B:A;if(!svcPiece(lo.o))continue;const L=lowA?c.LA:c.LB,t=lowA?c.t:c.u,half=(up.w/2/Math.max(0.2,c.sin)+g)/L;let a=br.get(lo.o.id);if(!a)br.set(lo.o.id,a=[]);a.push([Math.max(0,t-half),Math.min(1,t+half)])}
  return br}
/* ---- plan ---- */
function svcPlanSVG(o,isSel,cuts){const typed=svcHas(o.sys),col=o.col||SVC_SYS[svcSys(o)].col,full='M'+o.pts.map(p=>p[0]+' '+p[1]).join('L');let d=full;
  if(cuts&&cuts.length&&o.pts.length===2){const a=o.pts[0],b=o.pts[1],P2=t=>(a[0]+(b[0]-a[0])*t)+' '+(a[1]+(b[1]-a[1])*t),cs=cuts.slice().sort((x,y)=>x[0]-y[0]);let t=0;d='';cs.forEach(c=>{if(c[0]>t+1e-6)d+=`M${P2(t)}L${P2(c[0])}`;t=Math.max(t,c[1])});if(t<1-1e-6)d+=`M${P2(t)}L${P2(1)}`;if(!d)d=`M${P2(0)}L${P2(0)}`}
  return`<path data-id="${o.id}" class="trunk${typed?' svc':''}${isSel?' sel':''}" d="${d}" stroke-width="${o.w}"${col&&!isSel?` style="stroke:${col}"`:''}/><path class="trunk-c" d="${d}" style="pointer-events:none"/>`}
/* the code and size along the longest piece (the user's label in its place when there is one); old trunking keeps its bare size at its middle point */
function svcPlanLabel(o,devs,avoid){if(!svcHas(o.sys)&&!o.label){const c=o.pts[Math.floor(o.pts.length/2)];return`<text class="it-lbl" x="${c[0]}" y="${c[1]}" font-size="${fs(10)}" text-anchor="middle" dominant-baseline="central">${o.w}×${o.h}</text>`}
  let best=null;for(let i=0;i<o.pts.length-1;i++){const a=o.pts[i],b=o.pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!best||L>best.L)best={a,b,L}}
  const sys=svcSys(o),F=svcFall(o),txt=o.label||SVC_SYS[sys].code+' '+svcSize(sys,o.w,o.h)+(F?' 1:'+r1(F.n):'');/* a piece too short for its text carries none (a line with many short pieces would be all text) */if(!o.label&&best.L*V.k<txt.length*6.2)return'';
  /* the text is put where no device on this run is under it: the middle if it is free, else a place either side, else it is left out (the devices carry the code) */let f=0.5;if(devs&&devs.length&&best.L>0){const half=txt.length*fs(3.3),clear=t=>devs.every(q=>{const al=((q.x-best.a[0])*(best.b[0]-best.a[0])+(q.y-best.a[1])*(best.b[1]-best.a[1]))/best.L;return Math.abs(al-t*best.L)>half+Math.max(q.w,q.d,fs(10))/2+fs(4)});f=[0.5,0.3,0.7,0.18,0.82].find(t=>t*best.L>half&&(1-t)*best.L>half&&clear(t));if(f==null)return''}
  let g=Math.atan2(best.b[1]-best.a[1],best.b[0]-best.a[0])*180/Math.PI;if(g>90)g-=180;else if(g<=-90)g+=180;
  /* and clear of room names and areas, riser labels and the run labels already placed (454-services-ends.js): the first free place along the piece, else none */
  if(avoid){const at=t=>svcTxtBox(best.a[0]+(best.b[0]-best.a[0])*t,best.a[1]+(best.b[1]-best.a[1])*t,txt,fs(10),g),half=txt.length*fs(3.3),dc=t=>!devs||devs.every(q=>{const al=((q.x-best.a[0])*(best.b[0]-best.a[0])+(q.y-best.a[1])*(best.b[1]-best.a[1]))/best.L;return Math.abs(al-t*best.L)>half+Math.max(q.w,q.d,fs(10))/2+fs(4)}),ok=t=>t*best.L>half&&(1-t)*best.L>half&&dc(t)&&!avoid.some(b=>svcHitBox(at(t),b));
    if(!ok(f)){const f0=f;f=[0.3,0.7,0.4,0.6,0.18,0.82,0.1,0.9,0.25,0.75].find(ok);if(f==null){if(!o.label)return'';f=f0}}avoid.push(at(f))}
  const cx=best.a[0]+(best.b[0]-best.a[0])*f,cy=best.a[1]+(best.b[1]-best.a[1])*f;
  return`<text class="it-lbl svc-lbl" x="${cx}" y="${cy}" font-size="${fs(10)}" stroke-width="${fs(3)}" text-anchor="middle" dominant-baseline="central"${Math.abs(g)>0.01?` transform="rotate(${Math.round(g*100)/100} ${cx} ${cy})"`:''}>${esc(txt)}</text>`}
/* all the runs of the plan: lower ones first so an upper run is drawn over a lower one, then the closed corners and the marks of the sets.
   A set's mark is a ring with a dot at the point where the run changes level */
/* a system hidden in Layers (and anything hidden by SketchUp's Hide) is left out: its runs, its corners and level changes, and the breaks it would make in a run under it */
function svcPlanAll(labels){const ceil=svcCeil(),R=S.objs.filter(o=>svcRun(o)&&visible(o));if(!R.length)return{is:'',an:''};const J=svcJoints(ceil),br=svcFitCuts(J,svcBreaks(svcSegs(ceil).filter(x=>visible(x.o))));let is='',an='';
  /* the devices on each run, so the run's text keeps clear of them */const dv=new Map();if(labels)S.objs.forEach(q=>{if(isDev(q)&&q.on){let a=dv.get(q.on);if(!a)dv.set(q.on,a=[]);a.push(q)}});
  /* see-through (owner's review, 20 Dec 2026): the runs and their corners in one group drawn at SVC_SEE, so desks under a duct show; each piece's outline solid on top. A run too thin on screen to show an outline stays solid */
  const avoid=labels?svcLblAvoid():null;lblTaken=avoid;let fill='',ol='';const thin=w=>w*V.k<4;
  R.map((o,i)=>[o,svcLevel(o,ceil).bot,i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).forEach(([o])=>{const sv=svcPlanSVG(o,sel.has(o.id),br.get(o.id));if(thin(Math.max(20,+o.w||150)))is+=sv;else{fill+=sv;ol+=svcOutline(o,br.get(o.id),sel.has(o.id)?'var(--accent)':svcColor(o))}});
  /* labels in order of length, so the longest runs get the first choice of place */if(labels)R.map(o=>[o,svcLen(o)]).sort((a,b)=>b[1]-a[1]).forEach(([o])=>{an+=svcPlanLabel(o,dv.get(o.id),avoid)});
  J.bends.forEach(b=>{if(!svcShown(b.sys))return;if(b.fit){const f=svcFitPlan(b,b.col||'#9aa1a8',thin(b.w));if(thin(b.w))is+=f.fill;else{fill+=f.fill;ol+=f.ol}return}const c=`<circle class="svc-j" cx="${b.p[0]}" cy="${b.p[1]}" r="${b.w/2}" fill="${b.col||'#9aa1a8'}"/>`;if(thin(b.w))is+=c;else fill+=c});
  if(fill)is+=`<g class="svc-see" opacity="${SVC_SEE}">${fill}</g>`+ol;
  J.sets.forEach(s=>{if(!svcShown(s.sys))return;const r=Math.max(s.w/2,fs(5));is+=`<circle class="svc-set" cx="${s.p[0]}" cy="${s.p[1]}" r="${r}" stroke-width="${fs(1.5)}" style="stroke:${s.col||'#9aa1a8'}"/><circle class="svc-set-d" cx="${s.p[0]}" cy="${s.p[1]}" r="${Math.max(r*0.3,fs(1.6))}"/>`});
  is+=svcDropSVG(J);
  return{is,an}}
/* a riser on plan: its section at true size in the system colour with one diagonal across it (the mark for "passes through the floor") */
function svcRiserSVG(o){const sys=svcSys(o),hw=o.w/2,hd=o.d/2,col=o.col||SVC_SYS[sys].col||'#9aa1a8',k=Math.SQRT1_2;
  return SVC_SYS[sys].round?`<ellipse class="b svc-r" rx="${hw}" ry="${hd}" style="fill:${col}"/><path class="d" d="M${-hw*k} ${hd*k}L${hw*k} ${-hd*k}"/>`:`<rect class="b svc-r" x="${-hw}" y="${-hd}" width="${o.w}" height="${o.d}" style="fill:${col}"/><path class="d" d="M${-hw} ${hd}L${hw} ${-hd}"/>`}
/* its code beside it: "SA riser", or the user's label */
/* (laid out in 454-services-ends.js so that labels in a shaft never run into each other) */
function svcRiserLabels(){return svcRiserLay().an}
/* the band under the pointer while a run is being drawn */
function svcGhost(all){const sp=svcSpec(),c=SVC_SYS[sp.sys].col||'#9aa1a8';return`<path d="M${all.map(p=>p[0]+' '+p[1]).join('L')}" fill="none" stroke="${c}" stroke-width="${sp.w}" stroke-linejoin="round" opacity=".35" style="pointer-events:none"/>`}
function svcRiseText(o){const b=S.bld;if(!b||b.levels.length<2)return'floor to ceiling';const nm=levelNames(b),[lo,hi]=coreRange(b,o);return lo===hi?nm[b.levels[lo].id]:nm[b.levels[lo].id]+' to '+nm[b.levels[hi].id]}
function svcHint(){const sp=svcSpec(),n=polyPts?polyPts.length:0,T=SVC_SYS[sp.sys];
  if(svcKind()==='riser')return`<b>Services · ${T.n} riser</b>${tT('Click')} where the riser stands · ${svcSize(sp.sys,sp.w,sp.h)} mm · ${svcRiseText(svcRise)} (change in Details) · Esc to stop`;
  return`<b>Services · ${T.n}</b>`+(n===0?`${tT('Click')} where the run starts · ${svcSize(sp.sys,sp.w,sp.h)} mm, ${sp.by==='z'?fmt(sp.z)+' above the floor':fmt(sp.sd)+' below the soffit'} (change in Details) · shown on the Services tag`:`${tT('Click')} the next point · type a length and Enter · Enter, double-click or right-click to end`)}
/* a click with the tool in Riser mode: one riser where it was clicked; the tool stays on */
function svcPlaceRiser(p){const o=svcRiserNew(p);if(S.bld){const[lo,hi]=coreRange(S.bld,o),li=S.bld.levels.indexOf(bldLevel(S));if(li<lo||li>hi){toast('This floor is not between the riser\'s bottom and top floors. Change them in Details, or go to a floor it passes.');return}}
  addObjs([o],false);sel=new Set([o.id]);updateHint();render();renderInspector();if(is3D)build3D();svcHiddenNote(o)}
/* ---- 3D: one solid per straight piece, a ball at a pipe's bend, a vertical piece at a set; all from the boxes a clash check will use ---- */
function svcSolid(K,b,mtl){const{THREE,s}=K;let geo;
  if(b.vert)geo=b.shape==='round'?new THREE.CylinderGeometry(b.w/2*s,b.w/2*s,b.h*s,24):new THREE.BoxGeometry(b.d*s,b.h*s,b.w*s);
  /* a piece that falls is the same solid tilted along its length: its length along the slope, turned about its own cross axis */
  else{const L=(Math.hypot(b.len,b.rise||0)+(b.e0||0)+(b.e1||0))*s;if(b.shape==='round'){geo=new THREE.CylinderGeometry(b.w/2*s,b.w/2*s,L,24);geo.rotateZ(Math.PI/2)}else geo=new THREE.BoxGeometry(L,b.h*s,b.w*s)}
  const m=new THREE.Mesh(geo,mtl),k=b.vert?0:((b.e1||0)-(b.e0||0))/2,dz=b.vert||!b.len?0:k*(b.rise||0)/b.len;m.position.set((b.cx+b.u[0]*k)*s,((b.z0+b.z1)/2+dz)*s,(b.cy+b.u[1]*k)*s);m.rotation.y=-b.ang;if(!b.vert&&b.rise)m.rotation.z=Math.atan2(b.rise,b.len);m.castShadow=true;return m}
function svcModelAll(group,K,ceilH,sub,sofH){const keep=svcDatum;svcDatum={ceil:ceilH,sof:sofH==null?ceilH+svcVoid():sofH};try{svcModelAll2(group,K,ceilH,sub)}finally{svcDatum=keep}}
function svcModelAll2(group,K,ceilH,sub){const{THREE,mat,s,dark}=K,J=svcJoints(ceilH),mats=new Map(),M=(c,sys,red)=>{const k=c+'|'+(sys||'')+(red?'!':'');let m=mats.get(k);if(!m)mats.set(k,m=mat(c,Object.assign({__hl:0.4},sys?svcPaintOpt(sys,red):{})));return m},tag=(m,id,kind)=>{if(!sub)m.userData.id=id;if(kind)m.userData.svc=kind;group.add(m)};
  S.objs.forEach(o=>{if(!svcRun(o)||!visible(o))return;const sy=svcSys(o),mtl=M(svcClr(o,dark),sy,svc3DIds.has(o.id)),open=svcOpenTray(o.sys)&&svcFinOn();svcBoxes(o,ceilH,0,J).forEach(b=>tag(open?svcTray(K,svcBoxPath(b),b.w,b.h,mtl,M('#23272c')):svcSolid(K,b,mtl),o.id))});
  /* a fitting (45° or curved, 459-services-bends.js) is one swept solid in the run's colour, red when a piece it joins clashes */const fc=x=>{const own=(byId(x.ids[0])||{}).col,c=svcPaint(x.sys,own,dark),red=x.ids.some(id=>svc3DIds.has(id));return M(red?svcRed(c):c,x.sys,red)},fit=x=>svcOpenTray(x.sys)&&svcFinOn()?svcTray(K,x.fit.path,x.fit.w,x.fit.h,fc(x),M('#23272c')):svcFitMesh(K,x.fit,fc(x));
  J.bends.forEach(b=>{if(!svcShown(b.sys))return;if(b.fit){tag(fit(b),b.ids[0],'bend');return}if(!b.round)return;const m=new THREE.Mesh(new THREE.SphereGeometry(b.w/2*s,20,12),fc(b));m.position.set(b.p[0]*s,(b.z0+b.z1)/2*s,b.p[1]*s);m.castShadow=true;tag(m,b.ids[0],'ball')});
  J.sets.forEach(x=>{if(x.fit&&svcShown(x.sys))tag((!svcOpenTray(x.sys)&&svcSetTaper(K,x,ceilH,fc(x)))||fit(x),x.ids[0],'offset')});
  svcSetBoxes(ceilH,0,J).forEach(b=>{const x=b.s;svcShown(x.sys)&&tag(svcSolid(K,b,fc(x)),b.id,'set')});
  svcDropBoxes(ceilH,0,J).forEach((b,i)=>{const s=J.drops[i];svcShown(s.sys)&&tag(svcSolid(K,b,fc(s)),b.id,'drop')})
  /* hanger rods, clamps, bearers, flanges and couplings: 3D only, never in the checks (461-services-supports.js); the Tags option Supports and joints */if(LY('sv_sup'))svcSupports(group,K,ceilH,J);
  /* the slab the rods hang from, in Walk */if(S.objs.some(o=>svcRun(o)&&visible(o)))svcSlab(group,K,svcSoffit())}
/* a riser's piece on the floor being built: g stands at the riser's place on that floor. In the Building view (top given) a floor below the riser's top floor
   carries it up to the next floor, so the pieces stack into one solid; on its top floor, and on a single floor, it stops at the slab soffit */
function svcRiserModel(o,g,K,sofH,ftf,lvI){const{mat,dark}=K,up=ftf!=null&&S.bld&&coreRange(S.bld,o)[1]>lvI,b=svcBox([0,0],[0,0],o.w,up?ftf:sofH,0,0,{vert:true,d:o.d,ang:Math.PI/2,shape:SVC_SYS[svcSys(o)].round?'round':'rect'}),m=svcSolid(K,b,mat(svcClr(o,dark),Object.assign({__hl:0.4},svcPaintOpt(svcSys(o),svc3DIds.has(o.id)))));m.userData.svc='riser';g.add(m)}
/* ---- Details for a selected run ---- */
const svcSysOpts=cur=>Object.keys(SVC_SYS).map(k=>`<option value="${k}"${k===cur?' selected':''}>${SVC_SYS[k].n} (${SVC_SYS[k].code})</option>`).join('');
/* the level the user did not type, worked out from the floor's ceiling height */
function svcLevelNote(o){const lv=svcLevel(o),old=!svcHas(o.sys),d=Math.round(old?lv.drop:lv.sd),what=old?'ceiling':'soffit',at=fmt(old?lv.ceil:lv.sof);
  return(lv.by==='z'?`Top ${d>=0?fmt(d)+' mm below':fmt(-d)+' mm above'} the ${what} (${what} at ${at}).`:`Underside ${fmt(lv.bot)} mm above the floor (${what} at ${at}).`)+(lv.dz?` That is the high end, the ${lv.low?'start':'end'}; the ${lv.low?'end':'start'} is ${fmt(Math.round(lv.dz))} mm lower.`:'')}
/* the level both ways, top and underside, so two runs can be compared */
function svcLevelRows(o){const lv=svcLevel(o),bl=v=>{const d=Math.round(lv.sof-v);return d>=0?fmt(d)+' below soffit':fmt(-d)+' above soffit'},ab=v=>fmt(Math.round(v));
  /* a piece that falls: both ends, the high one first */
  if(lv.dz){const hi=lv.e[1-lv.low],lo=lv.e[lv.low],nm=['start','end'];return`<dt>Top, high end (${nm[1-lv.low]})</dt><dd>${bl(hi.top)} · ${ab(hi.top)} above floor</dd><dt>Underside, low end (${nm[lv.low]})</dt><dd data-svclow>${bl(lo.bot)} · ${ab(lo.bot)} above floor</dd>${svcCeilRow(o,{bot:lo.bot,top:hi.top,ceil:lv.ceil,sof:lv.sof})}`}
  return`<dt>Top</dt><dd>${bl(lv.top)} · ${fmt(lv.top)} above floor</dd><dt>Underside</dt><dd>${bl(lv.bot)} · ${fmt(lv.bot)} above floor</dd>${svcCeilRow(o,lv)}`}
/* where the run is against the ceiling of the room it is in: a measured distance, no judgement (whether a service may hang below a ceiling is a design decision) */
function svcCeilRow(o,lv){const a=o.pts[0],b=o.pts[o.pts.length-1],r=roomAt((a[0]+b[0])/2,(a[1]+b[1])/2),c=roomCeil(r,lv.ceil,lv.sof),nm=c.kind==='own'?'False ceiling':'Ceiling';
  if(c.kind==='open')return`<dt>Ceiling</dt><dd data-svcfc="open">none: the room is open to the soffit</dd>`;
  const txt=lv.bot>=c.h-0.5?`${fmt(lv.bot-c.h)} above it`:lv.top<=c.h+0.5?`${fmt(c.h-lv.top)} below it`:`across it: underside ${fmt(c.h-lv.bot)} below, top ${fmt(lv.top-c.h)} above`;
  return`<dt>${nm} at ${fmt(c.h)}</dt><dd data-svcfc="${lv.bot>=c.h-0.5?'above':lv.top<=c.h+0.5?'below':'across'}">this run is ${txt}</dd>`}
function svcSizeFields(sys,w,h,attr,second){return SVC_SYS[sys].round?`<label>Diameter (mm)<input type="number" ${attr}="dia" value="${r1(w)}" min="1" step="5"></label><span></span>`:`<label>Width (mm)<input type="number" ${attr}="w" value="${r1(w)}" step="25"></label><label>${second?'Depth':'Height'} (mm)<input type="number" ${attr}="${second||'h'}" value="${r1(h)}" step="25"></label>`}
/* old: old trunking with no system, which keeps its level from the floor's ceiling; every typed run is set from the slab soffit */
function svcLevelFields(by,drop,z,attr,old,hi){const k=old?'drop':'sd',nm=old?'Drop below ceiling':'Drop below soffit',at=hi?', high end':'';return`<label class="full">Level set by<select ${attr}="lvlby"><option value="${k}"${by!=='z'?' selected':''}>${nm}</option><option value="z"${by==='z'?' selected':''}>Height above floor</option></select></label>`+(by==='z'?`<label>Underside above floor${at} (mm)<input type="number" ${attr}="z" value="${r1(z)}" step="25" min="0"></label>`:`<label>${nm}${at} (mm)<input type="number" ${attr}="${k}" value="${r1(drop)}" step="25" min="0"></label>`)+'<span></span>'}
/* the fall of a piece, as 1 in N, and which end is lower (backlog item "Drainage falls"). The figures the drainage check asks for are in 456-services-fall.js */
function svcFallFields(o){const F=svcFall(o);return`<label>Fall (1 in N)<input type="text" inputmode="decimal" data-f="fall" value="${F?'1:'+r1(F.n):'level'}" placeholder="level" autocomplete="off" spellcheck="false"></label><label>Lower end<select data-f="low"><option value="1"${!F||F.low?' selected':''}>End</option><option value="0"${F&&!F.low?' selected':''}>Start</option></select></label>`}
/* what the fall does, in words: the drop over the piece and its length along the slope */
function svcFallNote(o){const lv=svcLevel(o);if(!lv.dz)return'Level: no fall. Type a fall as 1:40 (or 40) to make it fall toward the lower end; level for none.';const L=svcLen(o);
  return`Falls 1:${r1(lv.fall)} toward the ${lv.low?'end':'start'}: ${fmt(Math.round(lv.dz))} mm lower over ${fmt(Math.round(L))} mm on plan, ${fmt(Math.round(Math.hypot(L,lv.dz)))} mm along the slope. Changing the fall keeps the high end where it is.`}
/* the other runs a piece crosses on plan, for Pass under and Pass over */
function svcCrossings(o){if(!svcPiece(o))return[];const segs=svcSegs().concat(S.objs.filter(isBeam).map(q=>strBeamSeg(q,svcSoffit()))),A=segs.find(s=>s.o===o),out=[];if(!A)return out;segs.forEach(B=>{if(B.o===o)return;const c=svcCross(A,B);if(!c)return;const la=svcSegAt(A,c.t),lb=svcSegAt(B,c.u);out.push({B,c,rel:la.top<=lb.bot+0.5?'below it':lb.top<=la.bot+0.5?'above it':'at its level'})});return out.sort((x,y)=>x.c.t-y.c.t)}
const svcRunName=o=>{if(isBeam(o))return'beam '+beamText(o);const sys=svcSys(o);return SVC_SYS[sys].n+' '+SVC_SYS[sys].code+' '+svcSize(sys,o.w,o.h)};
function svcDetails(o){const sys=svcSys(o),T=SVC_SYS[sys],lv=svcLevel(o),n=o.pts.length-1,base=T.col||'#b4b9bd',typed=svcHas(o.sys),X=svcCrossings(o),J=typed?svcJoints():null,mySets=J?J.sets.filter(s=>s.ids.includes(o.id)):[];
  return`<p class="big">${T.n}</p><p class="muted">${T.code} · ${n} ${n===1?'run':'runs'} · overlaps allowed</p>
    <div class="fld" style="margin-top:8px"><label class="full">System<select data-f="sys">${svcSysOpts(sys)}</select></label>${svcSizeFields(sys,o.w,o.h,'data-f')}${svcLevelFields(lv.by,typed?lv.sd:lv.drop,lv.bot,'data-f',!typed,!!lv.dz)}${svcPiece(o)?svcFallFields(o)+svcBendField('data-f',svcBendOf(o),true):''}
    <label class="full">Label<input type="text" data-f="label" value="${esc(o.label||'')}" placeholder="${esc(T.code+' '+svcSize(sys,o.w,o.h))}"></label></div>
    <p class="muted" data-svcout>${svcLevelNote(o)}</p>${svcPiece(o)?`<p class="muted" data-svcfall>${svcFallNote(o)}</p>${svcStepHTML(o)}<p class="muted" data-svcbend>${svcBendNote()}</p>`:''}${typed?'<p class="muted">The soffit is the underside of the slab above. Services are measured down from it, never from a ceiling.</p>':''}
    <div class="sec">Level</div><dl class="kv" data-svclv>${svcLevelRows(o)}</dl>
    ${mySets.map(s=>{const other=s.lv.filter(v=>v.id!==o.id);return`<p class="muted" data-svcset>Changes level here: ${s.fit?(s.fit.style==='45'?'a 45° piece':'a curved offset'):'a vertical piece'} joins it to a run with its underside ${fmt(other.length?other[0].bot:s.z0)} above the floor (this one ${fmt(lv.bot)}).</p>`}).join('')}
    ${svcPiece(o)?svcBendFloorHTML(sys):''}
    ${X.length?`<div class="sec">Crossings</div>${X.map(x=>`<div class="svc-x"><p class="muted">Crosses ${esc(svcRunName(x.B.o))}, now ${x.rel}.</p><div class="row"><button class="btn sm" type="button" data-svcpass="under" data-oid="${x.B.o.id}" data-seg="${x.B.i}">Pass under</button><button class="btn sm" type="button" data-svcpass="over" data-oid="${x.B.o.id}" data-seg="${x.B.i}">Pass over</button></div></div>`).join('')}
    <div class="fld"><label>Gap (mm)<input type="number" data-sp="gap" value="${r1(svcPassNum('gap'))}" min="0" step="10"></label><label>Carry on each side (mm)<input type="number" data-sp="side" value="${r1(svcPassNum('side'))}" min="0" step="10"></label></div>
    <p class="muted">Pass under and Pass over cut this run in three about the crossing and move the middle piece below or above the other run by the gap. The numbers are starting values for drawing, not clearances from a code.</p>`:''}
    <div class="sec">Measures</div><dl class="kv"><dt>${typed&&n===1?'Length':'Total length'}${lv.dz?' on plan':''}</dt><dd>${fmt(svcLen(o))} mm</dd>${lv.dz?`<dt>Along the slope</dt><dd>${fmt(Math.round(Math.hypot(svcLen(o),lv.dz)))} mm</dd><dt>Drop</dt><dd>${fmt(Math.round(lv.dz))} mm</dd>`:''}</dl>
    <div class="sec">Colour</div><div class="paintpal">${TRUNK_COLORS.map(([nm,c])=>`<button type="button" class="psw${(o.col||'').toLowerCase()===c.toLowerCase()?' on':''}" data-trunkc="${c}" title="${esc(nm)}" style="background:${c}"></button>`).join('')}<label class="psw pcustom" title="Any colour" style="background:${o.col||base}"><input type="color" value="${o.col||base}" data-trunkwheel></label></div>
    <div class="row">${o.col?'<button class="btn sm" type="button" data-svc="syscol">System colour</button>':''}${typed?'':'<button class="btn sm" type="button" data-act="addpt">Add points</button>'}</div>
    <p class="muted" style="margin-top:8px">${typed?'Drag an end to move it. Each straight piece is its own run.':'Drag a point to move it. Alt-click a point to remove it.'} Shown on the Services tag.</p>`}
/* one Details field. 1: changed; 2: changed and the panel must be drawn again; 0: not a value to take */
function svcField(o,f,v,el){const n=num(v,NaN);
  switch(f){
    case 'sys':{if(!svcHas(v)||(v===o.sys))return 0;const sp=svcSpec(v);o.sys=v;o.w=sp.w;o.h=sp.h;return 2}
    case 'w':case 'h':if(!(n>0))return 0;o[f]=n;if(SVC_SYS[svcSys(o)].round)o.w=o.h=n;break;
    case 'dia':if(!(n>0))return 0;o.w=o.h=n;break;
    case 'drop':o.drop=Math.max(0,num(v,0));delete o.z;delete o.sd;break;
    case 'sd':o.sd=Math.max(0,num(v,0));delete o.z;delete o.drop;break;
    case 'z':if(!(n>=0))return 0;o.z=n;delete o.drop;delete o.sd;break;
    case 'lvlby':{const lv=svcLevel(o);if(v==='z'){o.z=Math.max(0,Math.round(lv.bot));delete o.drop;delete o.sd}else if(v==='sd'){o.sd=Math.max(0,Math.round(lv.sd));delete o.z;delete o.drop}else{o.drop=Math.max(0,Math.round(lv.drop));delete o.z;delete o.sd}return 2}
    case 'label':if(v)o.label=String(v).slice(0,60);else delete o.label;break;
    /* the bend style, for the whole run: every piece joined end to end in this system (459-services-bends.js) */
    case 'bend':return svcBendSet(o,v);
    /* the fall: 1:40, 1 in 40, 1/40 or 40; level, 0 or nothing for none. The high end stays where it is (the stored level is the high end's) */
    case 'fall':{if(!svcPiece(o))return 0;const t=String(v||'').trim().toLowerCase();if(t===''||t==='level'||t==='0'||t==='none'){if(o.fall==null)return 0;delete o.fall;delete o.low;break}
      const m=t.match(/^(?:1\s*(?::|in|\/)\s*)?(\d+(?:\.\d+)?)$/);if(!m)return 0;const N=+m[1];if(!(N>=1&&N<=10000))return 0;o.fall=Math.round(N*10)/10;if(o.low!==0)o.low=1;break}
    case 'low':{if(!svcPiece(o))return 0;const k=v==='0'?0:1;if(k)delete o.low;else o.low=0;if(o.fall!=null&&!k)o.low=0;else if(o.fall!=null)o.low=1;break}
    default:return 0}
  const out=$('#p-sel [data-svcout]');if(out)out.textContent=svcLevelNote(o);const lr=$('#p-sel [data-svclv]');if(lr)lr.innerHTML=svcLevelRows(o);const fl=$('#p-sel [data-svcfall]');if(fl)fl.textContent=svcFallNote(o);const st=$('#p-sel [data-svcsteps]');if(st)st.outerHTML=svcStepHTML(o);return 1}
/* ---- Pass under, Pass over: this run is cut in three about the crossing and the middle piece goes below or above the other run by the gap.
   The vertical pieces that join it are the sets the levels then make. One undo step. Nothing is done unless the user asks for it ---- */
/* how far the solid a piece's end joins reaches along the piece: the main a branch comes off, the next piece at a bend, its own riser (one system;
   sprinkler main and branch count as one). [start, end] in mm, 0 at a free end. A dip near a joint starts clear of it, or there would be a new clash
   between the joined solid and the vertical piece (owner's report, 20 Dec 2026: a return branch passed under a supply main next to its tee) */
function svcJoinReach(o){const a=o.pts[0],b=o.pts[1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),out=[0,0],who=[null,null];if(L<1)return{reach:out,who};const u=[(b[0]-a[0])/L,(b[1]-a[1])/L],fam=svcFam(svcSys(o));
  const take=(e,r,q)=>{if(r>out[e]){out[e]=r;who[e]=q}};
  S.objs.forEach(q=>{if(q===o)return;
    if(svcRun(q)&&svcHas(q.sys)&&svcFam(q.sys)===fam){const qw=Math.max(20,+q.w||150)/2;if(!runNear(q,a,qw*1.5+3)&&!runNear(q,b,qw*1.5+3))return;for(let i=0;i<q.pts.length-1;i++){const qa=q.pts[i],qb=q.pts[i+1],ql=Math.hypot(qb[0]-qa[0],qb[1]-qa[1]);if(ql<1)continue;const qu=[(qb[0]-qa[0])/ql,(qb[1]-qa[1])/ql],qn=[-qu[1],qu[0]];
      [a,b].forEach((p,e)=>{const dir=e?[-u[0],-u[1]]:u,al=(p[0]-qa[0])*qu[0]+(p[1]-qa[1])*qu[1],ac=(p[0]-qa[0])*qn[0]+(p[1]-qa[1])*qn[1];if(al<-qw-1||al>ql+qw+1||Math.abs(ac)>qw+1)return;
        /* across the other piece: the distance to its far side along this one; along it (an end to end bend): its half width, the corner */const r=dir[0]*qn[0]+dir[1]*qn[1];take(e,Math.abs(r)>0.2?(r>0?qw-ac:qw+ac)/Math.abs(r):qw,q)})}}
    else if(isRiser(q)&&svcFam(svcSys(q))===fam){const P=svcCcItemPoly(q);[a,b].forEach((p,e)=>{if(!svcCcIn(p,{P}))return;const dir=e?[-u[0],-u[1]]:u;take(e,Math.max(0,...P.map(v=>(v[0]-p[0])*dir[0]+(v[1]-p[1])*dir[1])),q)})}});
  return{reach:out,who}}
/* the work of Pass under or Pass over, with no undo step and nothing redrawn: {ok, why} and, when done, what changed so it can be put back
   (svcPassUndo). Offset crossings (455-services-zone.js) tries one and puts it back when it would make a new clash */
function svcPassDo(id,oid,seg,dir){const o=byId(id),q=byId(oid);if(!svcPiece(o)||!(svcRun(q)||isBeam(q)))return{ok:false,why:'Only a straight service run can pass under or over another run.'};const ceil=svcCeil(),sof=svcSoffit(),segs=svcSegs(ceil).concat(isBeam(q)?strBeamSeg(q,sof):[]),A=segs.find(s=>s.o===o),B=segs.find(s=>s.o===q&&s.i===seg),c=A&&B&&svcCross(A,B);
  if(isBeam(q)&&(!c||dir>0))return{ok:false,why:strPassWhy(dir,c)};
  if(!c)return{ok:false,why:'These two runs no longer cross'};
  /* a drain that falls never makes a U-bend: the water would have to rise again out of the dip */
  const FA=svcFall(o);if(FA&&o.sys==='dr')return{ok:false,why:`A drainage pipe that falls cannot ${dir<0?'dip under':'rise over'} another run: the bend would hold water. Lower the drain from its high end (its level, or its fall), or move the other run.`};
  /* the levels where they cross. Where either one falls, the dip keeps clear of the other over the whole crossing: the slope across the other's width is added */
  const la=svcSegAt(A,c.t),lb=svcSegAt(B,c.u),sA=(A.b1-A.b0)/c.LA,sB=(B.b1-B.b0)/c.LB,mA=Math.abs(sA)*B.w/2/Math.max(0.2,c.sin),mB=Math.abs(sB)*A.w/2/Math.max(0.2,c.sin);
  const gap=svcPassNum('gap'),side=svcPassNum('side'),hA=A.h,nb=dir<0?lb.bot-mB-gap-hA-mA:lb.top+mB+gap+mA,act=dir<0?'pass under':'pass over';
  if(isBeam(q)){const w=strPassWhy(dir,c,nb);if(w)return{ok:false,why:w}}
  if(dir<0&&nb<0)return{ok:false,why:'No room to pass under: the piece would go below the floor.'};
  if(dir>0&&nb+hA>sof+0.5)return{ok:false,why:'No room to pass over: the piece would go above the slab soffit.'};
  const thick=SVC_SYS[o.sys].round?A.w:hA,L=c.LA,tL=c.t*L,Bh=B.w/2/Math.max(0.2,c.sin),half=Bh+side+thick/2;
  /* a 45° or curved bend (459-services-bends.js) takes length along the run for the change of level: the fitting is centred on the cut, so the cut moves
     out by half its length and the dipped piece keeps the clearance it had with a square step. Next to a joint it is made tighter to fit (a steeper slope,
     a smaller radius), down to a square step; the fitting the plan then draws is never longer than the one allowed for here */
  const Ti=svcBendT(svcBendOf(o),nb-botA0(A,c),thick);let T0=Ti,T1=Ti;
  /* next to a joint the vertical piece goes between the joined solid and the run crossed: the side gap is kept where there is length for it,
     shared out where there is less, and the pass is refused where the vertical piece does not fit at all */
  const J=svcJoinReach(o),jn=q2=>q2?(isRiser(q2)?SVC_SYS[svcSys(q2)].n+' riser':svcRunName(q2)):'';
  let d0=Math.max(0,tL-half-T0/2),d1=Math.min(L,tL+half+T1/2);
  if(J.reach[0]>0){let lo=J.reach[0]+thick/2,hi=tL-Bh-thick/2;if(lo>hi+0.5)return{ok:false,why:`No room to ${act} here: the crossing is ${fmt(Math.max(0,tL-Bh-J.reach[0]))} mm clear of where this run joins the ${jn(J.who[0])}, and the drop needs ${fmt(thick)} mm. Move the crossing, or set this run's level.`};
    T0=Math.min(Ti,Math.max(0,hi-lo));lo+=T0/2;hi-=T0/2;d0=Math.max(tL-half-T0/2,Math.min(lo+side,(lo+hi)/2))}
  if(J.reach[1]>0){let hi=L-J.reach[1]-thick/2,lo=tL+Bh+thick/2;if(lo>hi+0.5)return{ok:false,why:`No room to ${act} here: the crossing is ${fmt(Math.max(0,L-J.reach[1]-tL-Bh))} mm clear of where this run joins the ${jn(J.who[1])}, and the drop needs ${fmt(thick)} mm. Move the crossing, or set this run's level.`};
    T1=Math.min(Ti,Math.max(0,hi-lo));lo+=T1/2;hi-=T1/2;d1=Math.min(tL+half+T1/2,Math.max(hi-side,(lo+hi)/2))}
  const a=o.pts[0],b=o.pts[1],u=[(b[0]-a[0])/L,(b[1]-a[1])/L],at=d=>[Math.round((a[0]+u[0]*d)*1000)/1000,Math.round((a[1]+u[1]*d)*1000)/1000];
  /* a piece that falls: the dipped piece falls with it, parallel to it, its underside at the crossing at nb; it must stay above the floor and under the soffit at both its ends */
  const botA=d=>A.b0+sA*d,dip=nb-botA(tL);if(FA){const m0=botA(d0)+dip,m1=botA(d1)+dip;if(dir<0&&Math.min(m0,m1)<0)return{ok:false,why:'No room to pass under: the low end of the dip would go below the floor.'};if(dir>0&&Math.max(m0,m1)+hA>sof+0.5)return{ok:false,why:'No room to pass over: the high end of the dip would go above the slab soffit.'}}
  const keep={pts:JSON.parse(JSON.stringify(o.pts)),z:o.z,sd:o.sd,drop:o.drop,dn:o.dn};
  const by=svcLevel(o,ceil).by,copy=pts=>{const n=JSON.parse(JSON.stringify(o));n.id=uid();n.pts=pts;return n},p0=at(d0),p1=at(d1),mid=copy([d0>1?p0:a.slice(),L-d1>1?p1:b.slice()]),add=[mid];
  /* each piece's stored level is its high end's: on a piece that falls, the level the whole run has at that place (the dip's, lowered by the dip) */const hiAt=(d0p,d1p)=>FA.low?d0p:d1p;
  if(FA)svcSetHi(mid,botA(hiAt(d0>1?d0:0,L-d1>1?d1:L))+dip,by,sof);else if(by==='z'){mid.z=Math.round(nb*10)/10;delete mid.drop;delete mid.sd}else{mid.sd=Math.max(0,Math.round((sof-nb-hA)*10)/10);delete mid.z;delete mid.drop}
  if(L-d1>1){const n=copy([p1,b.slice()]);if(FA)svcSetHi(n,botA(hiAt(d1,L)),by,sof);add.push(n)}if(d0>1){o.pts=[a.slice(),p0];if(FA)svcSetHi(o,botA(hiAt(0,d0)),by,sof)}else{/* the stretch starts at this run's own start: the run itself is the middle piece */o.pts=mid.pts;delete o.z;delete o.drop;delete o.sd;if(mid.z!=null)o.z=mid.z;else o.sd=mid.sd;add.shift()}
  /* a drop stays with the piece that keeps that end of the run */const P0=keep.pts,tidy=n=>{if(!keep.dn)return;const d=keep.dn.filter(e=>{const p=n.pts[e?n.pts.length-1:0],q=P0[e?P0.length-1:0];return Math.abs(p[0]-q[0])<0.5&&Math.abs(p[1]-q[1])<0.5});if(d.length)n.dn=d;else delete n.dn};tidy(o);add.forEach(tidy);
  add.forEach(n=>S.objs.push(n));clashDirty=true;svcClashDirty=true;return{ok:true,o,keep,added:add.map(n=>n.id),mid:d0>1?mid.id:o.id,dir}}
/* the underside of a piece at the crossing (for the height a dip changes) */
const botA0=(A,c)=>A.b0+(A.b1-A.b0)*c.t;
/* put back what svcPassDo changed */
function svcPassUndo(r){if(!r||!r.ok)return;const o=r.o,k=r.keep,gone=new Set(r.added);S.objs=S.objs.filter(x=>!gone.has(x.id));o.pts=k.pts;['z','sd','drop','dn'].forEach(f=>{if(k[f]===undefined)delete o[f];else o[f]=k[f]});clashDirty=true;svcClashDirty=true}
function svcPass(id,oid,seg,dir){const o=byId(id),q=byId(oid);if(!svcPiece(o)||!(svcRun(q)||isBeam(q)))return false;const snap=snapState(),r=svcPassDo(id,oid,seg,dir);if(!r.ok){toast(r.why);return false}
  pushPast(snap);future=[];markDirty();sel=new Set([r.mid]);render();renderInspector();schedule3D();return true}
/* ---- Details for a riser ---- */
function svcRiserDetails(o){const sys=svcSys(o),T=SVC_SYS[sys],b=S.bld,many=b&&b.levels.length>1,nm=b?levelNames(b):{},opt=(v,emp)=>`<option value="">${emp}</option>`+b.levels.map(l=>`<option value="${l.id}"${v===l.id?' selected':''}>${nm[l.id]}</option>`).join('');
  return`<p class="big">${T.n} riser</p><p class="muted">${T.code} riser · ${svcRiseText(o)} · ${(svcRiserHeight(o)/1000).toFixed(2)} m high</p>
    <div class="fld" style="margin-top:8px"><label class="full">System<select data-f="sys">${svcSysOpts(sys)}</select></label>${svcSizeFields(sys,o.w,o.d,'data-f','d')}
    ${many?`<label>From floor<select data-f="cfrom">${opt(o.from,'Lowest floor')}</select></label><label>To floor<select data-f="cto">${opt(o.to,'Top floor')}</select></label>`:''}
    <label class="full">Label<input type="text" data-f="label" value="${esc(o.label||'')}" placeholder="${esc(T.code+' riser')}"></label></div>
    <p class="muted">${many?'One riser for the whole building: moving or changing it here changes it on every floor it passes. ':''}It runs from the bottom floor's level to the top floor's slab soffit. Shown on the Services tag.</p>`}
function svcRiserField(o,f,v){const n=num(v,NaN),T=()=>SVC_SYS[svcSys(o)];
  switch(f){
    case 'sys':{if(!svcHas(v)||v===o.sys)return 0;const sp=svcSpec(v);o.sys=v;o.w=sp.w;o.d=sp.h;o.name=T().n+' riser';o.code='RISER-'+T().code;return 2}
    case 'w':case 'd':if(!(n>0))return 0;o[f]=n;if(T().round)o.w=o.d=n;return 1;
    case 'dia':if(!(n>0))return 0;o.w=o.d=n;return 1;
    case 'label':o.label=String(v||'').slice(0,60);return 1}
  return 0}
/* ---- Details while the tool is on: what the next run or riser will be, kept per system ---- */
function svcToolHTML(){const sp=svcSpec(),T=SVC_SYS[sp.sys],riser=svcKind()==='riser',b=S.bld,many=b&&b.levels.length>1,nm=b?levelNames(b):{},opt=(v,emp)=>`<option value="">${emp}</option>`+b.levels.map(l=>`<option value="${l.id}"${v===l.id?' selected':''}>${nm[l.id]}</option>`).join('');
  return`<p class="big">Services</p><p class="muted">${riser?`A riser is a vertical run through floors: ${tT('click')} where it stands. It shows on every floor it passes.`:`Ducts, pipes, cable tray and trunking, drawn like a wall: ${tT('click')} points along the run. ${TOUCH?'':'Enter or double-click ends it. '}Each straight piece is its own run.`} The tool stays on${TOUCH?'':' until Esc'}.</p>
    <div class="fld" style="margin-top:10px"><label class="full">Draw<select data-st="kind"><option value="run"${riser?'':' selected'}>Run (along the ceiling)</option><option value="riser"${riser?' selected':''}>Riser (up through floors)</option></select></label>
    <label class="full">System<select data-st="sys">${svcSysOpts(sp.sys)}</select></label>${svcSizeFields(sp.sys,sp.w,sp.h,'data-st',riser?'h':'')}
    ${riser?(many?`<label>From floor<select data-st="rfrom">${opt(svcRise.from,'Lowest floor')}</select></label><label>To floor<select data-st="rto">${opt(svcRise.to,'Top floor')}</select></label>`:''):svcZoneHTML()+svcLevelFields(sp.by,sp.sd,sp.z,'data-st')+svcBendField('data-st',sp.bend,true)}</div>
    <div class="row"><button class="btn sm" type="button" data-svc="reset">Reset size and level</button></div>
    <p class="muted">Starting values for drawing ${esc(T.n.toLowerCase())}, kept for the next one. They are not engineering sizes or levels: nothing here works out what a service needs. Levels are measured down from the slab soffit (the underside of the slab above). ${esc(svcZoneNote())} Change anything afterwards in Details.</p>${riser||!S.objs.some(svcPiece)?'':svcBendFloorHTML(sp.sys)}${dsHTML()}${fireToolHTML()}${elecToolHTML()}`}
function svcToolSet(k,v){const s=P.svc=P.svc||{},sys=svcKey(),n=num(v,NaN);/* the plan's own setting, not a preference */if(k==='zone'){svcZoneSet(v);return}
  if(k==='kind'){svcMode=v==='riser'?'riser':'run';if(polyPts&&polyPts.length)cancelPoly()}else if(k==='rfrom')svcRise.from=v||'';else if(k==='rto')svcRise.to=v||'';
  else if(k==='sys'){if(svcHas(v))s.sys=v}else if(k==='lvlby')s.by=v==='z'?'z':'sd';
  else if(k==='bend'){if(svcBendOk(v)){const def=s.def=s.def||{},u=def[sys]=def[sys]||{};u.bend=v}}
  else{const def=s.def=s.def||{},u=def[sys]=def[sys]||{};if(k==='sd'||k==='z'){if(n>=0)u[k]=Math.round(n)}else if(n>0){if(k==='dia')u.w=u.h=Math.round(n);else if(k==='w'||k==='h')u[k]=Math.round(n)}}
  savePrefs();updateHint();drawOverlay();svcStrip()}
$('#p-sel').addEventListener('click',e=>{const ps=e.target.closest('[data-svcpass]');if(ps){const o=selList()[0];if(o)svcPass(o.id,ps.dataset.oid,+ps.dataset.seg,ps.dataset.svcpass==='under'?-1:1);return}
  const b=e.target.closest('[data-svc]');if(!b)return;const a=b.dataset.svc;
  if(a==='reset'){if(P.svc&&P.svc.def)delete P.svc.def[svcKey()];savePrefs();updateHint();drawOverlay();renderInspector()}
  else if(a==='syscol'){const l=selList().filter(o=>(o.t==='trunk'||isRiser(o))&&o.col);if(l.length){checkpoint();l.forEach(o=>{delete o.col});markDirty();render();schedule3D();renderInspector()}}});
$('#p-sel').addEventListener('input',e=>{const t=e.target;if(t.dataset.st&&tool==='trunk'){svcToolSet(t.dataset.st,t.value);if(t.tagName==='SELECT'){t.blur();renderInspector()}}
  else if(t.dataset.sp){const n=num(t.value,NaN);if(n>=0){P.svc=P.svc||{};P.svc[t.dataset.sp]=Math.round(n);savePrefs()}}});
/* ---- schedule: one line per system and section; a run's length is its length on plan (along the slope where it falls) plus the vertical pieces that join it;
   risers have their own lines, by height. fall: how much the runs that fall drop, in all. No rates ---- */
function svcSched(){const g=new Map(),get=(kind,sys,w,h)=>{const k=kind+'|'+sys+'|'+w+'|'+h;if(!g.has(k))g.set(k,{kind,sys,name:SVC_SYS[sys].n+(kind==='riser'?' riser':''),code:SVC_SYS[sys].code,round:!!SVC_SYS[sys].round,w,h,size:svcSize(sys,w,h),runs:0,len:0,vert:0,fall:0,slope:0});return g.get(k)};
  S.objs.forEach(o=>{if(svcRun(o)){const e=get('run',svcSys(o),r1(o.w),r1(o.h)),L=svcLen(o),F=svcFall(o),dz=F?L/F.n:0;e.runs++;e.len+=Math.hypot(L,dz)/1000;if(dz){e.fall+=dz/1000;e.slope+=Math.hypot(L,dz)/1000}}else if(isRiser(o)){const e=get('riser',svcSys(o),r1(o.w),r1(o.d)),H=svcRiserHeight(o)/1000;e.runs++;e.len+=H;e.vert+=H}});
  const J=svcJoints();J.sets.forEach(s=>{const v=svcSetRise(s)/1000,o=v>0&&svcSetOf(s);if(!o)return;const e=get('run',s.sys,r1(o.w),r1(o.h));e.len+=v;e.vert+=v});
  /* a fitting: what it adds to (or, an arc at a turn, takes from) the length on plan */J.sets.concat(J.bends).forEach(s=>{if(!s.fit)return;const o=byId(s.ids[0]);if(!o)return;const e=get('run',s.sys,r1(o.w),r1(o.h));e.len+=s.fit.extra/1000});svcDropSched(get);
  const order=Object.keys(SVC_SYS);return[...g.values()].sort((a,b)=>(a.kind==='riser')-(b.kind==='riser')||order.indexOf(a.sys)-order.indexOf(b.sys)||a.w-b.w||a.h-b.h)}
function svcSchedHTML(L){if(!L||!L.length)return'';return`<div class="sec">Services</div><table class="sch"><thead><tr><th>System</th><th style="text-align:right">Runs</th><th style="text-align:right">Length m</th></tr></thead><tbody>${L.map(c=>`<tr><td>${esc(c.name)}<br><span class="muted" style="font-size:11px">${c.code} · ${c.size} mm${c.kind==='riser'?' · height':c.vert>0?' · '+(c.len-c.vert).toFixed(2)+' on plan + '+c.vert.toFixed(2)+' vertical':''}${c.fall>0?`<br><span data-schfall>${c.slope.toFixed(2)} along the slope, falling ${c.fall.toFixed(3)}</span>`:''}</span></td><td class="n">${c.runs}</td><td class="n">${c.len.toFixed(2)}</td></tr>`).join('')}</tbody><tfoot><tr><td><b>Total</b></td><td class="n"><b>${L.reduce((a,c)=>a+c.runs,0)}</b></td><td class="n"><b>${L.reduce((a,c)=>a+c.len,0).toFixed(2)}</b></td></tr></tfoot></table>`}
/* (a plan with runs that fall has one more column: the drop) */
function svcSchedCSV(L,rows){if(!L||!L.length)return;const f=L.some(c=>c.fall>0);rows.push([],['Services'],['System','Code','Width mm','Height mm','Runs','Length m','Of which vertical m'].concat(f?['Fall m']:[]));L.forEach(c=>rows.push([c.name,c.code,c.w,c.h,c.runs,c.len.toFixed(2),c.vert.toFixed(2)].concat(f?[c.fall.toFixed(3)]:[])))}
/* ---- phone: Details is shut while drawing, so the system and the run or riser choice are on a strip above the bottom bar ---- */
function svcStrip(){/* leaving the tool puts it back to runs: Riser is chosen each time it is wanted */if(tool!=='trunk'&&svcMode==='riser')svcMode='run';if(tool!=='trunk'&&!svcStripEl)return;/* while a line is being drawn the walls bar (points, length, Done) has that place */const on=tool==='trunk'&&PHONE()&&!(polyPts&&polyPts.length);
  if(on&&!svcStripEl){const el=svcStripEl=document.createElement('div');el.id='svcstrip';el.className='paintstrip';el.innerHTML='<select aria-label="Service system" style="flex:1;min-width:0"></select><button class="btn sm" type="button" data-ss="kind" aria-pressed="false">Riser</button><button class="btn sm" type="button" data-ss="done">Done</button>';$('#main').appendChild(el);
    el.addEventListener('change',e=>{if(e.target.tagName==='SELECT')svcToolSet('sys',e.target.value)});el.addEventListener('click',e=>{const b=e.target.closest('[data-ss]');if(!b)return;if(b.dataset.ss==='kind'){svcToolSet('kind',svcKind()==='riser'?'run':'riser');toast(svcKind()==='riser'?'Riser: tap where it stands':'Run: tap points along it')}else setTool('select')})}
  if(!svcStripEl)return;svcStripEl.hidden=!on;if(on){const s=svcStripEl.querySelector('select'),cur=svcKey();if(s.dataset.cur!==cur||!s.options.length){s.innerHTML=svcSysOpts(cur);s.dataset.cur=cur}const k=svcStripEl.querySelector('[data-ss="kind"]'),r=svcKind()==='riser';k.classList.toggle('on',r);k.setAttribute('aria-pressed',r?'true':'false')}}
/* plan styles for typed runs (kept out of the first page): square ends at the true length, solid colour so pieces that meet read as one run, a halo behind the code */
{const st=document.createElement('style');st.id='svc-style';st.textContent='.trunk.svc{opacity:1;stroke-linecap:butt}.trunk.svc.sel{opacity:.9}.svc-lbl{paint-order:stroke;stroke:var(--paper);stroke-linejoin:round;pointer-events:none}.svc-j{pointer-events:none}.svc-set{fill:var(--paper);pointer-events:none}.svc-set-d{fill:var(--ink);pointer-events:none}.it .svc-r{fill-opacity:.9}';document.head.appendChild(st)}
