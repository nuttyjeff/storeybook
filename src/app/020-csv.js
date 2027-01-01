/* ================= CSV ================= */
function parseCSV(text){
  const rows=[];let row=[],f='',q=false;
  text=String(text).replace(/^﻿/,'');
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
    /* a quote opens a quoted text only at the start of a cell: in Shelf 6" deep it is the inch mark */else if(c==='"'&&!f.trim()){f='';q=true}
    else if(c===','){row.push(f);f=''}
    else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(f);f='';if(row.some(x=>x!==''))rows.push(row);row=[]}
    else f+=c}
  row.push(f);if(row.some(x=>x!==''))rows.push(row);
  return rows;
}
/* a cell that starts with = + - @ (or a tab or return) is a formula in a spreadsheet: text the user typed is written with a leading apostrophe so it stays text (security review, 21 Dec 2026); numbers stay numbers */
const cellTxt=v=>{const isNum=typeof v==='number';v=v==null?'':String(v);return!isNum&&/^[=+\-@\t\r]/.test(v)&&!/^[-+]?\d[\d,]*(\.\d+)?$/.test(v)?"'"+v:v};
const csvCell=v=>{v=cellTxt(v);return /[",\n\r]/.test(v)||/^'[=+\-@]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
/* the same rows for the clipboard, with tabs between them: the same quote mark in front of what Excel would run as a sum, and a tab or a new line inside a text would break the table */
const toTabs=rows=>rows.map(r=>r.map(v=>cellTxt(v).replace(/[\t\r\n]+/g,' ')).join('\t')).join('\n');
function copyRows(rows,blocked){const no=()=>toast(blocked);try{navigator.clipboard.writeText(toTabs(rows)).then(()=>toast('Copied. Paste into Excel.'),no)}catch(e){no()}}
const toCSV=rows=>rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
const LIB_COLS=['code','name','category','shape','width_mm','depth_mm','height_mm','leg_mm','seats','clear_front_mm','clear_back_mm','nests','unit_rate','components','arm_rests','discipline','group','mount','mount_height_mm','outline_mm'];
/* mount: floor (or blank), wall or ceiling. mount_height_mm: for a floor or wall item, its bottom above the floor; for a ceiling item, its top below the ceiling.
   group: the heading the item sits under in the library tree. All three are optional: a CSV without them loads as before, with everything on the floor */
const mountIn=v=>{v=String(v||'').trim().toLowerCase();return/^wall/.test(v)?'wall':/^ceil/.test(v)?'ceiling':undefined};
/* chairs have arm rests unless the library or the item says no; pantry chairs never do */
const hasArms=o=>o.shape==='chair'&&(o.arms!=null?!!o.arms:!(o.cat==='Pantry'||/pantry/i.test(o.name||'')));
/* sets: components "CODE@x,y,rot;CODE@x,y,rot" relative to the set centre */
function parseComps(s){return String(s||'').split(';').map(t=>t.trim()).filter(Boolean).map(t=>{const m=t.split('@');const p=(m[1]||'0,0,0').split(',').map(v=>num(v,0));return{code:m[0].trim(),x:p[0]||0,y:p[1]||0,r:p[2]||0}})}
const compsStr=c=>(c||[]).map(x=>`${x.code}@${Math.round(x.x)},${Math.round(x.y)},${Math.round(x.r)}`).join(';');
/* an item with a shape of its own: its corners from its centre in mm, "x,y;x,y;x,y" */
const outlineIn=s=>{const p=String(s||'').split(';').map(t=>t.split(',').map(v=>parseFloat(v))).filter(q=>q.length===2&&q.every(isFinite));return p.length>2?p:null},outlineStr=p=>(p||[]).map(q=>r1(q[0])+','+r1(q[1])).join(';');
/* a number as people and Excel write it: 1,800 and 1 800 are eighteen hundred, S$ 1,250.50 is a price */
const csvNum=(v,d)=>{v=String(v==null?'':v).trim().replace(/^S?\$\s*/i,'');if(/^[-+]?\d{1,3}([,'\s]\d{3})+(?!\d)/.test(v))v=v.replace(/(\d)[,'\s](?=\d{3}(?!\d))/g,'$1');else if(/^[-+]?\d+,\d{1,2}$/.test(v))v=v.replace(',','.');return num(v,d)};
/* said: what was left out is counted in it, for a file a person brings in */
function libFromCSV(text,said){
  const rows=parseCSV(text);if(!rows.length)throw new Error('The file is empty.');
  const h=rows[0].map(x=>x.trim().toLowerCase());
  const ix=k=>h.indexOf(k);
  if(ix('name')<0||ix('width_mm')<0||ix('depth_mm')<0)throw new Error('The CSV needs at least name, width_mm and depth_mm columns.');
  const g=(r,k)=>{const i=ix(k);return i<0?'':(r[i]||'').trim()./* the quote mark our own export puts in front of a text that starts like a sum */replace(/^'(?=[=+\-@])/,'')};
  /* below zero is not a size, a count or a price: read as if the box were empty */const pos=(v,d)=>{const n=csvNum(v,d);return n<0?d:n};
  const out=[];
  rows.slice(1).forEach((r,n)=>{
    const comps=parseComps(g(r,'components'));const isSet=g(r,'shape').toLowerCase()==='set'||comps.length>0;
    const w=csvNum(g(r,'width_mm')),d=csvNum(g(r,'depth_mm')),poly=/^poly$/i.test(g(r,'shape')),pts=poly?outlineIn(g(r,'outline_mm')):null;if(!g(r,'name')||!isSet&&!(w>0&&d>0)||isSet&&!comps.length){if(said)said.out++;return}
    /* 1.6 by 0.8 is metres and 5' 3" is feet: not a size in mm */if(said&&!isSet&&w<10&&d<10){said.tiny++;return}if(said&&!isSet&&(w<10||d<10))said.thin++;
    out.push({code:libWord(g(r,'code'))||('ITEM'+(n+1)),name:g(r,'name'),cat:libWord(g(r,'category'))||(isSet?'Workstation set':'Custom'),shape:isSet?'set':poly?(pts?'poly':'rect')/* no outline kept (a library saved before 26 Dec 2026): a box of its size */:(g(r,'shape')||'rect'),w:w||1000,d:d||1000,h:pos(g(r,'height_mm'),750),a:csvNum(g(r,'leg_mm'),0),seats:pos(g(r,'seats'),0),cf:pos(g(r,'clear_front_mm'),0),cb:pos(g(r,'clear_back_mm'),0),nests:/^(y|yes|true|1)$/i.test(g(r,'nests')),rate:g(r,'unit_rate')===''?null:pos(g(r,'unit_rate'),null),pts,comps:isSet?comps:null,arms:g(r,'arm_rests')===''?null:/^(y|yes|true|1)$/i.test(g(r,'arm_rests')),disc:g(r,'discipline')||undefined,grp:g(r,'group')||undefined,mount:isSet?undefined:mountIn(g(r,'mount')),mh:g(r,'mount_height_mm')===''?undefined:Math.max(0,csvNum(g(r,'mount_height_mm'),0))});
  });
  if(!out.length)throw new Error(said&&said.tiny?'No usable rows found. width_mm and depth_mm must be in millimetres: a desk is 1600 by 800, not 1.6 by 0.8.':'No usable rows found. Check width_mm and depth_mm are numbers.');
  resolveSets(out);
  return out;
}
/* work out each set's footprint and seat count from its components */
function resolveSets(lib){
  lib.forEach(l=>{if(l.shape!=='set')return;const pts=[];let seats=0,ok=true;
    l.comps.forEach(c=>{const li=lib.find(z=>z.code===c.code&&z.shape!=='set');if(!li){ok=false;return}seats+=(+li.seats||0);[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([sx,sy])=>{const q=rotPt(sx*li.w/2,sy*li.d/2,0,0,c.r);pts.push([q[0]+c.x,q[1]+c.y])})});
    l.missing=!ok;if(pts.length){const b=bboxPts(pts),cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2;if(Math.abs(cx)>1||Math.abs(cy)>1)l.comps.forEach(c=>{c.x-=cx;c.y-=cy});l.w=Math.round(b.x1-b.x0);l.d=Math.round(b.y1-b.y0);l.seats=seats}});
}
function libToCSV(lib){return toCSV([LIB_COLS].concat(lib.map(l=>[l.code,l.name,l.cat,l.shape,l.w,l.d,l.shape==='set'?'':l.h,l.a||'',l.seats,l.cf,l.cb,l.nests?'yes':'no',l.rate==null?'':l.rate,l.shape==='set'?compsStr(l.comps):'',l.shape==='chair'?(hasArms(l)?'yes':'no'):'',l.disc||'',l.grp||'',l.mount||'',l.mh==null?'':l.mh,l.shape==='poly'?outlineStr(l.pts):''])))}

