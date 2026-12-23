/* ================= structure: beams ================= */
/* Civil and structural: beams as real objects, so a duct through one is found and the frame can be checked.
   A beam is an ordinary item (t 'item', cat 'Beam', shape 'beam'), so Select, Move, Rotate, Eraser, copy, undo and save treat it as they treat a column:
     w      its length, along its own x            d   its width
     h      its depth BELOW THE SLAB above: the beam hangs from the slab soffit, so its underside is the soffit less h, on whatever floor it is
     label  its mark (B1)                          bldCol, from, to   as a grid column: one object for the building, on the floors from..to
   A beam drawn by hand belongs to the floor's layout, as a wall does (a typical floor shares it); one made by Propose structure belongs to the building.
   It carries the slab over its floor. Every size starts from structCfg: STARTING VALUES the user types over, not rules and not a design. */
function isBeam(o){return !!o&&o.t==='item'&&o.shape==='beam'}
/* starting values, not rules: no approved rule in docs/rules/civil-structural.md gives a bay, a span or a size of member.
   bay: the bay aimed at. max: the span the checks ask about. col: column size. bw, bd: a beam's width and its depth below the slab.
   sec: the most a slab panel spans before a secondary beam splits the bay (0: none); secondary beams take the beam size (decision A4) */
const STR_DEF={bay:8400,max:9000,col:600,bw:300,bd:400,sec:4500},STR_LIM={bay:[2000,30000],max:[2000,40000],col:[150,3000],bw:[100,3000],bd:[50,5000],sec:[0,30000]};
const STR_ADV='Advisory only: a starting layout to discuss, not a structural design. A professional engineer must design and check it.';
const strKeep=(k,v)=>{const n=typeof v==='number'||typeof v==='string'?num(v,NaN):NaN;return n>=STR_LIM[k][0]&&n<=STR_LIM[k][1]?Math.round(n):null};
/* the building's own values over the starting ones; over: one command's */
function structCfg(over){const u=(S.bld&&S.bld.struct)||{},c={};Object.keys(STR_DEF).forEach(k=>{let v=over?strKeep(k,over[k]):null;if(v==null)v=strKeep(k,u[k]);c[k]=v==null?STR_DEF[k]:v});if(c.bay>c.max)c.bay=c.max;if(c.sec>0&&c.sec<1000)c.sec=1000;return c}
/* a saved building's settings: known names, numbers in range, or left out */
function strClean(b){if(b.struct==null)return;const o={};if(typeof b.struct==='object')Object.keys(STR_DEF).forEach(k=>{const v=strKeep(k,b.struct[k]);if(v!=null)o[k]=v});if(Object.keys(o).length)b.struct=o;else delete b.struct}
/* a saved beam: sizes in range, no height above the floor of its own, floors as a core's */
function beamNorm(n){n.cat='Beam';if(!(n.h>0))n.h=STR_DEF.bd;n.h=Math.min(5000,n.h);n.d=Math.min(5000,n.d);delete n.z;delete n.mount;if(n.bldCol){n.from=n.from?String(n.from):null;n.to=n.to?String(n.to):null}}
const beamName=(d,h)=>`Beam ${Math.round(d)} x ${Math.round(h)}`;
function makeBeam(a,b,d,h,mark){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);return{id:uid(),t:'item',code:'BEAM',name:beamName(d,h),cat:'Beam',shape:'beam',w:Math.round(L),d:Math.round(d),h:Math.round(h),a:0,seats:0,cf:0,cb:0,nests:false,rate:null,pts:null,x:Math.round((a[0]+b[0])/2*10)/10,y:Math.round((a[1]+b[1])/2*10)/10,r:Math.round(Math.atan2(b[1]-a[1],b[0]-a[0])*1800/Math.PI)/10,gid:null,label:mark||''}}
/* the centre line, end to end */
function beamLine(o){const t=(o.r||0)*Math.PI/180,k=o.w/2,c=Math.cos(t)*k,s=Math.sin(t)*k;return[[o.x-c,o.y-s],[o.x+c,o.y+s]]}
/* its underside and top above the floor. sof: that floor's slab soffit */
const beamBot=(o,sof)=>sof-Math.max(10,+o.h||0);
const beamText=o=>(o.label?o.label+' ':'')+Math.round(o.d)+'×'+Math.round(o.h);
/* the next free mark on this floor and in the building */
function beamMark(){let n=0;const see=o=>{const m=isBeam(o)&&/^B(\d+)$/.exec(o.label||'');if(m)n=Math.max(n,+m[1])};S.objs.forEach(see);if(S.bld){(S.bld.cores||[]).forEach(see);(S.bld.typical||[]).forEach(see);S.bld.levels.forEach(l=>(l.base||[]).forEach(see))}return n}
/* ---- the Beam tool: drawn like a wall, each straight piece one beam; an end over a column goes to the column's centre ---- */
function beamSnap(p){let best=null;S.objs.forEach(c=>{if(!isCol(c))return;const d=Math.hypot(c.x-p[0],c.y-p[1]);if(d<=Math.max(c.w,c.d)/2+150&&(!best||d<best.d))best={d,p:[c.x,c.y]}});return best?best.p:p}
function beamMake(pts){const C=structCfg(),out=[];let n=beamMark();for(let i=0;i<pts.length-1;i++){const a=beamSnap(pts[i]),b=beamSnap(pts[i+1]);if(Math.hypot(b[0]-a[0],b[1]-a[1])<100)continue;out.push(makeBeam(a,b,C.bw,C.bd,'B'+(++n)))}return out}
function beamFinish(pts){const out=beamMake(pts);if(out.length){addObjs(out,false);sel=new Set(out.map(o=>o.id));if(!LY('beams'))toast('Beams are on the Beams tag (currently hidden)')}updateHint();render();renderInspector();if(is3D)build3D()}
function beamGhost(all){const C=structCfg();let s='';for(let i=0;i<all.length-1;i++){const o=makeBeam(beamSnap(all[i]),beamSnap(all[i+1]),C.bw,C.bd);if(o.w>1)s+=`<path class="draw" style="fill-opacity:.15" d="M${svcCcItemPoly(o).map(p=>p[0]+' '+p[1]).join('L')}Z"/>`}return s}
function beamHint(){const C=structCfg(),n=polyPts?polyPts.length:0;return`<b>Beam</b>`+(n?`${tT('Click')} the next column · type a length and Enter · ${TOUCH?'Done':'Enter, double-click or right-click'} ends it`:`${tT('Click')} on a column where the beam starts · ${fmt(C.bw)} wide, ${fmt(C.bd)} below the slab${PHONE()?'':' · sizes are in Details'}`)}
const strFld=(k,lab)=>`<label>${lab}<input type="number" data-strc="${k}" min="${STR_LIM[k][0]}" max="${STR_LIM[k][1]}" step="50" value="${structCfg()[k]}"></label>`;
const strStartNote='Starting values, not rules: type your engineer\'s figures.';
function beamToolHTML(){return`<p class="big">Beam</p><p class="muted">Drawn like a wall: ${tT('click')} from column to column. Each straight piece is one beam under the slab above, dashed on the plan as seen from below.</p><div class="fld" style="margin-top:10px">${strFld('bw','Width (mm)')}${strFld('bd','Depth below the slab (mm)')}</div><p class="muted">${strStartNote}</p><p class="muted">${STR_ADV}</p>`}
/* ---- on the plan: two dashed edges ---- */
function beamSVG(o){const hw=o.w/2,hd=o.d/2;return`<rect class="b" x="${-hw}" y="${-hd}" width="${o.w}" height="${o.d}" style="stroke-dasharray:8 5"/>`}
/* its mark and size beside it, along it and never upside down: the mark alone where the beam is short on screen, nothing where even that has no room */
function beamLabels(){if(P.lbl==='none')return'';return S.objs.map(o=>{if(!isBeam(o)||!visible(o))return'';const px=o.w*V.k,t=px>=110?beamText(o):px>=44?o.label||'':'';if(!t)return'';let r=((o.r||0)%180+180)%180;if(r>=90)r-=180;const a=r*Math.PI/180,f=fs(9.5),k=o.d/2+f*0.75,q=px>=110?0.3:0.5,u=(q-0.5)*o.w,x=o.x+Math.cos(a)*u+Math.sin(a)*k,y=o.y+Math.sin(a)*u-Math.cos(a)*k;return`<text class="beam-lbl" x="${x}" y="${y}" font-size="${f}" text-anchor="middle" dominant-baseline="central"${r?` transform="rotate(${r} ${x} ${y})"`:''}>${esc(t)}</text>`}).join('')}
/* ---- in 3D and Walk: a solid from its underside to the slab soffit ---- */
function beamModel(o,g,K,sofH){const{THREE,mat,s,dark}=K,h=Math.max(10,Math.min(sofH,+o.h||0)),me=new THREE.Mesh(new THREE.BoxGeometry(o.w*s,h*s,o.d*s),mat((c=>svc3DIds.has(o.id)?svcRed(c):c)(o.col||(dark?'#7d848b':'#a9aeb3')),{__hl:0.4}));g.position.y=0;me.position.set(0,(sofH-h/2)*s,0);me.castShadow=true;me.receiveShadow=true;g.add(me)}
/* columns reach the soffit where the floor's beams are on show, so that no beam floats above its column */
const strColTop=(wallH,ceilH,sofH)=>wallH>=ceilH-5&&LY('beams')&&S.objs.some(isBeam)?Math.max(wallH,sofH):Math.max(wallH,1);
/* ---- Details ---- */
function strFloorsHTML(o){const b=S.bld;if(!o.bldCol||!b||b.levels.length<2)return'';const nm=levelNames(b),opt=(v,emp)=>`<option value="">${emp}</option>`+b.levels.map(l=>`<option value="${l.id}"${v===l.id?' selected':''}>${nm[l.id]}</option>`).join('');return`<label>From floor<select data-f="cfrom">${opt(o.from,'Lowest floor')}</select></label><label>To floor<select data-f="cto">${opt(o.to,'Top floor')}</select></label>`}
function beamOut(o){const sof=svcSoffit(),bot=beamBot(o,sof),i=S.bld?S.bld.levels.indexOf(bldLevel(S)):0,sl=S.bld?slabAbove(S.bld,i):0,ceil=svcCeil();return`<dt>Underside</dt><dd>${fmt(Math.round(bot))} above the floor</dd><dt>Ceiling</dt><dd>${bot>=ceil-0.5?`clear by ${fmt(Math.round(bot-ceil))}`:`${fmt(Math.round(ceil-bot))} below the ${fmt(ceil)} ceiling height`}</dd><dt>Depth with the slab</dt><dd>${fmt(Math.round(o.h+sl))} (slab ${fmt(sl)})</dd>`}
function beamDetails(o){const many=o.bldCol&&S.bld&&S.bld.levels.length>1;
  return`<p class="big">Beam ${esc(o.label||'')}</p><p class="muted">Structure · carries the slab above this floor${o.gid?' · in a group':''}</p>
    <div class="fld" style="margin-top:10px"><label class="full">Mark<input data-f="label" maxlength="20" value="${esc(o.label||'')}" placeholder="B1"></label>
    <label>Width (mm)<input type="number" data-f="d" min="1" value="${r1(o.d)}"></label><label>Depth below the slab (mm)<input type="number" data-f="h" min="1" value="${r1(o.h)}"></label>
    <label>Length (mm)<input type="number" data-f="w" min="1" value="${r1(o.w)}"></label><label>Angle (°)<input type="number" data-f="r" value="${r1(o.r||0)}" step="15"></label>
    <label>Centre X (mm)<input type="number" data-f="x" value="${r1(o.x)}"></label><label>Centre Y (mm)<input type="number" data-f="y" value="${r1(o.y)}"></label>${strFloorsHTML(o)}</div>
    <div class="sec">Level</div><dl class="kv" data-beamout>${beamOut(o)}</dl>
    <p class="muted">${many?'One beam for the building: moving or changing it here changes it on every floor it is on. ':''}The Checks tab finds services that run through it. ${STR_ADV}</p>`}
