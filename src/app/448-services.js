/* ================= services: typed service runs ================= */
/* Goal step G1, slice 1 (owner, 18 Dec 2026): building services as real, typed objects that a person can draw by hand.
   The object is the one ceiling trunking always was: t 'trunk', one object per drawn line, with its points. A run now also says which system it is.
     pts    the line that was drawn, on plan (mm); each pair of neighbouring points is one straight piece
     sys    the system, a key of SVC_SYS below. Absent means cable trunking, drawn exactly as trunking was before services
     w h    the section: width and height in mm. A pipe keeps its diameter in both (round sections come in slice 2; it is drawn square until then)
     drop   the level, as the top's distance below the floor's ceiling (as trunking always had), OR
     z      the level, as the underside's height above the floor. A run stores one of the two, never both: z when it is there, otherwise drop
     col    a colour of the user's own; absent means the system's colour
     label  the user's own text on the plan in place of the code and size
   Everything else (select, move, rotate, copy, eraser, groups, snapshots, save) treats it as it treated trunking, so a plan is still plan format 8.

   DRAWING ONLY. Nothing here sizes, spaces, slopes or checks a service. The sizes below are starting sizes for drawing, NOT engineering sizes,
   and the colours are this tool's own choice, NOT a drawing standard. Both are plain tables so they can be edited; they are listed in docs/geometry-schema.md. */
const SVC_SYS={
  sa:{n:'Supply air duct',code:'SA',w:400,h:300,col:'#1b9aaa'},
  ra:{n:'Return air duct',code:'RA',w:400,h:300,col:'#b89b14'},
  ea:{n:'Exhaust air duct',code:'EA',w:300,h:250,col:'#9a6a3c'},
  chw:{n:'Chilled water pipe',code:'CHW',w:100,h:100,round:true,col:'#7a5fd0'},
  spm:{n:'Sprinkler main',code:'SPM',w:100,h:100,round:true,col:'#d2478f'},
  spb:{n:'Sprinkler branch',code:'SPB',w:40,h:40,round:true,col:'#dd77aa'},
  dw:{n:'Domestic water pipe',code:'DW',w:50,h:50,round:true,col:'#4f7fa8'},
  dr:{n:'Drainage pipe',code:'DR',w:100,h:100,round:true,col:'#6e7a2e'},
  ct:{n:'Cable tray',code:'CT',w:300,h:100,col:'#e8711a'},
  /* cable trunking keeps the grey it always had (col null: the theme's grey on the plan and in 3D) */
  tr:{n:'Cable trunking',code:'TR',w:150,h:100,col:null}};
/* the level a new run starts at: 30 below the ceiling (as trunking always did), or this high when the level is set from the floor */
const SVC_LEVEL={drop:30,z:2400};
var svcStripEl=null;
const svcHas=k=>typeof k==='string'&&Object.prototype.hasOwnProperty.call(SVC_SYS,k);
const svcSys=o=>o&&svcHas(o.sys)?o.sys:'tr';
const svcCeil=()=>S.bld?lvVal(S.bld,bldLevel(S),'ceiling'):2800;
/* the finished floor level of the floor being edited, in mm (L1 is 0) */
const svcFloor=()=>{if(!S.bld)return 0;const r=levelStack(S.bld)[S.bld.levels.indexOf(bldLevel(S))];return r?r.ffl:0};
const svcKey=()=>svcHas(P.svc&&P.svc.sys)?P.svc.sys:'tr';
/* what the next drawn run will be: the system, its section (the user's own size for that system if they set one) and the level */
function svcSpec(sys){sys=svcHas(sys)?sys:svcKey();const T=SVC_SYS[sys],u=(P.svc&&P.svc.def&&P.svc.def[sys])||{};
  let w=u.w>0?u.w:sys==='tr'?(+P.trunkW||T.w):T.w,h=u.h>0?u.h:sys==='tr'?(+P.trunkH||T.h):T.h;if(T.round)h=w;
  const v=P.svc||{};return{sys,w,h,by:v.by==='z'?'z':'drop',drop:v.drop>=0?+v.drop:SVC_LEVEL.drop,z:v.z>=0?+v.z:SVC_LEVEL.z}}
