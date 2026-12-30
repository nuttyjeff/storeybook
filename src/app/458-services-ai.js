/* ================= services: the AI's design commands ================= */
/* Goal step G3, slice 1 (backlog, 20 Dec 2026): the commands a services agent needs, run by aiRun (500-ai-commands.js) exactly as the tools run them by
   hand, so the AI's runs, risers and devices are the same objects a person draws.
     service           one run per straight piece, as the Services tool draws it. Drainage falls 1:60 toward its last point unless "fall" says otherwise
     riser             a vertical run through floors                  device   a device from the Library, on a run of its system
     services_zone     the plan's level setting (One zone or Separate bands, 455-services-zone.js)
     offset_crossings  Offset all crossings on this floor               drop     a run end over plant or a fitting it serves, joined to it
     check services    the five services checks as text lines
   REFUSALS. A command is refused only by an approved rule ("In use" in docs/rules/), and the refusal names it. Nothing else is checked here:
     SVC-D18  a drainage discharge pipe (or stack) under 100 mm, or laid at a fall outside 1:20 to 1:60 (services.md)
     SVC-D23  a condensate drain from an AHU that falls less than 1:100 (services.md; the same reading as the Drainage falls check, 456-services-fall.js)
     ARC-51   a run whose underside is below 2,000 above its floor (architecture.md); a drop down to a unit is not a run and is not refused
   A device with no run of its system within reach is refused too: that is not a code rule, it is where the device would sit. */
const SVC_D18_DIA=100;
/* a system named by its key (sa), its code (SA) or its name (Supply air duct) */
function svcAiSys(v){const s=String(v||'').trim().toLowerCase();if(svcHas(s))return s;const k=Object.keys(SVC_SYS).find(k=>SVC_SYS[k].code.toLowerCase()===s||SVC_SYS[k].n.toLowerCase()===s);
  if(!k)throw new Error('system must be one of '+Object.keys(SVC_SYS).join(', '));return k}
/* "size":"400x300" (a duct, tray or trunking) or "dia":100 (a pipe): {w, h} or null */
function svcAiSize(sys,c){const T=SVC_SYS[sys];
  if(c.dia!=null){const v=aiNum(c.dia,NaN);if(!(v>=10&&v<=3000))throw new Error('dia must be 10 to 3000 mm');if(!T.round)throw new Error(T.n+' is rectangular: give "size":"WxH" in mm');return{w:Math.round(v),h:Math.round(v)}}
  if(c.size!=null){const m=/^\s*(\d+(?:\.\d+)?)\s*(?:[x×*]\s*(\d+(?:\.\d+)?))?\s*$/i.exec(String(c.size));if(!m)throw new Error('size must be "WxH" in mm, as "400x300"');const w=Math.round(+m[1]),h=T.round?w:Math.round(m[2]!=null?+m[2]:w);
    if(!(w>=10&&w<=5000&&h>=10&&h<=5000))throw new Error('size must be 10 to 5000 mm each way');return{w,h}}
  return null}
/* "level":{"below_soffit":30} (its top below the slab soffit) or {"above_floor":2700} (its underside above the floor) */
function svcAiLevel(o,lv){if(lv==null)return;if(typeof lv!=='object')throw new Error('level must be {"below_soffit":mm} or {"above_floor":mm}');
  if(lv.below_soffit!=null){const v=aiNum(lv.below_soffit,NaN);if(!(v>=0&&v<=30000))throw new Error('below_soffit must be 0 or more, in mm');o.sd=Math.round(v);delete o.z;delete o.drop;return}
  if(lv.above_floor!=null){const v=aiNum(lv.above_floor,NaN);if(!(v>=0&&v<=30000))throw new Error('above_floor must be 0 or more, in mm');o.z=Math.round(v);delete o.sd;delete o.drop;return}
  throw new Error('level must be {"below_soffit":mm} or {"above_floor":mm}')}