/* a Details box: 0 not the beam's own, 1 set */
function beamField(o,f,v){const n=num(v,NaN),out=()=>{const e=$('#p-sel [data-beamout]');if(e)e.innerHTML=beamOut(o);return 1};
  if(f==='w'){if(n>0)carpLength(o,n);return out()}
  if(f==='d'||f==='h'){if(n>0&&n<=5000){o[f]=Math.round(n);o.name=beamName(o.d,o.h)}return out()}
  if(f==='label'){o.label=String(v).slice(0,20);return 1}
  return 0}
/* ---- the settings' boxes, in the tool's Details and in the Floors tab ---- */
function strSet(k,v){const n=strKeep(k,v);if(n==null||!S.bld)return false;if(structCfg()[k]===n)return true;checkpoint();S.bld.struct=Object.assign({},S.bld.struct,{[k]:n});markDirty();return true}
['#p-sel','#p-bld'].forEach(p=>$(p).addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.strc;if(!k)return;if(!strSet(k,e.target.value))toast(`Type a number from ${fmt(STR_LIM[k][0])} to ${fmt(STR_LIM[k][1])} mm`);e.target.value=structCfg()[k];updateHint();if(p==='#p-sel')drawOverlay()}));
/* ---- services against beams ---- */
/* a beam as a crossing piece, in the shape svcSegs gives runs, for Pass under */
function strBeamSeg(o,sof){const[a,b]=beamLine(o),bot=beamBot(o,sof);return{o,i:0,a,b,w:o.d,h:sof-bot,b0:bot,b1:bot,bot,top:sof,x0:Math.min(a[0],b[0]),x1:Math.max(a[0],b[0]),y0:Math.min(a[1],b[1]),y1:Math.max(a[1],b[1])}}
/* the beam's solid for the clash check: its underside to the soffit */
const strBeamSolid=(o,sof)=>{const P=svcCcItemPoly(o),z0=beamBot(o,sof);return{k:'beam',o,id:o.id,P,z0,z1:sof,r:0,C:{t:'poly',P,z0,z1:sof},area:Infinity}};
/* why a run cannot pass a beam, or ''. Rule ARC-51's 2,000 is the headroom check's own number */
function strPassWhy(dir,cross,nb){if(!cross)return'This run lies along the beam, not across it: move the run, or set its level below the beam.';if(dir>0)return'No room to pass over: the beam hangs from the slab. Pass under it.';
  if(nb<SVC_HEAD.min)return`No room to pass under: the run's underside would be ${fmt(Math.round(nb))} above the floor, and rule ${SVC_HEAD.rule} (${SVC_HEAD.cite}) asks for ${fmt(SVC_HEAD.min)} headroom. Use a shallower run, or move it.`;return''}