const svcSize=(sys,w,h)=>SVC_SYS[sys].round?'ø'+r1(w):r1(w)+'×'+r1(h);
/* a new run. Trunking made without a system (the AI's trunk command, an old plan) stays as it was */
function svcNew(pts,sys){const sp=svcSpec(sys),o={id:uid(),t:'trunk',sys:sp.sys,pts,w:sp.w,h:sp.h,gid:null};if(sp.by==='z')o.z=sp.z;else o.drop=sp.drop;return o}
/* where a run sits on its floor: underside and top above the floor, and the top's drop below the ceiling */
function svcLevel(o,ceil){ceil=ceil==null?svcCeil():ceil;const h=Math.max(20,+o.h||100);
  if(typeof o.z==='number'&&isFinite(o.z))return{by:'z',bot:o.z,top:o.z+h,drop:ceil-o.z-h,ceil};
  const drop=+o.drop||0;return{by:'drop',bot:ceil-drop-h,top:ceil-drop,drop,ceil}}
const svcLen=o=>{let t=0;for(let i=0;i<o.pts.length-1;i++)t+=Math.hypot(o.pts[i+1][0]-o.pts[i][0],o.pts[i+1][1]-o.pts[i][1]);return t};
const svcColor=(o,dark)=>o.col||SVC_SYS[svcSys(o)].col||(dark?'#8a9097':'#b4b9bd');
/* ---- the true 3D box of one straight piece (for the 3D view now, and for a clash check later) ----
   a, b    the piece's start and end on plan, mm          w, h   its section
   zb      its underside above its floor, mm              floor  that floor's finished level in the building, mm (0 for a single floor)
   Gives the centre line, the length, the plan corners and the levels: z0 z1 above the floor, wz0 wz1 in the building. */
function svcBox(a,b,w,h,zb,floor){floor=+floor||0;const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),u=len?[dx/len,dy/len]:[1,0],n=[-u[1],u[0]],k=w/2;
  return{a:[a[0],a[1]],b:[b[0],b[1]],len,w,h,ang:Math.atan2(dy,dx),u,n,cx:(a[0]+b[0])/2,cy:(a[1]+b[1])/2,z0:zb,z1:zb+h,floor,wz0:floor+zb,wz1:floor+zb+h,
    plan:[[a[0]+n[0]*k,a[1]+n[1]*k],[b[0]+n[0]*k,b[1]+n[1]*k],[b[0]-n[0]*k,b[1]-n[1]*k],[a[0]-n[0]*k,a[1]-n[1]*k]]}}
/* every straight piece of a run as a box. e0 and e1 say how far the drawn solid carries on past the piece's start and end:
   half a width at a bend, so the corner closes; nothing at a free end. Old trunking with no system keeps its half width at both ends, as it was always drawn */
function svcBoxes(o,ceil,floor){if(!o||!o.pts||o.pts.length<2)return[];const lv=svcLevel(o,ceil),w=Math.max(20,+o.w||150),h=Math.max(20,+o.h||100),old=!svcHas(o.sys),out=[],n=o.pts.length;
  for(let i=0;i<n-1;i++){const a=o.pts[i],b=o.pts[i+1];if(Math.hypot(b[0]-a[0],b[1]-a[1])<1)continue;const bx=svcBox(a,b,w,h,lv.bot,floor==null?svcFloor():floor);
    bx.id=o.id;bx.sys=svcSys(o);bx.i=i;bx.e0=old||i>0?w/2:0;bx.e1=old||i<n-2?w/2:0;out.push(bx)}return out}
/* ---- plan ---- */
function svcPlanSVG(o,isSel){const d='M'+o.pts.map(p=>p[0]+' '+p[1]).join('L'),typed=svcHas(o.sys),col=o.col||SVC_SYS[svcSys(o)].col;
  return`<path data-id="${o.id}" class="trunk${typed?' svc':''}${isSel?' sel':''}" d="${d}" stroke-width="${o.w}"${col&&!isSel?` style="stroke:${col}"`:''}/><path class="trunk-c" d="${d}" style="pointer-events:none"/>`}