/* "fall":60 or "1:60": the n of 1 in n; 0 is level */
function svcAiFall(v){if(v==null)return null;const m=/^\s*1\s*:\s*(\d+(?:\.\d+)?)\s*$/.exec(String(v)),n=m?+m[1]:aiNum(v,NaN);if(!(n>=0&&isFinite(n)))throw new Error('fall must be a number, 60 for 1:60, or 0 for level');return n}
/* "bend":"90", "45" or "curved" (459-services-bends.js): the run's bend style, or null for the system's default */
function svcAiBend(v){if(v==null)return null;const t=String(v).trim().toLowerCase().replace(/°|deg(rees?)?/g,'');const k=t==='90'?'90':t==='45'?'45':t==='curved'||t==='curve'||t==='c'?'c':null;if(!k)throw new Error('bend must be "90", "45" or "curved"');return k}
/* why the rules refuse one piece, or '' */
function svcAiRefuse(o){const out=[];
  if(o.sys==='dr'){const cond=svcIsCond(o,S.objs);if(!cond&&o.w<SVC_D18_DIA-0.5)out.push(`refused by rule SVC-D18 (${SVC_FALLS.dr.cite}): a drainage discharge pipe is at least ${SVC_D18_DIA} mm, this one is ${r1(o.w)}`);
    const why=svcFallWhy(o,S.objs);if(why)out.push(cond?`refused by rule ${SVC_FALLS.cond.rule} (${SVC_FALLS.cond.cite}): a condensate drain falls at least 1:${SVC_FALLS.cond.max}; this one ${why}`:`refused by rule SVC-D18 (${SVC_FALLS.dr.cite}): a drainage discharge pipe is laid at a fall of 1:${SVC_FALLS.dr.min} to 1:${SVC_FALLS.dr.max}; this one ${why}`)}
  const lv=svcLevel(o);if(lv.mbot<SVC_HEAD.min-0.5)out.push(`refused by rule ${SVC_HEAD.rule} (${SVC_HEAD.cite}): headroom is at least ${fmt(SVC_HEAD.min)} to the underside of any duct or pipe; this run's underside is ${fmt(Math.round(lv.mbot))} above the floor. Raise it, or use "drop" to come down to a unit`);
  return out.join('; ')}
/* {"do":"service","system","pts",["size"|"dia"],["level"],["fall"],["label"]}: the pieces, made and checked, none added if any is refused */
function svcAiService(c){if(roofMode)throw new Error('services are drawn on a floor, not on the roof');const sys=svcAiSys(c.system),pts=aiPts(c.pts);if(pts.length<2)throw new Error('service needs pts: 2 or more [x,y]');
  const out=svcMake(pts,sys);if(!out.length)throw new Error('service needs 2 points at least 1 mm apart');const sz=svcAiSize(sys,c),F=svcAiFall(c.fall),lab=c.label!=null?String(c.label).slice(0,60):'',bd=svcAiBend(c.bend);
  out.forEach(o=>{if(sz){o.w=sz.w;o.h=sz.h}svcAiLevel(o,c.level);if(lab)o.label=lab;if(bd)o.bend=bd});
  /* drainage starts at 1:60, the shallowest fall SVC-D18 allows, as the tool draws it; each piece carries on from the one before */
  const n=F!=null?F:sys==='dr'?SVC_FALL_NEW:0;if(n>0)svcFallNew(out,n,true);
  const why=out.map(svcAiRefuse).find(Boolean);if(why)throw new Error(why);
  out.forEach(o=>S.objs.push(o));clashDirty=true;svcClashDirty=true;let txt='';/* "drop" (true, "start" or "end"): those ends drop to the unit under them at once */if(c.drop)out.forEach((o,i)=>svcDropWant(c.drop,i,out.length).forEach(e=>{const x=svcDropEnd(o,e);if(x&&x.state==='plan')o.dn=[...new Set(svcDn(o).concat(e))].sort()}));
  /* One zone: the new pieces' crossings offset at once, as the tool does */if(svcZoneOn()){const R=svcOffsetDo(new Set(out.map(o=>o.id)));if(R.moved.length)txt=`, ${R.moved.length} crossing${R.moved.length>1?'s':''} offset`}
  /* laid by the electrical layout (466-electrical.js): marked, so that it may lay them again; a run changed since is not touched */if(c.laid===true&&(svcFam(sys)==='ct'||sys==='dt'))out.forEach(o=>{o.laid=elecLaid(o)});if(c.laid===true)out.forEach(svcAutoSet);
  return`service ${SVC_SYS[sys].code} ${svcSize(sys,out[0].w,out[0].h)}, ${out.length} piece${out.length>1?'s':''}${n>0?' at 1:'+r1(n):''}${txt} (ids ${out.map(o=>o.id).join(', ')})`}
