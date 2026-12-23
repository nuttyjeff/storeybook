/* ================= CSV ================= */
function parseCSV(text){
  const rows=[];let row=[],f='',q=false;
  text=String(text).replace(/^﻿/,'');
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    else if(c==='"')q=true;
    else if(c===','){row.push(f);f=''}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(f);f='';if(row.some(x=>x!==''))rows.push(row);row=[]}
    else f+=c}
  row.push(f);if(row.some(x=>x!==''))rows.push(row);
  return rows;
}
/* a cell that starts with = + - @ (or a tab or return) is a formula in a spreadsheet: text the user typed is written with a leading apostrophe so it stays text (security review, 21 Dec 2026); numbers stay numbers */
const csvCell=v=>{const isNum=typeof v==='number';v=v==null?'':String(v);if(!isNum&&/^[=+\-@\t\r]/.test(v)&&!/^[-+]?\d[\d,]*(\.\d+)?$/.test(v))v="'"+v;return /[",\n\r]/.test(v)||/^'[=+\-@]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
const toCSV=rows=>rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
const LIB_COLS=['code','name','category','shape','width_mm','depth_mm','height_mm','leg_mm','seats','clear_front_mm','clear_back_mm','nests','unit_rate','components','arm_rests','discipline','group','mount','mount_height_mm'];
/* mount: floor (or blank), wall or ceiling. mount_height_mm: for a floor or wall item, its bottom above the floor; for a ceiling item, its top below the ceiling.
   group: the heading the item sits under in the library tree. All three are optional: a CSV without them loads as before, with everything on the floor */
const mountIn=v=>{v=String(v||'').trim().toLowerCase();return/^wall/.test(v)?'wall':/^ceil/.test(v)?'ceiling':undefined};
/* chairs have arm rests unless the library or the item says no; pantry chairs never do */
const hasArms=o=>o.shape==='chair'&&(o.arms!=null?!!o.arms:!(o.cat==='Pantry'||/pantry/i.test(o.name||'')));
/* sets: components "CODE@x,y,rot;CODE@x,y,rot" relative to the set centre */
function parseComps(s){return String(s||'').split(';').map(t=>t.trim()).filter(Boolean).map(t=>{const m=t.split('@');const p=(m[1]||'0,0,0').split(',').map(v=>num(v,0));return{code:m[0].trim(),x:p[0]||0,y:p[1]||0,r:p[2]||0}})}
const compsStr=c=>(c||[]).map(x=>`${x.code}@${Math.round(x.x)},${Math.round(x.y)},${Math.round(x.r)}`).join(';');
function libFromCSV(text){
  const rows=parseCSV(text);if(!rows.length)throw new Error('The file is empty.');
  const h=rows[0].map(x=>x.trim().toLowerCase());
  const ix=k=>h.indexOf(k);
  if(ix('name')<0||ix('width_mm')<0||ix('depth_mm')<0)throw new Error('The CSV needs at least name, width_mm and depth_mm columns.');
  const g=(r,k)=>{const i=ix(k);return i<0?'':(r[i]||'').trim()};
  /* below zero is not a size, a count or a price: read as if the box were empty */const pos=(v,d)=>{const n=num(v,d);return n<0?d:n};
  const out=[];
  rows.slice(1).forEach((r,n)=>{
    const comps=parseComps(g(r,'components'));const isSet=g(r,'shape').toLowerCase()==='set'||comps.length>0;
    const w=num(g(r,'width_mm')),d=num(g(r,'depth_mm'));if(!g(r,'name'))return;if(!isSet&&!(w>0&&d>0))return;if(isSet&&!comps.length)return;
    out.push({code:g(r,'code')||('ITEM'+(n+1)),name:g(r,'name'),cat:g(r,'category')||(isSet?'Workstation set':'Custom'),shape:isSet?'set':(g(r,'shape')||'rect'),w:w||1000,d:d||1000,h:pos(g(r,'height_mm'),750),a:num(g(r,'leg_mm'),0),seats:pos(g(r,'seats'),0),cf:pos(g(r,'clear_front_mm'),0),cb:pos(g(r,'clear_back_mm'),0),nests:/^(y|yes|true|1)$/i.test(g(r,'nests')),rate:g(r,'unit_rate')===''?null:pos(g(r,'unit_rate'),null),pts:null,comps:isSet?comps:null,arms:g(r,'arm_rests')===''?null:/^(y|yes|true|1)$/i.test(g(r,'arm_rests')),disc:g(r,'discipline')||undefined,grp:g(r,'group')||undefined,mount:isSet?undefined:mountIn(g(r,'mount')),mh:g(r,'mount_height_mm')===''?undefined:Math.max(0,num(g(r,'mount_height_mm'),0))});
  });
  if(!out.length)throw new Error('No usable rows found. Check width_mm and depth_mm are numbers.');
  resolveSets(out);
  return out;
}
/* work out each set's footprint and seat count from its components */
function resolveSets(lib){
  lib.forEach(l=>{if(l.shape!=='set')return;const pts=[];let seats=0,ok=true;
    l.comps.forEach(c=>{const li=lib.find(z=>z.code===c.code&&z.shape!=='set');if(!li){ok=false;return}seats+=(+li.seats||0);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([sx,sy])=>{const q=rotPt(sx*li.w/2,sy*li.d/2,0,0,c.r);pts.push([q[0]+c.x,q[1]+c.y])})});
    l.missing=!ok;if(pts.length){const b=bboxPts(pts),cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2;if(Math.abs(cx)>1||Math.abs(cy)>1)l.comps.forEach(c=>{c.x-=cx;c.y-=cy});l.w=Math.round(b.x1-b.x0);l.d=Math.round(b.y1-b.y0);l.seats=seats}});
}
function libToCSV(lib){return toCSV([LIB_COLS].concat(lib.map(l=>[l.code,l.name,l.cat,l.shape,l.w,l.d,l.shape==='set'?'':l.h,l.a||'',l.seats,l.cf,l.cb,l.nests?'yes':'no',l.rate==null?'':l.rate,l.shape==='set'?compsStr(l.comps):'',l.shape==='chair'?(hasArms(l)?'yes':'no'):'',l.disc||'',l.grp||'',l.mount||'',l.mh==null?'':l.mh])))}