/* the code and size along the longest piece (the user's label in its place when there is one); old trunking keeps its bare size at its middle point */
function svcPlanLabel(o){if(!svcHas(o.sys)&&!o.label){const c=o.pts[Math.floor(o.pts.length/2)];return`<text class="it-lbl" x="${c[0]}" y="${c[1]}" font-size="${fs(10)}" text-anchor="middle" dominant-baseline="central">${o.w}×${o.h}</text>`}
  let best=null;for(let i=0;i<o.pts.length-1;i++){const a=o.pts[i],b=o.pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(!best||L>best.L)best={a,b,L}}
  const sys=svcSys(o),cx=(best.a[0]+best.b[0])/2,cy=(best.a[1]+best.b[1])/2;let g=Math.atan2(best.b[1]-best.a[1],best.b[0]-best.a[0])*180/Math.PI;if(g>90)g-=180;else if(g<=-90)g+=180;
  return`<text class="it-lbl svc-lbl" x="${cx}" y="${cy}" font-size="${fs(10)}" stroke-width="${fs(3)}" text-anchor="middle" dominant-baseline="central"${Math.abs(g)>0.01?` transform="rotate(${Math.round(g*100)/100} ${cx} ${cy})"`:''}>${esc(o.label||SVC_SYS[sys].code+' '+svcSize(sys,o.w,o.h))}</text>`}
/* the band under the pointer while a run is being drawn */
function svcGhost(all){const sp=svcSpec(),c=SVC_SYS[sp.sys].col||'#9aa1a8';return`<path d="M${all.map(p=>p[0]+' '+p[1]).join('L')}" fill="none" stroke="${c}" stroke-width="${sp.w}" stroke-linejoin="round" opacity=".35" style="pointer-events:none"/>`}
function svcHint(){const sp=svcSpec(),n=polyPts?polyPts.length:0,T=SVC_SYS[sp.sys];
  return`<b>Services · ${T.n}</b>`+(n===0?`${tT('Click')} where the run starts · ${svcSize(sp.sys,sp.w,sp.h)} mm, ${sp.by==='z'?fmt(sp.z)+' above the floor':fmt(sp.drop)+' below the ceiling'} (change in Details) · shown on the Ceiling layer`:`${tT('Click')} the next point · type a length and Enter · Enter, double-click or right-click to end`)}
/* ---- 3D: one solid per straight piece, from the same boxes a clash check will use ---- */
function svcModel(o,group,K,ceilH,sub){const{THREE,mat,s,dark}=K,mtl=mat(svcColor(o,dark),{__hl:0.4});
  svcBoxes(o,ceilH,0).forEach(b=>{const m=new THREE.Mesh(new THREE.BoxGeometry((b.len+b.e0+b.e1)*s,b.h*s,b.w*s),mtl),k=(b.e1-b.e0)/2;
    m.position.set((b.cx+b.u[0]*k)*s,(b.z0+b.z1)/2*s,(b.cy+b.u[1]*k)*s);m.rotation.y=-b.ang;m.castShadow=true;if(!sub)m.userData.id=o.id;group.add(m)})}
/* ---- Details for a selected run ---- */
const svcSysOpts=cur=>Object.keys(SVC_SYS).map(k=>`<option value="${k}"${k===cur?' selected':''}>${SVC_SYS[k].n} (${SVC_SYS[k].code})</option>`).join('');
/* the level the user did not type, worked out from the floor's ceiling height */
function svcLevelNote(o){const lv=svcLevel(o),d=Math.round(lv.drop);
  return lv.by==='z'?`Top ${d>=0?fmt(d)+' mm below':fmt(-d)+' mm above'} the ceiling (ceiling at ${fmt(lv.ceil)}).`:`Underside ${fmt(lv.bot)} mm above the floor (ceiling at ${fmt(lv.ceil)}).`}