/* how far below the soffit a run's top must be to clear every beam on this floor (0 when there is none): for whoever lays out services */
function strClear(){return S.objs.reduce((m,o)=>isBeam(o)?Math.max(m,+o.h||0):m,0)}
{const st=document.createElement('style');st.textContent=':root{--c-beam:#8d979f}.cat-beam .b{fill:var(--c-beam);fill-opacity:.1;stroke:#5b6770}:root[data-theme="dark"] .cat-beam .b{stroke:#aab5be}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .cat-beam .b{stroke:#aab5be}}.beam-lbl{fill:#5b6770;pointer-events:none}:root[data-theme="dark"] .beam-lbl{fill:#aab5be}@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .beam-lbl{fill:#aab5be}}.str-row{display:block;width:100%;min-height:44px;text-align:left;padding:8px 10px;margin:4px 0 0;border:1px solid var(--line,#ccc);border-left:4px solid #8d979f;border-radius:6px;background:transparent;color:inherit;font:inherit;cursor:pointer}.str-row.must{border-left-color:#e5484d}.str-row.should{border-left-color:#d9822b}html.touch #p-bld .str-btns .btn,html.touch #p-bld input[data-strc],html.touch #p-sel input[data-strc],html.touch #chk-str .btn{min-height:44px!important}';document.head.appendChild(st)}
/* the Show picker: beams belong to Structure (492-ease-disc.js) */var DISC_OF=DISC_OF||[];DISC_OF.push(o=>isBeam(o)?['struct']:null);
