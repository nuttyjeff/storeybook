/* ================= what "set" can change, and what the assistant's commands answer when they change nothing =================
   One table of settings (AI_SETS). "set" (500-ai-commands.js) reads it: a setting it has, on a thing it is for, inside its limits, is put; anything else is said, with the
   reason, and never answered with "edited". Found 25 Dec 2026: raised_floor was kept under a name nothing reads, curved walls came out straight, and w or d on a room said
   "edited" and left the room as it was.
   The limits are the ones of the boxes in Details, or sizes no building has: none of them is a building rule. */
/* the kinds of thing, as a person would name them */
const AI_KINDS={room:o=>o.t==='room',wall:o=>o.t==='wall'&&!o.site,road:o=>o.t==='wall'&&o.site==='road',fence:o=>o.t==='wall'&&o.site==='fence',path:o=>isPaving(o)&&o.site==='path',paved_area:o=>isPaving(o)&&o.site==='paved',text:o=>o.t==='text',
  door:o=>o.t==='item'&&/^door/.test(o.shape||''),window:o=>o.t==='item'&&isWin(o),stair:o=>o.t==='item'&&o.shape==='stair',lift:o=>o.t==='item'&&o.shape==='lift',column:o=>o.t==='item'&&isCol(o),beam:o=>isBeam(o),
  'L-desk':o=>o.t==='item'&&o.shape==='L',carpentry:o=>isCarp(o),riser:o=>isRiser(o),run:o=>o.t==='trunk',item:o=>o.t==='item'};
const aiIs=(o,kinds)=>!!o&&kinds.split(', ').some(k=>AI_KINDS[k]&&AI_KINDS[k](o)),aiKindName=o=>Object.keys(AI_KINDS).find(k=>AI_KINDS[k](o))||'thing of this kind';
/* a size, by the same way the box in Details takes it: joinery and beams keep the line they stand on, round risers stay round, a drawn outline is stretched */
function aiSizePut(o,f,v){if(isCarp(o)&&carpField(o,f,String(v),{}))return;if(isBeam(o)&&beamField(o,f,String(v)))return;if(isRiser(o)&&svcRiserField(o,f,String(v)))return;if(o.t==='trunk'){svcField(o,f,String(v));return}
  if(o.shape==='poly'&&f!=='h'&&o.pts){const s=v/o[f];o.pts=o.pts.map(p=>f==='w'?[p[0]*s,p[1]]:[p[0],p[1]*s])}o[f]=v}
/* k: the name in the command. on: the kinds it is for. t: num (lo to hi), yes (true or false), text (to n letters). f: the app's own field, or put(o,v). say: for a person, and for the guide */
const AI_SETS=[
  {k:'name',on:'room, item',t:'text',n:60,f:'name',say:'its name'},
  {k:'label',on:'item, run',t:'text',n:60,f:'label',say:'what is written by it on the plan'},
  {k:'w',on:'item, run',t:'num',lo:1,hi:1e6,put:(o,v)=>aiSizePut(o,'w',v),say:'width, mm'},
  {k:'d',on:'item',t:'num',lo:1,hi:1e6,put:(o,v)=>aiSizePut(o,'d',v),say:'depth, mm'},
  {k:'h',on:'item, wall, fence, run',t:'num',lo:1,hi:1e6,put:(o,v)=>aiSizePut(o,'h',v),say:'height, mm'},
  {k:'thickness',on:'wall, fence',t:'num',lo:50,hi:2000,f:'th',say:'thickness of the wall, mm'},
  {k:'thickness',on:'path',t:'num',lo:100,hi:100000,f:'th',say:'width of the path, mm'},
  {k:'finish',on:'path, paved_area',t:'text',n:30,put:(o,v)=>{const f=pvFinWord(v);if(!f)throw new Error(`finish must be one of ${Object.keys(PV_FIN).join(', ')}`);o.fin=f;delete o.col},say:`what it is made of: ${Object.keys(PV_FIN).join(', ')}`},
  {k:'covered',on:'path',t:'yes',put:(o,v)=>{if(v)o.cov=o.cov||PV.cover;else delete o.cov},say:'a flat roof on posts over the path'},
  {k:'thickness',on:'road',t:'num',lo:1000,hi:100000,f:'th',say:'width of the road, mm'},
  {k:'sill',on:'window',t:'num',lo:0,hi:20000,f:'sill',say:'height of the sill above the floor, mm'},
  {k:'leg',on:'L-desk',t:'num',lo:0,hi:10000,f:'a',say:'depth of the return, mm'},
  {k:'seats',on:'item',t:'num',lo:0,hi:5000,whole:true,f:'seats',say:'how many it seats'},
  {k:'rate',on:'item',t:'num',lo:0,hi:1e9,f:'rate',say:'price of one, only as the person gives it'},
  {k:'exit',on:'door, stair',t:'yes',f:'exit',say:'a way out of the building'},
  {k:'text',on:'text',t:'text',n:120,f:'text',say:'the words'},
  {k:'size',on:'text',t:'num',lo:100,hi:20000,f:'size',say:'height of the letters, mm'},
  {k:'entitlement',on:'room',t:'text',n:20,put:(o,v)=>{const k=v.replace(/\s+/g,''),M=migMap();if(!k||/^auto$/i.test(k)){delete o.ent;return}if(/^none$/i.test(k)){o.ent='none';return}const q=[...M.keys()].find(x=>x.toLowerCase()===k.toLowerCase());if(!q)throw new Error(`no rank ${k.slice(0,20)}: there is ${[...M.keys()].join(', ')}, or none`);o.ent=q},say:'rank code for the entitlement check, or none'},
  {k:'raised_floor',on:'room',t:'num',lo:0,hi:5000,put:(o,v)=>{if(v)o.raise=v;else delete o.raise},say:'raised floor, mm above the slab; 0 for none'}];