function svcSizeFields(sys,w,h,attr){return SVC_SYS[sys].round?`<label>Diameter (mm)<input type="number" ${attr}="dia" value="${r1(w)}" min="1" step="5"></label><span></span>`:`<label>Width (mm)<input type="number" ${attr}="w" value="${r1(w)}" step="25"></label><label>Height (mm)<input type="number" ${attr}="h" value="${r1(h)}" step="25"></label>`}
function svcLevelFields(by,drop,z,attr){return`<label class="full">Level set by<select ${attr}="lvlby"><option value="drop"${by==='drop'?' selected':''}>Drop below ceiling</option><option value="z"${by==='z'?' selected':''}>Height above floor</option></select></label>`+(by==='z'?`<label>Underside above floor (mm)<input type="number" ${attr}="z" value="${r1(z)}" step="25" min="0"></label>`:`<label>Drop below ceiling (mm)<input type="number" ${attr}="drop" value="${r1(drop)}" step="25" min="0"></label>`)+'<span></span>'}
function svcDetails(o){const sys=svcSys(o),T=SVC_SYS[sys],lv=svcLevel(o),n=o.pts.length-1,base=T.col||'#b4b9bd';
  return`<p class="big">${T.n}</p><p class="muted">${T.code} · ${n} ${n===1?'run':'runs'} · overlaps allowed${T.round?' · drawn square for now':''}</p>
    <div class="fld" style="margin-top:8px"><label class="full">System<select data-f="sys">${svcSysOpts(sys)}</select></label>${svcSizeFields(sys,o.w,o.h,'data-f')}${svcLevelFields(lv.by,lv.drop,lv.bot,'data-f')}
    <label class="full">Label<input type="text" data-f="label" value="${esc(o.label||'')}" placeholder="${esc(T.code+' '+svcSize(sys,o.w,o.h))}"></label></div>
    <p class="muted" data-svcout>${svcLevelNote(o)}</p>
    <div class="sec">Measures</div><dl class="kv"><dt>Total length</dt><dd>${fmt(svcLen(o))} mm</dd></dl>
    <div class="sec">Colour</div><div class="paintpal">${TRUNK_COLORS.map(([nm,c])=>`<button type="button" class="psw${(o.col||'').toLowerCase()===c.toLowerCase()?' on':''}" data-trunkc="${c}" title="${esc(nm)}" style="background:${c}"></button>`).join('')}<label class="psw pcustom" title="Any colour" style="background:${o.col||base}"><input type="color" value="${o.col||base}" data-trunkwheel></label></div>
    <div class="row">${o.col?'<button class="btn sm" type="button" data-svc="syscol">System colour</button>':''}<button class="btn sm" type="button" data-act="addpt">Add points</button></div>
    <p class="muted" style="margin-top:8px">Drag a point to move it. Alt-click a point to remove it. Shown on the Ceiling layer.</p>`}
/* one Details field. 1: changed; 2: changed and the panel must be drawn again; 0: not a value to take */
function svcField(o,f,v,el){const n=num(v,NaN);
  switch(f){
    case 'sys':{if(!svcHas(v)||(v===o.sys))return 0;const sp=svcSpec(v);o.sys=v;o.w=sp.w;o.h=sp.h;return 2}
    case 'w':case 'h':if(!(n>0))return 0;o[f]=n;if(SVC_SYS[svcSys(o)].round)o.w=o.h=n;break;
    case 'dia':if(!(n>0))return 0;o.w=o.h=n;break;
    case 'drop':o.drop=Math.max(0,num(v,0));delete o.z;break;
    case 'z':if(!(n>=0))return 0;o.z=n;delete o.drop;break;
    case 'lvlby':{const lv=svcLevel(o);if(v==='z'){o.z=Math.max(0,Math.round(lv.bot));delete o.drop}else{o.drop=Math.max(0,Math.round(lv.drop));delete o.z}return 2}
    case 'label':if(v)o.label=String(v).slice(0,60);else delete o.label;break;
    default:return 0}
  const out=$('#p-sel [data-svcout]');if(out)out.textContent=svcLevelNote(o);return 1}
/* ---- Details while the tool is on: what the next run will be, kept per system ---- */
function svcToolHTML(){const sp=svcSpec(),T=SVC_SYS[sp.sys];return`<p class="big">Services</p><p class="muted">Ducts, pipes, cable tray and trunking, drawn like a wall: ${tT('click')} points along the run. ${TOUCH?'':'Enter or double-click ends it. '}One drawn line is one run.</p>
    <div class="fld" style="margin-top:10px"><label class="full">System<select data-st="sys">${svcSysOpts(sp.sys)}</select></label>${svcSizeFields(sp.sys,sp.w,sp.h,'data-st')}${svcLevelFields(sp.by,sp.drop,sp.z,'data-st')}</div>
    <div class="row"><button class="btn sm" type="button" data-svc="reset">Reset size</button></div>
    <p class="muted">A starting size for drawing ${esc(T.n.toLowerCase())}, kept for the next run. It is not an engineering size: nothing here works out what a service needs. Change any run afterwards in Details.</p>`}
function svcToolSet(k,v){const s=P.svc=P.svc||{},sys=svcKey(),n=num(v,NaN);
  if(k==='sys'){if(svcHas(v))s.sys=v}else if(k==='lvlby')s.by=v==='z'?'z':'drop';else if(k==='drop'){if(n>=0)s.drop=Math.round(n)}else if(k==='z'){if(n>=0)s.z=Math.round(n)}
  else if(n>0){const def=s.def=s.def||{},u=def[sys]=def[sys]||{};if(k==='dia')u.w=u.h=Math.round(n);else if(k==='w'||k==='h')u[k]=Math.round(n)}
  savePrefs();updateHint();drawOverlay();svcStrip()}