/* {"do":"riser","system","x","y",["size"|"dia"],["from"],["to"]} */
function svcAiRiser(c){if(roofMode)throw new Error('a riser is placed on a floor it passes, not on the roof');const sys=svcAiSys(c.system),x=aiNum(c.x,NaN),y=aiNum(c.y,NaN);if(!isFinite(x)||!isFinite(y))throw new Error('riser needs x and y (mm)');
  /* the electrical layout takes a riser that is there on to more floors (466-electrical.js) */if(c.extend!=null){const b=S.bld,q=S.objs.concat(b.cores||[]).find(o=>o.id===c.extend&&isRiser(o)),f=aiLevelByName(c.from),t=aiLevelByName(c.to);if(!q||!f||!t)throw new Error('no riser to take to more floors');const au=svcAuto(q);q.from=f.id;q.to=t.id;if(au)svcAutoSet(q);b.cores=(b.cores||[]).filter(o=>o.id!==q.id);S.objs=S.objs.filter(o=>o.id!==q.id);(coreOn(b,q,b.levels.indexOf(bldLevel(S)))?S.objs:b.cores).push(q);clashDirty=true;svcClashDirty=true;return`riser ${SVC_SYS[svcSys(q)].code} taken from ${c.from} to ${c.to} (id ${q.id})`}
  const o=svcRiserNew([x,y],sys),sz=svcAiSize(sys,c);if(sz){o.w=sz.w;o.d=sz.h}o.from=null;o.to=null;
  ['from','to'].forEach(k=>{if(c[k]==null)return;const l=aiLevelByName(c[k]);if(!l)throw new Error('no floor '+c[k]);o[k]=l.id});
  if(sys==='dr'&&o.w<SVC_D18_DIA-0.5)throw new Error(`refused by rule SVC-D18 (${SVC_FALLS.dr.cite}): a discharge stack is at least ${SVC_D18_DIA} mm, this one is ${r1(o.w)}`);
  if(S.bld){const[lo,hi]=coreRange(S.bld,o),li=S.bld.levels.indexOf(bldLevel(S));if(li<lo||li>hi)throw new Error('this floor is not between the riser\'s from and to floors: go_floor to a floor it passes first')}
  if(c.laid===true)svcAutoSet(o);S.objs.push(o);clashDirty=true;svcClashDirty=true;return`riser ${SVC_SYS[sys].code} ${svcSize(sys,o.w,o.d)} (id ${o.id})`}
/* {"do":"device","code","x","y"}: on the nearest run of its system within reach, or refused */
function svcAiDevice(c,ITEM){if(roofMode)throw new Error('devices are placed on a floor, not on the roof');const l=aiLib(c.code);if(!l)throw new Error('unknown code '+c.code);const K=SVC_DEV[l.shape];
  if(!K)throw new Error(l.code+' is not a service device: use place');const x=aiNum(c.x,NaN),y=aiNum(c.y,NaN);if(!isFinite(x)||!isFinite(y))throw new Error('device needs x and y (mm)');
  if(K.at==='floor'){const o=ITEM(l,x,y,c.rotation)[0];devSync();return`${l.code} (id ${o.id})`}
  let hit=null,bd=Infinity;S.objs.forEach(r=>{if(!svcRun(r)||!svcHas(r.sys)||!K.sys.includes(r.sys))return;const n=devNear(r,x,y);if(n&&n.d<=Math.max(20,+r.w||0)/2+SVC_DEV_REACH&&n.d<bd){bd=n.d;hit={r,n}}});
  if(!hit)throw new Error(`refused: a ${K.n.toLowerCase()} sits on a ${K.sys.map(s=>SVC_SYS[s].n.toLowerCase()).join(' or ')}, and there is none within ${SVC_DEV_REACH} mm of the run's edge at (${Math.round(x)},${Math.round(y)}). Draw the run first`);
  const o=ITEM(l,hit.n.x,hit.n.y,0)[0];o.x=Math.round(hit.n.x*10)/10;o.y=Math.round(hit.n.y*10)/10;o.on=hit.r.id;o.at=hit.n.at;delete o.p;devSync();return`${l.code} on ${SVC_SYS[hit.r.sys].code} run ${hit.r.id} (id ${o.id})`}
