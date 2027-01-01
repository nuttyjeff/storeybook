/* ================= versions and migrations =================
   APP_VERSION  what users see.
   PLAN_V       plan file (.json) format. Bump it when the meaning of saved data changes, and add a step to PLAN_STEPS.
   LIB_V        built-in library revision. Bump it when built-in items change, and add a step to LIB_STEPS.
   Rules that keep old files opening:
   - steps run in order from the file's version up to the current one; never edit or remove an old step
   - each step must be safe to run twice
   - only change values that still equal the old default, so users' own edits survive
   - anything this version does not understand (new object types, new fields) is kept and written back on save */
const APP_VERSION='6.1.1',PLAN_V=8,LIB_V=30;
/* the day the live release of APP_VERSION went out (YYYY-MM-DD); the release step updates it whenever it bumps APP_VERSION. build.js reads both
   and prints them in the title block on the book's cover (owner, 13 Dec 2026) */
const APP_RELEASED='2026-12-26';
/* numbered test builds handed over before a release: shown in the tab title and the More menu. Empty for a release. */
const APP_TEST='',APP_FORK='';
const KNOWN_T=['room','wall','item','text','dim','trunk'];
/* v1 rack clearances were service aisles; v2 stores door leaf widths */
const OLD_RACK={RK6010:[1200,1000],RK6012:[1200,1000],RK8010:[1200,1000],IRC3012:[1200,1000],UPS6085:[1000,600],WMC6045:[900,0]};
let DEF_LIB=null;const defLib=()=>DEF_LIB||(DEF_LIB=libFromCSV(libBuiltIn()));
function rackSwingFix(o){const old=OLD_RACK[o.code];if(!old||o.shape!=='rack')return false;if(num(o.cf)!==old[0]||num(o.cb)!==old[1])return false;const d=defLib().find(l=>l.code===o.code);if(!d)return false;o.cf=d.cf;o.cb=d.cb;return true}
const PLAN_STEPS={
  /* v7 -> v8: items carry a mounting (mount: 'wall' or 'ceiling'; none means floor) and a height above the floor (z), 16 Dec 2026. Both optional, so nothing to rewrite; the bump lets an older StoreyBook warn that the file is newer, as it would stand a wall display on the floor */
  7:(p,notes)=>{},
  /* v6 -> v7: the site boundary (a closed wall with site:'boundary' and an optional setback, 15 Dec 2026). Optional, so nothing to rewrite; the bump lets an older StoreyBook warn that the file is newer, as it would otherwise draw the boundary as a 2.4 m fence */
  6:(p,notes)=>{},
  /* v5 -> v6: a plan becomes a building with one floor (L1) */
  5:(p,notes)=>{if(!p.bld)ensureBld(p)},
  /* v4 -> v5: curved wall segments (bulge), plan, room and wall colours. All optional, so nothing to rewrite */
  4:(p,notes)=>{},
  /* v3 -> v4: height-adjustable desks show at seated height (740) instead of full rise (1250) */
  3:(p,notes)=>{let n=0;p.objs.forEach(o=>{if(o&&o.t==='item'&&o.code==='HA1470'&&num(o.h)===1250){o.h=740;n++}});if(n)notes.push(`${n} height-adjustable ${n===1?'desk now shows':'desks now show'} at seated height`)},
  /* v2 -> v3: chairs carry an arms flag, doors a flip flag. Both default safely, so nothing to rewrite; the bump lets 2.2 warn that the file is newer */
  2:(p,notes)=>{},
  1:(p,notes)=>{let n=0;p.objs.forEach(o=>{if(o&&o.t==='item'&&rackSwingFix(o))n++});if(n)notes.push(`${n} rack door ${n===1?'swing was':'swings were'} updated to the door width`)}
};
/* the built-in items added with the conference room kit (LIB_V 12) */
const AV_CODES=/^(DSP\d\d|PRJ-[CW]|SCR[WC]\d\d|SPK-W|SBAR|SUB|AWP\d{4}|RAFT2412|CAM-C|MIC-[CT]|TCB|TCP|RBP|AVR6060|WBW\d{4}|LECT)$/;
/* the audio visual kit of those: under Electrical, group Audio visual, not IT (owner, 16 Dec 2026). The acoustic panels, the raft, the whiteboards and the lectern stay under Architecture */
const AV_ELEC=/^(DSP\d\d|PRJ-[CW]|SCR[WC]\d\d|SPK-W|SBAR|SUB|CAM-C|MIC-[CT]|TCB|TCP|RBP|AVR6060)$/;
const LIB_STEPS={
  /* the drop-off porch, which shared its key and code with the ramp to a basement and was never in a Library (497-condo-a-parts.js, 1 Jan 2027) */
  29:(lib,notes)=>{const d=defLib().find(l=>l.code==='OUTPORCH');if(d&&!lib.some(l=>l.code===d.code)){lib.push(clone(d));notes.push('Library updated: drop-off porch')}},
  /* what the features added, all in one step (libAdd, 012-features.js): home fittings and the rest of the condominium work, 26 Dec 2026. A second step is needed once 26 has gone out */
  25:(lib,notes)=>FEAT.lib.forEach(f=>{const add=defLib().filter(d=>f.codes.includes(d.code)&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length&&f.note)notes.push('Library updated: '+f.note)}),
  /* what a dishwashing room, a bar, a clinic, a gym, a childcare centre and a public counter need (496-room-kit.js, 27 Dec 2026) */
  26:(lib,notes)=>{const add=defLib().filter(d=>RMK_SHAPES.test(d.shape)&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push(`Library updated: ${add.length} items for catering, stores, changing, medical, childcare, gym and public counters`)},
  /* an accessible shower, rails beside a WC and a screen wall for a toilet door (468-arch-wash-b.js, 27 Dec 2026) */
  27:(lib,notes)=>{const add=defLib().filter(d=>ACS_LIB_CODES.test(d.code)&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push('Library updated: accessible shower, grab rails and a screen wall for a toilet door')},
  /* vehicle doors (471-vehicle-doors.js, 26 Dec 2026) */
  28:(lib,notes)=>{const add=defLib().filter(d=>d.shape==='doorv'&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push('Library updated: vehicle doors 3000, 3600 and 4500')},
  /* fire protection: hose reel, extinguisher, landing valve, breeching inlet, call point, bell, sounder, alarm panel (469-fire-a-layout.js, 26 Dec 2026) */
  24:(lib,notes)=>{const add=defLib().filter(d=>FIRE_LIB_CODES.test(d.code)&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push('Library updated: hose reel, fire extinguisher, landing valve, breeching inlet, call point, alarm bell, sounder and alarm panel')},
  /* beds, lockers, showers, laundry machines, a serving counter and a kitchen bench (495-sleep-kit.js, 25 Dec 2026) */
  23:(lib,notes)=>{const add=defLib().filter(d=>SLP_SHAPES.test(d.shape)&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push('Library updated: beds, bunk bed, lockers, wardrobe, shower cubicle, washing machine, dryer, serving counter and kitchen bench')},
  /* a shop's shelving, tills, counter and trolleys (495-shop-kit.js, 25 Dec 2026) */
  22:(lib,notes)=>{const add=defLib().filter(d=>SHOP_SHAPES.test(d.shape)&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push('Library updated: shop shelving, checkout, shop counter and trolley bay')},
  /* the courtyard sample's furniture and garden (495-office-kit.js) */
  21:(lib,notes)=>{const add=defLib().filter(d=>KIT_LIB_CODES.test(d.code)&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push(`Library updated: ${add.length} office and courtyard items (star desk, shell chairs, stool, rugs, planter box, pendant, shrubs, planting bed, patio, stepping stones, garden table)`)},
  /* outside parts: fins, folded wall, screen, roof plate, grand stair, terraces, leafy tree and more (492-cmpb-outside.js) */
  20:(lib,notes)=>{const add=defLib().filter(d=>outIsCode(d.code)&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push(`Library updated: ${add.length} outside parts (tall fins, folded wall, patterned screen, roof plate, grand stair, planted terraces, leafy tree, bollards, hedge, paving)`)},
  /* office fit-out: glass doors, a desk monitor, a toilet cubicle (22 Dec 2026) */
  19:(lib,notes)=>{const add=defLib().filter(d=>OFC_LIB_CODES.test(d.code)&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push('Library updated: glass doors, desk monitor and toilet cubicle')},
  /* electrical points: outlets, card reader, door contact (22 Dec 2026) */
  18:(lib,notes)=>{const add=defLib().filter(d=>ELEC_LIB_CODES.test(d.code)&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push('Library updated: power and data outlets, access card reader and door contact')},
  /* the exhaust fan and the roof exhaust outlet (backlog G3, 20 Dec 2026) */
  16:(lib,notes)=>{const add=defLib().filter(d=>EXH_LIB_CODES.test(d.code)&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push('Library updated: exhaust fan and roof exhaust outlet')},
  /* the ceiling projector at an install-class laser projector's size, 545 x 436 x 164 mm (owner, 21 Dec 2026: "look too small, we have to scale them way up").
     Size from Epson's published spec for the Pro L1070U (EB-L1070U), body without feet. Only a row still at the old built-in size changes; a user's own size is kept */
  17:(lib,notes)=>{const l=lib.find(x=>x.code==='PRJ-C');if(l&&num(l.w)===450&&num(l.d)===350&&num(l.h)===130){l.w=545;l.d=436;l.h=164;notes.push('Library updated: the ceiling projector is now 545 × 436 × 164 mm, the size of an install-class projector')}},
  /* sanitary fittings: WC, wash basin, urinal (owner's review, 20 Dec 2026) */
  15:(lib,notes)=>{const add=defLib().filter(d=>SAN_LIB_CODES.test(d.code)&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push('Library updated: sanitary fittings (WC, wash basin, urinal)')},
  /* service devices that sit on runs, and plant (goal step G1, slice 3) */
  /* the floor trap */
  14:(lib,notes)=>{const add=defLib().filter(d=>d.code==='FTRP'&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push('Library updated: floor trap')},
  13:(lib,notes)=>{const add=defLib().filter(d=>SVC_LIB_CODES.test(d.code)&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push(`Library updated: ${add.length} service devices and plant items (sprinkler head, diffuser, grilles, valve, cleanout, air handling unit, pump, tank, switchboards)`)},
  /* only the category moves, and only on a row still filed under IT: a user's own sizes, names, rates and heights on those rows are kept */
  12:(lib,notes)=>{let n=0;lib.forEach(l=>{if(AV_ELEC.test(l.code)&&l.cat==='IT'){l.cat='Electrical';if(!l.grp)l.grp='Audio visual';n++}});if(n)notes.push(`Library updated: ${n} audio visual items are now under Electrical › Audio visual`)},
  /* the conference room kit: displays, projectors and screens, speakers, cameras and microphones, acoustic panels, whiteboards, a lectern */
  11:(lib,notes)=>{const def=defLib();const add=def.filter(d=>AV_CODES.test(d.code)&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push(`Library updated: ${add.length} conference room items (displays, projectors, screens, speakers, microphones, acoustic panels)`)},
  10:(lib,notes)=>{const def=defLib();const add=def.filter(d=>d.cat==='Solar PV'&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push('Library updated: solar PV module (Mechanical)')},
  9:(lib,notes)=>{const def=defLib();const add=def.filter(d=>d.cat==='Site'&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push(`Library updated: ${add.length} site items (gates, barriers, trees, parking)`)},
  8:(lib,notes)=>{const def=defLib();const add=def.filter(d=>d.shape==='fcuw'&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push(`Library updated: ${add.length} wall-mounted FCUs`)},
  7:(lib,notes)=>{const def=defLib();const add=def.filter(d=>d.cat==='Core'&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push(`Library updated: ${add.length} stairs, lifts and shafts`)},
  6:(lib,notes)=>{const def=defLib();const add=def.filter(d=>d.cat==='Ceiling'&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push(`Library updated: ${add.length} ceiling items (lights, services, sensors, cameras, acoustic panels)`)},
  5:(lib,notes)=>{const def=defLib();const add=def.filter(d=>d.cat==='Column'&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push(`Library updated: ${add.length} columns`)},
  4:(lib,notes)=>{const def=defLib();const add=def.filter(d=>d.cat==='Window'&&!lib.some(l=>l.code===d.code));add.forEach(d=>lib.push(clone(d)));if(add.length)notes.push(`Library updated: ${add.length} windows and glazing panels`)},
  3:(lib,notes)=>{const l=lib.find(x=>x.code==='HA1470');if(l&&num(l.h)===1250){l.h=740;notes.push('Height-adjustable desk shows at seated height (740 mm)')}},
  2:(lib,notes)=>{const def=defLib();const want=['WS1570','WSS1570','CH-PAN'];const add=def.filter(d=>want.includes(d.code)&&!lib.some(l=>l.code===d.code));
    const after={'WS1570':'WS1470','WSS1570':'WSS1470','CH-PAN':'CH-VIS'};
    add.forEach(d=>{const i=lib.findIndex(l=>l.code===after[d.code]);if(i>=0)lib.splice(i+1,0,clone(d));else lib.push(clone(d))});
    if(add.length)notes.push(`Library updated: ${add.map(d=>d.name).join(', ')}`);resolveSets(lib)},
  1:(lib,notes)=>{const def=defLib();let n=0;
    lib.forEach(l=>{if(rackSwingFix(l))n++});
    const add=def.filter(d=>(d.shape==='set'||d.code==='RK6008')&&!lib.some(l=>l.code===d.code));
    add.forEach(d=>{const after=d.code==='RK6008'?lib.findIndex(l=>l.code==='RK6010'):lib.reduce((p,l,i)=>l.cat===d.cat?i:p,lib.findIndex(l=>l.code===(d.cat==='Meeting set'?'HT1860':'EX2018')));if(after>=0)lib.splice(after+(d.code==='RK6008'?0:1),0,clone(d));else lib.push(clone(d))});
    if(n||add.length)notes.push('Library updated: '+[add.length?`${add.length} new items and sets`:'',n?`${n} rack swings`:''].filter(Boolean).join(', '));resolveSets(lib)}
};
/* nothing in a plan is further than 10 km from the origin or larger than that: beyond it the drawing maths breaks down */
const LIM=1e7;const inLim=v=>typeof v!=='boolean'&&v!==null&&v!==''&&isFinite(v)&&Math.abs(v)<=LIM;
const isPair=p=>Array.isArray(p)&&p.length>=2&&inLim(p[0])&&inLim(p[1]);
/* clean one saved object; returns the object, 'unknown' for a type this version cannot show, or null if it is broken */
/* ---- untrusted plan files (security review, 21 Dec 2026) ---- */
const SAFE_ID=/^[A-Za-z0-9_.:-]{1,64}$/,SAFE_COL=/^#[0-9a-fA-F]{3,8}$/,UNSAFE_CH=/[<>"'`\\]/,FREE_TEXT=new Set(['name','label','text','note','notes','title','desc','brand',/* a line of the person's own list of room sizes: looked up in it, never written into the page */'ent']);/* a library item's code and category: an apostrophe is a letter there, what breaks out of markup is not. Taken out the same way when a library is read (020-csv.js), so an item and its row in the library stay the same (27 Dec 2026) */const libWord=t=>String(t).replace(/[<>"`\\]/g,'');/* degrees, 0 to 360, to the thousandth that Turn the plan works in: whole degrees moved a text and the north a little each time a turned plan was opened */const degClean=v=>+((((num(v,0)%360)+360)%360).toFixed(3))%360;
const ID_KEYS=['id','gid','on','from','to'];
function planSafe(n){for(const k of Object.keys(n)){const v=n[k];
  if(ID_KEYS.includes(k)){if(v!=null&&!(typeof v==='string'&&SAFE_ID.test(v))){if(k==='id')delete n.id;else if(k==='gid')n.gid=null;else delete n[k]}continue}
  /* the mark of a grid column or beam is not a colour, though its name ends like one: taking it off here lost the grid's columns on every other floor when a plan was reopened */if(k==='bldCol'){if(v!==true)delete n[k];continue}
  /* a facade colour is a place in the list of them (FAC_COLS), not a colour: taking it off lost it when a plan was reopened */if(k==='fcol'||k==='fwall'){if(!(Number.isInteger(v)&&v>(k==='fwall'?-1:0)&&v<FAC_COLS.length))delete n[k];continue}
  if(/col(ou)?r?$|^col|fill$|stroke$/i.test(k)){if(v!=null&&!(typeof v==='string'&&SAFE_COL.test(v)))delete n[k];continue}
  if((k==='code'||k==='cat')&&typeof v==='string'){n[k]=libWord(v);continue}
  if(typeof v==='string'&&!FREE_TEXT.has(k)&&UNSAFE_CH.test(v))n[k]=v.replace(/[<>"'`\\]/g,'')}
  return n}
function normObj(o,seen){
  if(!o||typeof o!=='object')return null;
  if(typeof o.t!=='string'||!o.t)return null;
  if(!KNOWN_T.includes(o.t))return 'unknown';
  const n=Object.assign({},o);
  /* a plan file is untrusted (security review G8, 21 Dec 2026: a crafted colour or id ran script when written into the page). Ids are plain names,
     colours are hex, and no other field may carry the characters that break out of markup; names, labels and text are escaped where they are shown */
  planSafe(n);
  if(typeof n.id!=='string'||!n.id||seen.has(n.id))n.id=uid();seen.add(n.id);
  if(n.gid!=null&&typeof n.gid!=='string')n.gid=String(n.gid);if(n.gid===undefined)n.gid=null;
  const pts=a=>Array.isArray(a)?a.filter(isPair).map(p=>[+p[0],+p[1]]):[];
  /* wall types (499-wall-types-1-model.js) */if(n.wt!==undefined)wtClean(n);if(n.t==='room'){n.pts=pts(n.pts);if(n.pts.length<3)return null;n.name=String(n.name==null?'Room':n.name);/* a room's own false ceiling height (0: open to the soffit); see 449-ceilings.js */if(n.fc!=null&&n.fc!=='floor'&&!(typeof n.fc==='number'&&isFinite(n.fc)&&n.fc>=0&&n.fc<LIM))delete n.fc;/* a curved top, a sky garden, a truss bridge: 496-block-forms.js */roomFormClean(n);/* the floor's finish: 495-finishes.js */if(n.fin!==undefined&&!finOk(n.fin))delete n.fin;/* room number and finishes: 478-sheets-7-rooms.js */if(n.fs!==undefined||n.rno!==undefined)fsClean(n)}
  else if(n.t==='wall'){n.pts=pts(n.pts);if(n.pts.length<2)return null;n.th=num(n.th,100)>0?num(n.th,100):100;n.closed=!!n.closed;if(n.site==='boundary'){if(n.pts.length<3)return null;n.closed=true;const sb=num(n.setback,0);if(sb>0&&sb<LIM)n.setback=sb;else delete n.setback}/* a path or a paved area (471-paths.js) */if(isPaving(n)){if(!PV_FIN[n.fin])n.fin='concrete';if(n.site==='paved'){if(n.pts.length<3)return null;n.closed=true}const cv=num(n.cov,0);if(n.site==='path'&&cv>0&&cv<LIM)n.cov=cv;else delete n.cov;if(n.fl)n.fl=1;else delete n.fl}if(Array.isArray(n.bulge))n.bulge=n.bulge.map(v=>num(v,0));else delete n.bulge}
  else if(n.t==='item'){n.w=num(n.w,0);n.d=num(n.d,0);if(!(n.w>0&&n.d>0)||n.w>LIM||n.d>LIM)return null;n.x=num(n.x,0);n.y=num(n.y,0);if(!inLim(n.x)||!inLim(n.y))return null;n.r=num(n.r,0);if(Math.abs(n.r)>LIM)n.r=0;
    n.shape=String(n.shape||'rect');n.cat=String(n.cat||'Custom');n.code=String(n.code==null?'':n.code);n.name=String(n.name==null?'Item':n.name);n.label=String(n.label==null?'':n.label);
    ['h','a','seats','cf','cb'].forEach(k=>{n[k]=num(n[k],k==='h'?750:0);if(Math.abs(n[k])>LIM||n[k]<0&&k!=='a')n[k]=k==='h'&&n.shape!=='beam'?750:0});n.nests=!!n.nests;if(n.arms!=null)n.arms=!!n.arms;if(n.flip!=null)n.flip=!!n.flip;if(n.glass!=null&&!(n.glass===true&&/^door/.test(n.shape)))delete n.glass;n.rate=n.rate==null||n.rate===''?null:num(n.rate,null);if(n.rate<0)n.rate=null;
    n.pts=n.shape==='poly'?pts(n.pts):null;if(n.shape==='poly'&&n.pts.length<3)n.shape='rect';if(n.shape==='window'){n.sill=Math.max(0,num(n.sill,900));n.h=Math.max(0,n.h)}
    /* a service riser passes through floors as a core does */if(n.shape==='riser'){n.from=n.from?String(n.from):null;n.to=n.to?String(n.to):null;if(typeof n.sys!=='string')delete n.sys}
    /* a beam (463-struct-a-beams.js) */if(n.shape==='beam')beamNorm(n);if(isOut(n)){wayOld(n);outNorm(n)}/* a block on a site (483-site-1-model.js) */if(n.shape==='xblock'&&!blkNorm(n))return null;
    if(n.cat==='Core'){n.from=n.from?String(n.from):null;n.to=n.to?String(n.to):null;n.roof=n.shape==='stair'?n.roof!==false:false;n.h=0}
    /* audio visual items placed before they moved from IT to Electrical (16 Dec 2026) */if(n.cat==='IT'&&AV_ELEC.test(n.code))n.cat='Electrical';
    if(n.mount!=null){if(n.mount==='wall'||n.mount==='ceiling'){if(isOpening(n)||n.cat==='Core'||n.cat==='Site')delete n.mount}else delete n.mount}
    if(n.z!=null){n.z=num(n.z,0);if(!n.z||Math.abs(n.z)>LIM)delete n.z}
    if(isCeil(n)){n.drop=Math.max(0,num(n.drop,0));n.cov=Math.max(0,num(n.cov,0));if(/^cctv/.test(n.shape)){n.tilt=Math.max(0,Math.min(90,num(n.tilt,20)));n.fov=Math.max(50,Math.min(180,num(n.fov,90)));n.range=Math.max(500,num(n.range,15000))}}}
  else if(n.t==='text'){n.x=num(n.x,0);n.y=num(n.y,0);if(!inLim(n.x)||!inLim(n.y))return null;if(n.r!=null){n.r=degClean(n.r);if(!n.r)delete n.r}n.size=num(n.size,250)>0?num(n.size,250):250;n.text=String(n.text==null?'':n.text)}
  else if(n.t==='dim'){if(!isPair(n.a)||!isPair(n.b))return null;n.a=[+n.a[0],+n.a[1]];n.b=[+n.b[0],+n.b[1]]}
  else if(n.t==='trunk'){if(!Array.isArray(n.pts)||n.pts.length<2)return null;n.pts=n.pts.filter(isPair).map(p=>[+p[0],+p[1]]);if(n.pts.length<2)return null;n.w=Math.max(20,num(n.w,150));n.h=Math.max(20,num(n.h,100));/* a service run's level is one of three: z (underside above the floor) when it is there, otherwise sd (top below the slab soffit), otherwise drop (below the floor's ceiling, old data) */if(typeof n.z==='number'&&isFinite(n.z)&&n.z>=0){delete n.drop;delete n.sd}else if(typeof n.sd==='number'&&isFinite(n.sd)&&n.sd>=0){delete n.z;delete n.drop}else{delete n.z;delete n.sd;n.drop=Math.max(0,num(n.drop,30))}if(n.sys!=null&&typeof n.sys!=='string')delete n.sys;if(n.label!=null&&typeof n.label!=='string')delete n.label;
    /* a fall (1 in fall) and its lower end (0 the start); a plan from before falls has neither and stays level */if(n.fall!=null){const f=num(n.fall,NaN);if(f>=1&&f<=10000)n.fall=f;else delete n.fall}if(n.low!=null&&n.low!==0)delete n.low;/* the ends that drop to the unit under them (457-services-drops.js): 0, 1 or both; a plan from before has none */if(n.dn!=null){const d=Array.isArray(n.dn)?[...new Set(n.dn.filter(e=>e===0||e===1))].sort():[];if(d.length)n.dn=d;else delete n.dn}/* the mark of a run the electrical layout laid */if(n.laid!=null&&!(typeof n.laid==='string'&&/^[0-9a-z]{1,8}$/.test(n.laid)))delete n.laid}
  /* what a feature keeps on it (012-features.js) */(FEAT.clean[n.t]||[]).forEach(f=>f(n));return n;
}
/* review pins from a file (23 Dec 2026, with the pins that call the assistant, 581-pin-ask.js). A pin's id and number are written into the page, so one
   from someone else's file is made safe here: the id must look like an id or a new one is given, the number must be a whole number, the comment and the
   names must be text, a reply must be a reply, and the assistant's record must be one of the three it writes. Nothing is added to a pin that was right, so
   an old plan opens as it was saved. The limits are guards against a hostile file, set far above what the boxes in the Review tab take (box, talk), so nothing a person
   wrote is cut on opening; a thread past them loses its oldest replies, and the notice names the pins */
const PIN_LIM={pins:2000,replies:400,text:100000,name:80,box:10000,talk:200,me:60};
function pinClean(L,notes){const cut=[];let now=0;const str=(v,n)=>{if(typeof v!=='string')return'';if(v.length>n){cut.push(now);return v.slice(0,n)}return v},when=v=>typeof v==='string'&&v.length<=40,seen=new Set();
  let out=L.filter(p=>p&&typeof p==='object'&&!Array.isArray(p)).map((p,i)=>{const q=Object.assign({},p);now=Number.isInteger(q.no)&&q.no>0?q.no:i+1;if(q.roof!=null){if(q.roof)q.roof=1;else delete q.roof}q.x=num(q.x,0);q.y=num(q.y,0);
    if(!(typeof q.id==='string'&&SAFE_ID.test(q.id))||seen.has(q.id))q.id=uid();seen.add(q.id);if(q.lv!=null&&!(typeof q.lv==='string'&&SAFE_ID.test(q.lv)))q.lv=null;
    if(q.no!=null&&!(Number.isInteger(q.no)&&q.no>0&&q.no<1e9))delete q.no;if(q.text!=null)q.text=str(q.text,PIN_LIM.text);if(q.done!=null&&typeof q.done!=='boolean')q.done=!!q.done;
    ['by','doneBy'].forEach(k=>{if(q[k]!=null)q[k]=str(q[k],PIN_LIM.name)});['at','doneAt'].forEach(k=>{if(q[k]!=null&&!when(q[k]))delete q[k]});
    if(q.replies!=null){if(!Array.isArray(q.replies))delete q.replies;else{let R=q.replies.filter(r=>r&&typeof r==='object'&&!Array.isArray(r));if(R.length>PIN_LIM.replies){cut.push(now);R=R.slice(-PIN_LIM.replies)}
      q.replies=R.map(r=>{const z=Object.assign({},r,{by:str(r.by,PIN_LIM.name),at:when(r.at)?r.at:'',text:str(r.text,PIN_LIM.text)});if(z.ai!=null){if(z.ai)z.ai=1;else delete z.ai}return z})}}
    if(q.ai!=null){const a=q.ai;if(a&&typeof a==='object'&&['done','failed','undone','asked','answered'].includes(a.st)){const z={st:a.st};if(when(a.at))z.at=a.at;if(a.via==='here'||a.via==='ai')z.via=a.via;const I=Array.isArray(a.ids)?a.ids.filter(i=>typeof i==='string'&&SAFE_ID.test(i)).slice(0,8):[];if(I.length)z.ids=I;if(typeof a.x==='number'&&typeof a.y==='number'){z.x=num(a.x,0);z.y=num(a.y,0)}q.ai=z}else delete q.ai}
    return q});
  if(notes){const N=[...new Set(cut)];if(N.length)notes.push(`${N.length>1?'Pins':'Pin'} ${N.slice(0,8).join(', ')}${N.length>8?` and ${N.length-8} more`:''} held more than the planner keeps: the end of a very long text, or the oldest replies, were left out`);if(out.length>PIN_LIM.pins)notes.push(`This file has ${out.length} pins. The first ${PIN_LIM.pins} were kept`)}return out.slice(0,PIN_LIM.pins)}
/* objects of a kind this version does not know, on every floor and not only the open one (26 Dec 2026: those on closed floors were lost at the next save). Each keeps the list it was in (_in), and
   goes back there when the plan is written to a file. One that is in the open floor's list too is the same one, counted once */
function extraFind(b,extra){if(!b||typeof b!=='object')return;const odd=o=>o&&typeof o==='object'&&typeof o.t==='string'&&o.t&&!KNOWN_T.includes(o.t),text=extra.map(o=>JSON.stringify(o)),n0=extra.length;/* one that has no list yet comes first: two alike without an id are two */const seen=o=>{const s=JSON.stringify(o),L=extra.slice(0,n0).filter((x,i)=>o.id!=null&&x.id===o.id||text[i]===s);return L.find(x=>!x._in)||L[0]};
  const go=(L,at)=>{if(Array.isArray(L))L.forEach(o=>{if(!odd(o))return;const have=seen(o);if(have&&!have._in){have._in=at;return}extra.push(Object.assign({},o,{_in:at}))})};
  go(b.typical,'typical');go(b.cores,'cores');go(b.roofFit,'roof');(Array.isArray(b.levels)?b.levels:[]).forEach(l=>{if(!l||typeof l.id!=='string')return;go(l.fit,'fit|'+l.id);if(l.unique)go(l.base,'base|'+l.id)})}
/* null when there is none; open: those to go with the open floor's objects; bld: the building with each in its place, the plan's own left as it is */
function extraBack(p){const L=p.extraObjs;if(!L||!L.length)return null;const b=p.bld,q=L.map(o=>{const n=Object.assign({},o);delete n._in;return n});if(!b||!Array.isArray(b.levels))return{open:q,bld:b};
  const at=k=>q.filter((o,i)=>L[i]._in===k),add=(a,k)=>{const x=at(k);return x.length?(a||[]).concat(x):a},bld=Object.assign({},b,{typical:add(b.typical,'typical'),cores:add(b.cores,'cores'),...(at('roof').length?{roofFit:add(b.roofFit,'roof')}:{}),levels:b.levels.map(l=>{const n=Object.assign({},l),f=add(l.fit,'fit|'+l.id),s=l.unique?add(l.base,'base|'+l.id):l.base;if(f!==l.fit)n.fit=f;if(s!==l.base)n.base=s;return n})}),a=bldLevel(p),here=[undefined,'cores','fit|'+a.id,a.unique?'base|'+a.id:'typical'];
  return{open:q.filter((o,i)=>here.includes(L[i]._in)),bld}}
/* the parts of a plan that are written into the page as they stand, made safe on opening (30 Dec 2026): what was right stays as it was, so an old plan opens the same.
   A snapshot: its id is a plain name (a new one if not, and its revision goes with it), its size and time are numbers; one with no layout in it cannot be compared or restored */
function snapsClean(out,notes){const T=v=>v==null?'':String(v),N=(v,d)=>typeof v==='number'&&isFinite(v)?v:num(v,d),ids=new Map(),seen=new Set();let lost=0;
  if(out.snaps)out.snaps=out.snaps.filter(s=>{if(s.data&&typeof s.data==='object'&&Array.isArray(s.data.objs))return true;lost++;return false}).map(s=>{const q=Object.assign({},s);if(!(typeof q.id==='string'&&SAFE_ID.test(q.id))||seen.has(q.id)){const id=uid();if(!ids.has(q.id)&&!seen.has(q.id))ids.set(q.id,id);q.id=id}seen.add(q.id);
    q.name=T(q.name)||'Snapshot';if(typeof q.time!=='number'||!isFinite(q.time))q.time=Date.parse(q.time)||0;if(q.kb!=null&&typeof q.kb!=='number')q.kb=N(q.kb,0);return q});
  if(out.revs)out.revs=out.revs.filter(r=>!Array.isArray(r)).map((r,i)=>{const q=Object.assign({},r);q.no=N(q.no,i+1);q.date=T(q.date);q.desc=T(q.desc);if(ids.has(q.snapId))q.snapId=ids.get(q.snapId);else if(!(typeof q.snapId==='string'&&SAFE_ID.test(q.snapId)))q.snapId=null;return q});
  if(lost)notes.push(`${lost} damaged ${lost===1?'snapshot was':'snapshots were'} left out`)}
/* the section cut's line, and the second one's (secB looks at its own points) */
function secClean(s){const P=p=>isPair(p)&&p.length===2?[+p[0],+p[1]]:null,a=P(s.a),b=P(s.b);if(a&&b){s.a=a;s.b=b;['on','flip'].forEach(k=>{if(s[k]!=null)s[k]=!!s[k]})}else{delete s.a;delete s.b}if(s.b2!==undefined&&!(s.b2&&typeof s.b2==='object'&&P(s.b2.a)&&P(s.b2.b)))delete s.b2;return!!(s.a||s.b2)}
/* a part of a component: as saved, with nothing in it that a thing on the plan could not have, or null */
function cmpPartClean(o){const x=planSafe(Object.assign({},o));if(!KNOWN_T.includes(x.t))return x;const n=normObj(clone(x),new Set());if(!n||n==='unknown')return null;['pts','a','b','bulge'].forEach(k=>{if(x[k]&&typeof x[k]==='object'){if(n[k])x[k]=n[k];else delete x[k]}});Object.keys(n).forEach(k=>{if(typeof n[k]==='number'&&typeof x[k]==='string')x[k]=n[k]});return x}
/* any saved plan, any version -> current in-memory plan */
const NAME_MAX=120;const PLAN_KEYS=['comps','scenes','guides','axes','app','appVersion','v','name','objs','extraObjs','underlay','locked','bld','north','pid','pins','snaps','revs','notes','style','section','fire','cost','brief','agreed','prog','site','saved','rs','oc','svz','rv','sheets','elec','wallT','blocks','part'];
/* is this value nested deeper than d levels? (no recursion, so a hostile file cannot exhaust the stack) */
function tooDeep(v,d){let cur=[v];for(let i=0;i<=d;i++){const nx=[];for(const x of cur){if(x&&typeof x==='object')for(const k in x){const y=x[k];if(y&&typeof y==='object')nx.push(y)}}if(!nx.length)return false;cur=nx}return true}
function migratePlan(raw,asIs){
  if(!raw||typeof raw!=='object'||!Array.isArray(raw.objs))throw new Error('Not a plan file.');
  const p=clone(raw);const notes=[];const fileV=Math.max(1,Math.floor(num(p.v,1)));let v=fileV;
  while(v<PLAN_V){if(PLAN_STEPS[v])PLAN_STEPS[v](p,notes);v++}
  const seen=new Set(),extra=Array.isArray(p.extraObjs)?p.extraObjs.slice():[];let bad=0,objs=[];
  p.objs.forEach(o=>{const n=normObj(o,seen);if(n==='unknown')extra.push(o);else if(n)objs.push(n);else bad++});extraFind(p.bld,extra);
  /* a typed service run is one straight piece: a saved one with bends becomes its pieces (old trunking with no system is left whole) */objs=svcSplit(objs,seen);
  let u=p.underlay;
  if(u&&typeof u==='object'){u=Object.assign({},u);['x','y','w','h','mpp'].forEach(k=>u[k]=num(u[k],k==='mpp'?10:0));if(!(u.mpp>0))u.mpp=10;/* a picture is kept in the plan itself: an address in the web was asked for as soon as the plan opened, and told its owner who has it (30 Dec 2026) */if(u.src&&!(typeof u.src==='string'&&/^data:(?!text|application)[^"'<>]*$/i.test(u.src)))u.src=null;['page','op','sc','rot'].forEach(k=>{if(u[k]!=null&&typeof u[k]!=='number')u[k]=num(u[k],k==='op'?0.6:0)});if(u.uid!=null&&!(typeof u.uid==='string'&&SAFE_ID.test(u.uid)))delete u.uid;/* a map under the plan: its place is kept, never a picture (296-map-ground.js) */if(u.map!==undefined){u.map=mapClean(u.map);if(u.map)delete u.src;else delete u.map}}else u=null;
  if(fileV>PLAN_V)notes.unshift(`This file was saved by a newer version of the planner (plan format ${fileV}). Get the latest planner to see everything in it`);
  if(extra.length)notes.push(`${extra.length} ${extra.length===1?'object':'objects'} from a newer version kept but not shown`);
  if(bad)notes.push(`${bad} damaged ${bad===1?'object was':'objects were'} skipped`);
  const out=Object.assign({},p,{v:Math.max(fileV,PLAN_V),name:String(p.name||'Untitled plan').slice(0,NAME_MAX),objs,underlay:u,locked:!!p.locked});
  /* parts that must be lists or text: anything else is dropped, with a note */
  {const dropped=[];if(out.guides!=null){if(!Array.isArray(out.guides)){delete out.guides;dropped.push('guides')}else out.guides=out.guides.filter(g=>g&&Array.isArray(g.a)&&Array.isArray(g.b)&&[g.a[0],g.a[1],g.b[0],g.b[1]].every(v=>typeof v==='number'&&isFinite(v)&&Math.abs(v)<=1e7)).map(g=>({a:[g.a[0],g.a[1]],b:[g.b[0],g.b[1]]}))}if(out.comps!=null){if(typeof out.comps!=='object'||Array.isArray(out.comps)){delete out.comps;dropped.push('comps')}else{const c2={};Object.keys(out.comps).slice(0,2000).forEach(k=>{const c=out.comps[k];if(SAFE_ID.test(k)&&c&&typeof c==='object'&&Array.isArray(c.objs))c2[k]={name:String(c.name||'Component').slice(0,60),objs:c.objs.filter(x=>x&&typeof x==='object'&&typeof x.t==='string').slice(0,5000).map(cmpPartClean).filter(Boolean)}});if(Object.keys(c2).length)out.comps=c2;else delete out.comps}}if(out.scenes!=null){if(!Array.isArray(out.scenes)){delete out.scenes;dropped.push('scenes')}else out.scenes=out.scenes.filter(c=>c&&typeof c==='object'&&c.v&&[c.v.x,c.v.y,c.v.k].every(v=>typeof v==='number'&&isFinite(v))).slice(0,100).map(c=>{const n={name:String(c.name||'Scene').slice(0,60),v:{x:c.v.x,y:c.v.y,k:c.v.k},d3:!!c.d3};if(c.cam&&Array.isArray(c.cam.p)&&Array.isArray(c.cam.t)&&c.cam.p.concat(c.cam.t).every(v=>typeof v==='number'&&isFinite(v)))n.cam={p:c.cam.p.slice(0,3),t:c.cam.t.slice(0,3),fov:+c.cam.fov||50};if(c.par)n.par=true;/* the Building view, and the floor that was open (390-sketchup.js) */if(c.bld===true&&n.d3)n.bld=true;if(typeof c.lv==='string'&&SAFE_ID.test(c.lv))n.lv=c.lv;if(c.xray)n.xray=true;if(Array.isArray(c.hidden))n.hidden=c.hidden.filter(x=>typeof x==='string').slice(0,20000);return n})}['pins','snaps','revs'].forEach(k=>{if(out[k]!=null&&!Array.isArray(out[k])){delete out[k];dropped.push(k)}else if(Array.isArray(out[k]))out[k]=out[k].filter(x=>x&&typeof x==='object')});snapsClean(out,notes);if(out.notes!=null&&typeof out.notes!=='string'){delete out.notes;dropped.push('notes')}
    /* plan-level parts of the wrong shape break later code (a null campus link stopped every rename and with it the autosave): cleaned or left out here */
    if(out.site!=null){if(typeof out.site!=='object'||Array.isArray(out.site)){delete out.site;dropped.push('site')}else out.site={x:num(out.site.x,0),y:num(out.site.y,0),r:num(out.site.r,0),links:(Array.isArray(out.site.links)?out.site.links:[]).filter(k=>k&&typeof k==='object'&&typeof k.to==='string'),paths:(Array.isArray(out.site.paths)?out.site.paths:[]).filter(k=>k&&typeof k==='object'&&Array.isArray(k.pts)&&k.pts.length>=2&&k.pts.every(q=>Array.isArray(q)&&isFinite(+q[0])&&isFinite(+q[1]))).slice(0,200).map(k=>Object.assign(planSafe(Object.assign({},k)),{pts:k.pts.map(q=>[+q[0],+q[1]])}))}}
    ['brief','prog','cost','fire','style','section'].forEach(k=>{if(out[k]!=null&&(typeof out[k]!=='object'||Array.isArray(out[k]))){delete out[k];dropped.push(k)}});
    /* the cost plan's typed rates (473-cost-plan.js): numbers only, anything else is left out */if(out.cost&&out.cost.plan!==undefined){const q=cpClean(out.cost.plan);out.cost=Object.assign({},out.cost);if(q)out.cost.plan=q;else{delete out.cost.plan;dropped.push('cost plan')}}
    if(out.brief&&!Array.isArray(out.brief.rooms)){delete out.brief;dropped.push('brief')}if(out.brief){const N=(o,L)=>L.forEach(k=>{if(o[k]!=null&&typeof o[k]!=='number')o[k]=o[k]===''?null:num(o[k],null)});N(out.brief,['floors']);out.brief.rooms=out.brief.rooms.filter(r=>r&&typeof r==='object'&&!Array.isArray(r));out.brief.rooms.forEach(r=>N(r,['qty','area','seats']))}
    if(out.prog)out.prog=progClean(out.prog);if(out.style)['wall','floor'].forEach(k=>{if(out.style[k]!=null&&!(typeof out.style[k]==='string'&&SAFE_COL.test(out.style[k])))delete out.style[k]});if(out.section&&!secClean(out.section)){delete out.section;dropped.push('section')}
    if(Array.isArray(out.pins))out.pins=pinClean(out.pins,notes);
    const known=new Set(PLAN_KEYS);Object.keys(out).forEach(k=>{if(!known.has(k)&&out[k]&&typeof out[k]==='object'&&tooDeep(out[k],12)){delete out[k];dropped.push(k)}});
    if(dropped.length)notes.push(`${dropped.length} damaged ${dropped.length===1?'part':'parts'} of the file (${dropped.join(', ')}) ${dropped.length===1?'was':'were'} left out`)}
  if(extra.length)out.extraObjs=extra;else delete out.extraObjs;
  /* building contents: clean every floor, then rebuild the active floor from them */
  ensureBld(out);{const b=out.bld;if(b.arch!=null){b.arch=archClean(b.arch);if(!b.arch)delete b.arch}const norm=arr=>{const seen=new Set();return svcSplit((Array.isArray(arr)?arr:[]).map(o=>normObj(o,seen)).filter(o=>o&&o!=='unknown'),seen)};
    b.typical=norm(b.typical);b.cores=norm(b.cores);/* what stands on the roof, and the column grid, were taken as they came (30 Dec 2026) */b.roofFit=norm(b.roofFit);if(b.grid!=null){const g=b.grid,N=a=>(Array.isArray(a)?a:[]).filter(v=>typeof v==='number'&&isFinite(v)),ok=!Array.isArray(g)&&(Array.isArray(g.X)||Array.isArray(g.Y));if(ok)Object.assign(planSafe(g),{X:N(g.X),Y:N(g.Y)});else delete b.grid}strClean(b);b.levels=b.levels.filter(l=>l&&typeof l==='object').map(l=>Object.assign(l,{id:typeof l.id==='string'&&SAFE_ID.test(l.id)?l.id:uid(),kind:l.kind==='B'?'B':'L',unique:!!l.unique,fit:norm(l.fit),base:l.unique?norm(l.base):undefined,names:l.names&&typeof l.names==='object'?l.names:{}}));fitsClean(b,norm);
    if(!b.levels.length)b.levels.push({id:uid(),kind:'L',unique:false,fit:[],names:{}});b.levels.sort((x,y)=>(x.kind==='B'?0:1)-(y.kind==='B'?0:1));/* parking lots saved before 24 Dec 2026 were kept with the ground floor */{const lots=b.cores.filter(isLot);if(lots.length){b.cores=b.cores.filter(o=>!isLot(o));const g=b.levels[groundI(b)];g.fit=g.fit.concat(lots)}}if(b.siteplan!==undefined){b.siteplan=siteplanClean(b.siteplan);if(!b.siteplan)delete b.siteplan}if(!b.levels.some(l=>l.id===b.active))b.active=bldLevel(out).id;/* what a feature keeps on the building (012-features.js) */FEAT.clean.bld.forEach(f=>f(b));
    /* rooms are the spaces the walls enclose: a room saved with a wall across it is split now (asIs: another window's live copy is taken as it stands) */
    /* a plan that carries the mark rs was saved by a StoreyBook that splits rooms as walls are drawn: its rooms are already what the session made of them, and they open
       exactly as saved. That includes a room the user moved across a wall, which the session leaves whole; splitting it on open gave back a different plan from the one
       saved (random user engineer-2, 16 Dec 2026). A file without the mark (older, or written by something else) has its rooms split along its walls as before */
    if(!asIs&&!(num(raw.rs,0)>=1))rsOnLoad(out,notes);out.rs=1;/* open ceilings: only a plan that carries the mark has them. A plan without it gets the key with no value, so that it is not picked up from a blank plan it is laid over, and is not written to the file */out.oc=num(raw.oc,0)===1?1:undefined;syncFloorIn(out)}
  /* services in one zone (455-services-zone.js): only the mark 1 counts, and a plan without it is not given the key */if(num(out.svz,0)===1)out.svz=1;else delete out.svz;
  /* the design review's order, gaps, accepted issues and rounds (474-design-review.js): cleaned, or no key */{const rv=rvClean(out.rv);if(rv)out.rv=rv;else delete out.rv}
  /* the thickness of room walls: a number, or no key and the caller says what it is (050-state.js) */if(!wallTOk(out.wallT))delete out.wallT;
  /* the drawing sheets' title block and choices (478-sheets-4-set.js): cleaned, and a plan without them is not given the key */if(out.sheets!=null){const q=shNorm(out.sheets);if(q)out.sheets=q;else delete out.sheets}
  /* the agreed brief (485-brief-a-agreed.js): cleaned, and a plan without one is not given the key */if(out.agreed!=null){const q=briefClean(out.agreed);if(q)out.agreed=q;else{delete out.agreed;notes.push('The agreed brief in this file was damaged and was left out')}}
  /* the electrical layout's settings (466-electrical.js) */{const e=elecClean(out.elec);if(e)out.elec=e;else delete out.elec}
  /* several blocks on one site */siteClean(out,notes);
  out.north=degClean(out.north);/* an id of the app's own shape, and never a name every plain object has ("constructor") */if(typeof out.pid!=='string'||!/^[\w-]{1,64}$/.test(out.pid)||out.pid in{})out.pid=uid();
  return{plan:out,notes,fileV};
}