$('#p-sel').addEventListener('click',e=>{const b=e.target.closest('[data-svc]');if(!b)return;const a=b.dataset.svc;
  if(a==='reset'){if(P.svc&&P.svc.def)delete P.svc.def[svcKey()];savePrefs();updateHint();drawOverlay();renderInspector()}
  else if(a==='syscol'){const l=selList().filter(o=>o.t==='trunk'&&o.col);if(l.length){checkpoint();l.forEach(o=>{delete o.col});markDirty();render();schedule3D();renderInspector()}}});
$('#p-sel').addEventListener('input',e=>{const t=e.target;if(t.dataset.st&&tool==='trunk'){svcToolSet(t.dataset.st,t.value);if(t.tagName==='SELECT'){t.blur();renderInspector()}}});
/* ---- schedule: one line per system and size, by total length; no rates ---- */
function svcSched(){const g=new Map();S.objs.filter(o=>o.t==='trunk'&&o.pts&&o.pts.length>=2).forEach(o=>{const sys=svcSys(o),w=r1(o.w),h=r1(o.h),k=sys+'|'+w+'|'+h;if(!g.has(k))g.set(k,{sys,name:SVC_SYS[sys].n,code:SVC_SYS[sys].code,round:!!SVC_SYS[sys].round,w,h,size:svcSize(sys,w,h),runs:0,len:0});const e=g.get(k);e.runs++;e.len+=svcLen(o)/1000});
  const order=Object.keys(SVC_SYS);return[...g.values()].sort((a,b)=>order.indexOf(a.sys)-order.indexOf(b.sys)||a.w-b.w||a.h-b.h)}
function svcSchedHTML(L){if(!L||!L.length)return'';return`<div class="sec">Services</div><table class="sch"><thead><tr><th>System</th><th style="text-align:right">Runs</th><th style="text-align:right">Length m</th></tr></thead><tbody>${L.map(c=>`<tr><td>${esc(c.name)}<br><span class="muted" style="font-size:11px">${c.code} · ${c.size} mm</span></td><td class="n">${c.runs}</td><td class="n">${c.len.toFixed(2)}</td></tr>`).join('')}</tbody><tfoot><tr><td><b>Total</b></td><td class="n"><b>${L.reduce((a,c)=>a+c.runs,0)}</b></td><td class="n"><b>${L.reduce((a,c)=>a+c.len,0).toFixed(2)}</b></td></tr></tfoot></table>`}
function svcSchedCSV(L,rows){if(!L||!L.length)return;rows.push([],['Services'],['System','Code','Width mm','Height mm','Runs','Length m']);L.forEach(c=>rows.push([c.name,c.code,c.w,c.h,c.runs,c.len.toFixed(2)]))}
/* ---- phone: Details is shut while drawing, so the system is on a strip above the bottom bar ---- */
function svcStrip(){if(tool!=='trunk'&&!svcStripEl)return;/* while a line is being drawn the walls bar (points, length, Done) has that place */const on=tool==='trunk'&&PHONE()&&!(polyPts&&polyPts.length);
  if(on&&!svcStripEl){const el=svcStripEl=document.createElement('div');el.id='svcstrip';el.className='paintstrip';el.innerHTML='<select aria-label="Service system" style="flex:1;min-width:0"></select><button class="btn sm" type="button" data-ss="done">Done</button>';$('#main').appendChild(el);
    el.addEventListener('change',e=>{if(e.target.tagName==='SELECT')svcToolSet('sys',e.target.value)});el.addEventListener('click',e=>{if(e.target.closest('[data-ss]'))setTool('select')})}
  if(!svcStripEl)return;svcStripEl.hidden=!on;if(on){const s=svcStripEl.querySelector('select'),cur=svcKey();if(s.dataset.cur!==cur||!s.options.length){s.innerHTML=svcSysOpts(cur);s.dataset.cur=cur}}}
/* plan styles for typed runs (kept out of the first page): square ends at the true length, a stronger tint than old trunking, a halo behind the code */
{const st=document.createElement('style');st.textContent='.trunk.svc{opacity:.8;stroke-linecap:butt}.trunk.svc.sel{opacity:.85}.svc-lbl{paint-order:stroke;stroke:var(--paper);stroke-linejoin:round;pointer-events:none}';document.head.appendChild(st)}