/* {"do":"drop","id",["end":0|1]}: each end of the run over a unit it serves on plan only is joined to it */
function svcAiDrop(c){const o=byId(c.id);if(!svcPiece(o))throw new Error('drop needs the id of a service run');const E=c.end!=null?[aiNum(c.end,-1)]:[0,1],done=[];
  E.forEach(e=>{if(e!==0&&e!==1)return;const x=svcDropEnd(o,e);if(x&&x.state==='plan'){o.dn=[...new Set(svcDn(o).concat(e))].sort();done.push(x.qn)}});
  if(!done.length)throw new Error('no end of run '+o.id+' is over plant or a fitting it serves without meeting it, so there is nothing to drop to');clashDirty=true;svcClashDirty=true;return'drop to '+done.join(', ')}
/* {"do":"check","what":"services"}: clashes, headroom, open ends, connected on plan only and drainage falls, every floor, as text lines */
/* want: one floor by its name, and then all of what is there */function svcCheckText(want){ensureBld(S);svcClashDirty=true;svcCC.oth=null;svcHC.oth=null;svcEC.key='';svcFC.key='';const L=[],cap=(a,n)=>(want?a:a.slice(0,n)).join('; ')+(!want&&a.length>n?`; and ${a.length-n} more`:''),only=F=>want?F.filter(f=>f.name===want):F,
    per=(F,txt)=>{const a=[];only(F).forEach(f=>(f.list||[]).forEach(c=>a.push(`${f.name}: ${txt(c)}`)));return a};
  try{L.push(svcClashText(want))}catch(e){console.error(e)}
  try{const a=per(svcHeadAll(),c=>`${c.txt} (id ${c.id}) underside ${fmt(Math.round(c.h))} above the floor`);L.push(`Headroom under services (rule ${SVC_HEAD.rule}, at least ${fmt(SVC_HEAD.min)}): ${a.length?a.length+' below: '+cap(a,20):'none below'}.`)}catch(e){console.error(e)}
  try{const F=only(svcEndsAll()),a=per(F,c=>`${c.txt} (id ${c.id})`),p=[];F.forEach(f=>(f.plan||[]).forEach(c=>p.push(`${f.name}: ${c.txt} (id ${c.id})${c.nodrop?'':'; use drop'}`)));
    L.push(`Open ends: ${a.length?a.length+': '+cap(a,20):'none'}.`);L.push(`Connected on plan only (over a unit, not meeting it): ${p.length?p.length+': '+cap(p,20):'none'}.`)}catch(e){console.error(e)}
  try{const a=per(svcFallAll(),c=>`${c.txt} (id ${c.id})`);L.push(`Drainage falls (rule ${SVC_FALLS.dr.rule}, 1:${SVC_FALLS.dr.min} to 1:${SVC_FALLS.dr.max}): ${a.length?a.length+' outside: '+cap(a,20):'none outside'}.`)}catch(e){console.error(e)}
  return L.join('\n')}
/* the service commands, for aiRun's switch: the log line, or null when d is not one of them */
function svcAiCmd(d,c,ITEM,info){switch(d){
  case 'service':return svcAiService(c);
  case 'riser':return svcAiRiser(c);
  case 'device':return svcAiDevice(c,ITEM);
  case 'services_zone':{const m=String(c.mode||'').toLowerCase();if(m!=='one'&&m!=='bands')throw new Error('mode must be one or bands');if(m==='one')S.svz=1;else delete S.svz;return'services levels: '+(m==='one'?'one zone':'separate bands')}
  case 'offset_crossings':{if(roofMode)throw new Error('offset_crossings works on a floor, not on the roof');const R=svcOffsetDo(null,svcAiBend(c.bend));
    info.push(`Offset crossings: ${R.moved.length} moved${R.moved.length?' ('+R.moved.map(m=>m.txt+', id '+m.id).slice(0,20).join('; ')+')':''}${R.left.length?`; ${R.left.length} left: `+R.left.slice(0,20).map(x=>x.key.replace('|',' and ')+': '+x.why).join('; '):''}.`);return'offset crossings: '+R.moved.length+' moved'}
  case 'bends':return svcAiBends(c);
  case 'drop':return svcAiDrop(c);
  /* whole systems from the plan alone (465-mech-design.js) */case 'design_services':return svcAiDesign(c,info);
  /* one crossing, the service that gives way dips (474-design-review.js) */case 'pass':return drvAiPass(c);
  /* the electrical layout (466-electrical.js) and fire protection (469-fire-a-layout.js) */default:return/^fire_/.test(d)?fireAiCmd(d,c,info):elecAiCmd(d,c,info)}}