/* which thing or things a command is about, and never a setting */
const AI_SEL=new Set(['do','cmd','command','id','ids']);
/* a setting asked for on something that has it by another way */
const aiSetHint=(o,k)=>o.t==='room'&&/^(w|d|h|width|depth)$/.test(k)?'a room\'s size is changed by reshape_room, which takes its doors, furniture and neighbours along':'';
/* one value, read. {v} or {bad: why} */
function aiSetVal(r,v){if(r.t==='any')return{v};if(r.t==='yes')return typeof v==='boolean'?{v}:/^(true|yes|on|1)$/i.test(String(v))?{v:true}:/^(false|no|off|0)$/i.test(String(v))?{v:false}:{bad:`${r.k} must be true or false`};
  if(r.t==='num'){const n=v===null||v===''||typeof v==='boolean'?NaN:+v;if(!isFinite(n)||n<r.lo||n>r.hi)return{bad:`${r.k} must be a number from ${fmt(r.lo)} to ${fmt(r.hi)}`};return{v:r.whole?Math.round(n):n}}
  if(v===null||typeof v==='object')return{bad:`${r.k} must be text`};const t=String(v).replace(/\s+/g,' ').trim().slice(0,r.n);return!t&&r.k==='name'?{bad:'a name needs at least one letter'}:{v:t}}
/* put the settings of a command on one thing. {did: what changed, same: what was so already, no: what was not done, and why} */
function aiSetOn(o,c){const did=[],same=[],no=[];Object.keys(c).forEach(k=>{if(AI_SEL.has(k)||k[0]==='_'||c[k]===undefined)return;const R=AI_SETS.filter(r=>r.k===k),r=R.find(q=>aiIs(o,q.on));
    if(!r){no.push(aiSetHint(o,k)||(R.length?`${k} is for ${R.map(q=>q.on).join(', ')}, and this is a ${aiKindName(o)}`:`there is no setting called ${JSON.stringify(k.slice(0,30))}`));return}
    const q=aiSetVal(r,c[k]);if(q.bad){no.push(q.bad);return}const was=JSON.stringify(o);try{if(r.put)r.put(o,q.v);else o[r.f]=q.v}catch(e){no.push(e.message||String(e));return}(JSON.stringify(o)===was?same:did).push(k)});return{did,same,no}}
/* a thing that is not on the open floor: say where it is */
function aiNoObj(id){const nm=levelNames(S.bld||ensureBld(S)),l=S.bld.levels.find(q=>q.id!==S.bld.active&&(q.fit||[]).concat(q.unique?q.base||[]:[]).some(o=>o.id===id));return`no object ${String(id).slice(0,40)}${l?` on the open floor: it is on ${nm[l.id]}, so send go_floor ${nm[l.id]} first`:''}`}
function aiSet(c,not,info){/* many at once (508-ai-many.js) */if(c.all!=null||c.id==null&&Array.isArray(c.ids))return aiSetMany(c,not,info);const o=byId(c.id);if(!o)throw new Error(aiNoObj(c.id));const r=aiSetOn(o,c);if(!r.did.length&&!r.same.length)throw new Error(r.no.length?r.no.join('; '):'say what to set');r.no.forEach(not);if(info&&!roofMode&&r.did.some(k=>k!=='name'||o.t!=='room')&&isBaseObj(o)&&!isBldObj(o)&&!bldLevel(S).unique){const w=floorShared([levelNames(S.bld)[S.bld.active]]);if(w&&!info.includes(w+'.'))info.push(w+'.')}return r.did.length?'edited':'already so'}
/* things by id, for a command that takes away or changes what is there: the ones not found are said, and none found is no change */
function aiGone(ids,not){const L=[...new Set(ids)],miss=L.filter(id=>!byId(id));if(miss.length===L.length)throw new Error(L.length?aiNoObj(miss[0]):'it needs "ids"');miss.slice(0,5).forEach(id=>not(aiNoObj(id)));return new Set(L.filter(id=>!miss.includes(id)))}
/* ---- the building's own settings: what was asked and cannot be ---- */
const aiBldKey=()=>JSON.stringify(Object.assign({},S.bld,{typical:0,cores:0,roofFit:0,levels:S.bld.levels.map(l=>Object.assign({},l,{base:0,fit:0,names:0}))}));
const aiPick=(k,v,L)=>v==null||L.some(q=>q[0]===v)?'':`no ${k} called ${JSON.stringify(String(v).slice(0,30))}: there is ${L.map(q=>q[0]).join(', ')}`;
function aiBldNo(c,floor){const no=[aiPick('facade',c.facade,FACADES),aiPick('roof',c.roof,ROOFS),aiPick('terrace',c.terrace,TERRACES),aiPick('terrace_top',c.terrace_top,TERRACE_TOPS),aiPick('parapet_style',c.parapet_style,PAR_STYLES),
    c.crown==null||c.crown===false?'':aiPick('crown',typeof c.crown==='string'?c.crown:c.crown.kind,CROWNS),c.pitch!=null&&!(+c.pitch>=1&&+c.pitch<=60)?'pitch must be from 1 to 60 degrees':'',
    c.facade_colour!=null&&!facHex(c.facade_colour)&&!(+c.facade_colour>=0&&+c.facade_colour<FAC_COLS.length)?`facade_colour must be a number from 0 to ${FAC_COLS.length-1}, or a code such as "#4a4038"`:''].concat(['ceiling','void','slab','slabB1','parapet','roofSlab'].map(k=>c[k]!=null&&!(aiNum(c[k],-1)>=0)?`${k} must be a size in mm`:k==='ceiling'&&c[k]!=null&&aiNum(c[k],0)<1000?`ceiling must be 1,000 mm or more, floor to ceiling (sizes are in mm)`:''),floor&&c.floor_to_floor!=null?(l=>{const m=l?1000+lvVal(S.bld,l,'void')+slabAbove(S.bld,S.bld.levels.indexOf(l)):1000;return aiNum(c.floor_to_floor,0)>=m?'':`floor_to_floor must be ${fmt(m)} mm or more: a ceiling at 1,000, the void and the slab above (sizes are in mm)`})(aiLevelByName(c.floor)):'').filter(Boolean);
  /* a colour is a floor's, a room's or an option of the facade; and a floor of its own goes back to the typical layout by its own command */if(!floor&&c.facade_colour!=null)no.push('facade_colour is for a floor or a room. For the whole building put "col" in facade_options, under the facade\'s name');
  const O=c.facade_options;if(O&&typeof O==='object')Object.keys(O).forEach(kind=>{const D=FACADE_OPTS[kind],src=O[kind];if(!D){no.push(`facade_options has no facade called ${JSON.stringify(kind.slice(0,30))}`);return}if(!src||typeof src!=='object')return;
    Object.keys(src).forEach(k=>{if(k==='walk_sides'&&D.some(d=>d[0]==='walk'))return;const d=D.find(q=>q[0]===k);if(d&&d[7]==='sw'&&facHex(src[k]))src[k]=facOwn(S.bld,src[k]);const v=+src[k];if(!d)no.push(`${kind} has no option ${JSON.stringify(k.slice(0,30))}: it has ${D.map(q=>q[0]).join(', ')}`);else if(!(isFinite(v)&&v>=d[2]&&v<=d[3]))no.push(`${kind} ${k} must be from ${d[2]} to ${d[3]}`)})});return no}
/* the names a person uses for a layer, and the app's own */
const AI_LAYERS={furniture:['furn'],items:['furn'],rooms:['walls'],walls:['walls'],clearances:['zones'],zones:['zones'],dimensions:['measures','walldims'],text:['texts'],names:['labels'],labels:['labels'],areas:['areas'],grid:['grid'],column_grid:['cgrid'],underlay:['under'],mig:['mig'],security:['secz'],services:['svc'],ceiling:['ceil'],beams:['beams'],carpentry:['carp'],doors:['doors'],site:['site'],coverage:['cover']};
const aiLayers=v=>{const t=String(v||''),k=t.toLowerCase().trim();return Object.prototype.hasOwnProperty.call(AI_LAYERS,k)?AI_LAYERS[k]:LAYER_DEF.some(q=>q[0]===t)?[t]:null};
