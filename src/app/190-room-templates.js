/* ================= room templates =================
   A room template is a room that knows its contents. Sized templates (TPL) are generated from inputs and can be regenerated
   when the inputs change; saved templates (UTPL) are a room and its items stored as drawn. The room carries `tpl:{code,p}`
   and every item made for it carries `tp:<room id>`, so an update can replace exactly what the template put there. */
const TPL={DH:{code:'DH',name:'Data hall',disc:'IT',sub:'sized from racks and kW',what:'data hall',fields:[
  {k:'n',l:'Number of racks',d:20,min:1,max:2000,int:1},{k:'row',l:'Most racks in a row',d:10,min:1,max:60,int:1},
  {k:'rw',l:'Rack width (mm)',d:600,min:300,max:1200},{k:'rd',l:'Rack depth (mm)',d:1000,min:600,max:1500},
  {k:'ru',l:'Rack height (U)',d:42,min:6,max:60,int:1},{k:'kw',l:'Load per rack (kW)',d:5,min:0,max:100,step:.5},
  {k:'aisle',l:'Clear width around each row (mm)',d:1200,min:1200,max:5000,note:'policy minimum 1,200'},
  {k:'cr',l:'Cooling needed per kW of IT load (kW)',d:1,min:.5,max:3,step:.05,note:'1 kW of servers needs 1 kW of cooling unless you change it'},
  {k:'mode',l:'Where the cooling units stand',d:'wall',opts:[['wall','Along the end walls'],['row','In the rows, between racks']]},
  {k:'ckw',l:'Capacity of one cooling unit (kW)',d:50,min:5,max:200,note:'bigger units are fewer'},{k:'cred',l:'Spare cooling units',d:1,min:0,max:10,int:1}],
  build:dhBuild}};
let UTPL=[];try{const u=JSON.parse(store.get('osk-rtpl')||'[]');if(Array.isArray(u))UTPL=u.filter(t=>t&&t.code&&Array.isArray(t.pts)&&Array.isArray(t.items))}catch(e){UTPL=[]}
/* the room templates as they are now; false when the browser had no room for them */const tplKeep=()=>store.set('osk-rtpl',JSON.stringify(UTPL)),TPL_FULL='It is here only until this page closes: browser storage is full, so it is not stored. Search for "Room templates: save mine to a file" to keep it';
const tplAll=()=>Object.values(TPL).concat(UTPL),tplGet=c=>TPL[c]||UTPL.find(t=>t.code===c);
/* saved room templates live in this browser only, so they can be written to a file and read back on another machine */
const tplOk=t=>t&&typeof t==='object'&&typeof t.code==='string'&&typeof t.name==='string'&&Array.isArray(t.pts)&&t.pts.length>=3&&t.pts.every(isPair)&&Array.isArray(t.items)&&t.items.length<=DH_MAX;
function tplExport(){if(!UTPL.length)return toast('No saved room templates yet. Select a room and use Save this room and its contents as a template');download('StoreyBook room templates.json',JSON.stringify({app:'storeybook-room-templates',v:1,saved:new Date().toISOString(),templates:UTPL},null,1),'application/json');toast(`${UTPL.length} room template${UTPL.length===1?'':'s'} saved to a file`)}
function tplImportText(text,fname){let o;try{o=JSON.parse(text)}catch(e){return toast(`Could not read ${fname||'the file'}: it is not valid JSON`)}
  if(!o||o.app!=='storeybook-room-templates'||!Array.isArray(o.templates))return toast(`${fname||'The file'} is not a room templates file. Export one from the command search: Room templates: save mine to a file`);
  let add=0,rep=0,bad=0;o.templates.forEach(t=>{if(!tplOk(t)){bad++;return}const n=clone(t),seen=new Set(),bb=bboxPts(n.pts);n.items=n.items.map(i=>normObj(Object.assign({},i,{t:'item'}),seen)).filter(i=>i&&i!=='unknown').map(i=>{delete i.id;delete i.tp;return i});n.name=String(n.name).slice(0,60);n.user=true;n.disc=DISC.includes(n.disc)?n.disc:'Architecture';n.w=Math.round(bb.x1-bb.x0);n.h=Math.round(bb.y1-bb.y0);const i=UTPL.findIndex(x=>x.code===n.code);if(i>=0){UTPL[i]=n;rep++}else{UTPL.push(n);add++}});
  let kept=true;if(add||rep){kept=tplKeep();renderLib()}toast(add||rep?`Room templates: ${add} added${rep?', '+rep+' replaced':''}${bad?', '+bad+' damaged and skipped':''}${kept?'':'. '+TPL_FULL}`:'No usable room templates in that file')}
function tplImport(){const f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=()=>{const x=f.files[0];if(x)x.text().then(t=>tplImportText(t,x.name)).catch(()=>toast('Could not read that file'))};f.click()}
/* Data hall sizing. Racks stand side by side in rows; the clear width applies in front of, behind and at both ends of every row.
   Rows face each other in pairs (cold aisle, then hot aisle). Cooling load is taken as the IT load; units stand along the end
   walls, facing down the aisles. Room clear size:
     width = [cooling strip or clear width] + racks per row x rack width + [cooling strip or clear width]
     depth = rows x rack depth + (rows + 1) x clear width   (more if the cooling units need the wall length) */
/* footprint of a wall-standing cooling unit by capacity (placeholder sizes until the mechanical team gives theirs) */
const DH_CU=[[35,900],[60,1700],[110,2550],[1e9,3100]],DH_MAX=3000;
function dhBuild(q){const p={};TPL.DH.fields.forEach(f=>{if(f.opts){const v=q&&q[f.k];p[f.k]=f.opts.some(o=>o[0]===v)?v:f.d;return}let v=Math.min(f.max,Math.max(f.min,num(q&&q[f.k],f.d)));p[f.k]=f.int?Math.round(v):v});
  const R=Math.ceil(p.n/p.row),per=Math.ceil(p.n/R),kw=p.n*p.kw,need=kw*p.cr,cool=need>0?Math.ceil(need/p.ckw-1e-9)+p.cred:0,rowsH=R*p.rd+(R-1)*p.aisle,items=[],notes=[];
  if(p.n+cool>DH_MAX)return{p,name:'Data hall',iw:0,ih:0,items:[],tooBig:true,sum:[['IT load',`${kw.toFixed(0)} kW`],['Cooling needed',`${need.toFixed(0)} kW`],['Cooling units',`${cool.toLocaleString()} × ${p.ckw} kW`]],notes:[`That is ${(p.n+cool).toLocaleString()} racks and cooling units in one room; the limit is ${DH_MAX.toLocaleString()}. Use bigger cooling units, or split the load across several halls.`]};
  const lr=LIB.find(l=>l.shape==='rack'&&l.w===p.rw&&l.d===p.rd&&/server/i.test(l.name)),half=Math.min(600,p.aisle/2);
  const rack={code:lr?lr.code:`RK${Math.round(p.rw/100)}${Math.round(p.rd/100)}`,name:`Server rack ${p.ru}U ${p.rw} x ${p.rd}`,cat:'IT',shape:'rack',w:p.rw,d:p.rd,h:Math.round(p.ru*44.45+133),a:0,seats:0,cf:half,cb:half,nests:false,rate:lr?lr.rate:null};
  let iw,ih,cuTxt='';
  if(p.mode==='row'){/* in-row coolers stand in the rows between racks, so the rows get longer and the walls stay clear */
    const ir=LIB.find(l=>l.code==='IRC3012')||{code:'IRC3012',name:'In-row cooler 300 x 1200',cat:'IT',shape:'rack',w:300,d:1200,h:2000,a:0,seats:0,cf:300,cb:300,nests:false,rate:null};
    const cu=Object.assign({},ir,{name:`In-row cooler ${p.ckw} kW ${ir.w} x ${ir.d}`,cf:half,cb:half}),dep=Math.max(p.rd,cu.d),rowsH2=R*dep+(R-1)*p.aisle;ih=rowsH2+2*p.aisle;
    const perRow=Array.from({length:R},(_,j)=>Math.floor(cool/R)+(j<cool%R?1:0));let left_=p.n,maxLen=0;const rows=[];
    for(let j=0;j<R;j++){const c=Math.min(per,left_);left_-=c;const k=perRow[j],seq=[];/* spread the coolers evenly among the racks */
      for(let i=0;i<c;i++)seq.push(0);for(let u=0;u<k;u++)seq.splice(Math.min(seq.length,Math.round((u+.5)*(c+k)/Math.max(1,k))),0,1);
      rows.push(seq);maxLen=Math.max(maxLen,seq.reduce((a,v)=>a+(v?cu.w:p.rw),0))}
    iw=maxLen+2*p.aisle;rows.forEach((seq,j)=>{let x=p.aisle;const cy=p.aisle+j*(dep+p.aisle)+dep/2;seq.forEach(v=>{const l=v?cu:rack;items.push({l,x:x+l.w/2,y:cy,r:j%2?180:0});x+=l.w})});
    cuTxt=`${cool} in-row × ${p.ckw} kW (${cool-p.cred} duty + ${p.cred} spare)`;notes.push('In-row coolers stand between the racks, so rows are longer and no wall space is used.')}
  else{const cw=DH_CU.find(a=>p.ckw<=a[0])[1],lib=cw===1700&&LIB.find(l=>l.code==='PAC1790'),cu=lib||{code:'PAC'+Math.round(cw/100)+'90',name:`Precision air-con unit ${cw} x 900`,cat:'IT',shape:'rect',w:cw,d:900,h:1950,a:0,seats:0,cf:1000,cb:0,nests:false,rate:null};
    const cl=Math.max(p.aisle,+cu.cf||0),pitch=cu.w+300,fit=h=>Math.max(0,Math.floor((h-300)/pitch));ih=rowsH+2*p.aisle;const ih0=ih;
    let left=Math.min(Math.ceil(cool/2),fit(ih)),right=Math.min(cool-left,fit(ih));if(left+right<cool){left=Math.ceil(cool/2);right=cool-left;ih=left*pitch+300}
    const lx=left?cu.d+cl:p.aisle,rx=right?cu.d+cl:p.aisle,rowLen=per*p.rw,y0=(ih-rowsH)/2;iw=lx+rowLen+rx;
    let left_=p.n;for(let j=0;j<R;j++){const c=Math.min(per,left_);left_-=c;for(let i=0;i<c;i++)items.push({l:rack,x:lx+i*p.rw+p.rw/2,y:y0+j*(p.rd+p.aisle)+p.rd/2,r:j%2?180:0})}
    for(let k=0;k<left;k++)items.push({l:cu,x:cu.d/2,y:ih*(k+1)/(left+1),r:270});for(let k=0;k<right;k++)items.push({l:cu,x:iw-cu.d/2,y:ih*(k+1)/(right+1),r:90});
    cuTxt=cool?`${cool} × ${p.ckw} kW, each ${(cw/1000).toFixed(2).replace(/0$/,'')} × 0.9 m (${cool-p.cred} duty + ${p.cred} spare)`:'none (no load given)';
    notes.push('Cooling units stand along the two end walls and blow down the aisles.');if(ih>ih0)notes.push(`The room is ${((ih-ih0)/1000).toFixed(1)} m deeper than the racks need, to fit the cooling units along the walls. Larger units or in-row cooling would shrink it.`);
    if(p.kw>8)notes.push('Above roughly 8 kW per rack, cooling from the end walls struggles to reach the middle of a row; in-row cooling is the usual choice.')}
  const area=iw*ih/1e6;notes.push('UPS, batteries and switchgear are not in this room; size them as their own rooms.');
  return{p,name:'Data hall',iw,ih,items,door:{x:Math.min(iw-1200,Math.max(1200,p.aisle+900))},
    sum:[['Layout',`${R} ${R===1?'row':'rows'} of up to ${per} racks`],['Clear room size',`${(iw/1000).toFixed(1)} × ${(ih/1000).toFixed(1)} m`],['Floor area',`${area.toFixed(1)} m² (${(area/p.n).toFixed(1)} m² per rack)`],['IT load',`${kw.toFixed(0)} kW`],['Cooling needed',`${need.toFixed(0)} kW (${p.cr} kW per kW of IT load)`],['Cooling units',cuTxt||'none (no load given)']],notes}}
/* build the objects for a template with its room's outer top-left corner at (x0,y0) */
/* copies made by paste or array: a copied room takes its copied contents with it; contents copied without their room stop belonging to it */
/* and a room that follows a closed wall (link) follows the copy of that wall, or none when it was not copied: pasted with its wall, it was drawn over the first one (26 Dec 2026). sgL: the same for the parts of a split */
function tpFix(pairs){const m=new Map(),w=new Map();pairs.forEach(([o,n])=>{if(o.t==='room')m.set(o.id,n.id);if(o.t==='wall')w.set(o.id,n.id)});pairs.forEach(([o,n])=>{['link','sgL'].forEach(k=>{if(n[k]){if(w.has(n[k]))n[k]=w.get(n[k]);else delete n[k]}});if(n.tp){if(m.has(n.tp))n.tp=m.get(n.tp);else delete n.tp}if(n.shelter){if(m.has(n.shelter))n.shelter=m.get(n.shelter);else delete n.shelter}})}
function tplMake(t,q,x0,y0,roomId){const id=roomId||uid(),wt=P.wall;
  if(t.user){const room={id,t:'room',name:t.name,pts:t.pts.map(a=>[Math.round(a[0]+x0),Math.round(a[1]+y0)]),gid:null,tpl:{code:t.code}};
    const gm=new Map();const objs=t.items.map(o=>{const c=clone(o);c.id=uid();c.x=Math.round(c.x+x0);c.y=Math.round(c.y+y0);if(c.gid){if(!gm.has(c.gid))gm.set(c.gid,uid());c.gid=gm.get(c.gid)}c.tp=id;return c});return{room,objs,B:null}}
  const B=t.build(q),X=x0+wt/2,Y=y0+wt/2,objs=[];
  const room={id,t:'room',name:B.name,pts:rectP(Math.round(x0),Math.round(y0),Math.round(x0+B.iw+wt),Math.round(y0+B.ih+wt)),gid:null,tpl:{code:t.code,p:B.p}};
  B.items.forEach(it=>placeObjs(it.l,Math.round(X+it.x),Math.round(Y+it.y),it.r).forEach(o=>{o.tp=id;objs.push(o)}));
  const dr=LIB.find(l=>l.code==='DR1800')||LIB.find(l=>l.shape==='door');if(dr&&B.door)placeObjs(dr,Math.round(X+B.door.x),Math.round(y0+B.ih+wt),0).forEach(o=>{o.tp=id;objs.push(o)});
  return{room,objs,B}}
function tplPlace(code,q){const t=tplGet(code);if(!t)return null;if(roofMode){toast('Leave Roof mode to place a room');return null}
  const ub=S.objs.length?unionBox(S.objs.filter(visible)):null,x0=ub?Math.ceil((ub.x1+3000)/100)*100:0,y0=ub?Math.floor(ub.y0/100)*100:0;
  if(t.build&&t.build(q).tooBig){toast(t.fit?t.build(q).notes[0]:'Too many racks and cooling units for one room');return null}
  if(t.place){/* a template that fits out the room it draws (the conference room) */const room=t.place(q,x0,y0);if(!room)return null;fitBox(unionBox(S.objs.filter(visible)));render();renderInspector();frameNext();toast(`${t.name} placed to the right of the plan. It is selected: drag it where you want it.`);return room}
  const m=tplMake(t,q,x0,y0);addObjs([wtNew(m.room)].concat(m.objs),true);fitBox(unionBox(S.objs.filter(visible)));render();
  frameNext();toast(`${t.name} placed to the right of the plan. It is selected: drag it where you want it.`);return m.room}
function tplUpdate(room,q,code){const t=room&&(TPL[code]||(room.tpl&&TPL[room.tpl.code]));if(!t)return false;if(t.fit)return t.fit(room,q);const b=bboxPts(room.pts);
  if(!(room.pts.length===4&&room.pts.every(a=>(Math.abs(a[0]-b.x0)<1||Math.abs(a[0]-b.x1)<1)&&(Math.abs(a[1]-b.y0)<1||Math.abs(a[1]-b.y1)<1)))){toast('This room has been reshaped or turned, so it cannot be regenerated. Place a new one.');return false}
  if(t.build(q).tooBig){toast('Too many racks and cooling units for one room');return false}
  checkpoint();const m=tplMake(t,q,b.x0,b.y0,room.id);S.objs=S.objs.filter(o=>o.tp!==room.id);wtRect(room,m.room.pts);room.pts=m.room.pts;room.tpl=m.room.tpl;m.objs.forEach(o=>S.objs.push(o));
  clashDirty=true;sel=new Set([room.id]);markDirty();render();renderInspector();toast(`${t.name} updated: ${(m.B.iw/1000).toFixed(1)} × ${(m.B.ih/1000).toFixed(1)} m`);return true}
/* save a drawn room and what stands in it as a template in this browser */
function tplSave(room,name,disc){name=String(name||room.name||'Room').trim().slice(0,60)||'Room';disc=DISC.includes(disc)?disc:'Architecture';const b=bboxPts(room.pts),w=P.wall;
  const inside=o=>o.t==='item'&&(o.tp===room.id||pointInPoly(o.x,o.y,room.pts)||(isOpening(o)&&o.x>b.x0-w&&o.x<b.x1+w&&o.y>b.y0-w&&o.y<b.y1+w));
  const items=S.objs.filter(inside).map(o=>{const c=clone(o);delete c.id;delete c.tp;c.x=Math.round(c.x-b.x0);c.y=Math.round(c.y-b.y0);return c});
  const t={code:'RT'+Date.now().toString(36).toUpperCase(),name,disc,user:true,w:Math.round(b.x1-b.x0),h:Math.round(b.y1-b.y0),pts:room.pts.map(a=>[Math.round(a[0]-b.x0),Math.round(a[1]-b.y0)]),items};
  UTPL.push(t);const kept=tplKeep();renderLib();toast(kept?`Saved "${name}" under ${disc} › Room templates (${items.length} items)`:`"${name}" is under ${disc} › Room templates. ${TPL_FULL}`);return t}
function tplRoomHTML(o){const t=o.tpl&&TPL[o.tpl.code];
  return`<div class="sec">Room template</div>${t?`<p class="muted" style="margin:2px 0 6px">Made from the ${esc(t.name)} template${o.tpl.p&&o.tpl.p.n?` · ${o.tpl.p.n} racks`:''}.</p><div class="row"><button class="btn sm primary" type="button" data-act="tpledit">Change ${esc(t.what||'template')} inputs…</button></div>`:o.tpl?'':'<div class="row"><button class="btn sm" type="button" data-act="conffit">Fit out as conference room…</button></div>'}
  <div class="fld" style="margin-top:6px"><label class="full">Save this room and its contents as a template<input id="rt-name" value="${esc(o.name)}" maxlength="60" aria-label="Template name"></label><label>Discipline<select id="rt-disc">${DISC.filter(d=>d!=='Custom').map(d=>`<option${d===(t?t.disc:'Architecture')?' selected':''}>${esc(d)}</option>`).join('')}</select></label><span style="align-self:end"><button class="btn sm" type="button" data-act="tplsave">Save template</button></span></div>`}
/* the set-up dialog: inputs on the left, the worked-out room on the right, live */
const TPLD={code:null,room:null};
function tplOpen(code,room){const t=tplGet(code);if(!t)return;closePops();$('#tpl-modal').dataset.keep='1';TPLD.code=code;TPLD.room=room||null;const el=$('#tpl-body');$('#tpl-title').textContent=t.name;$('#tpl-sub').textContent=t.user?'saved room template':t.sub||'';
  if(t.user){el.innerHTML=`<p class="muted">${fmt(t.w)} × ${fmt(t.h)} mm · ${t.items.length} ${t.items.length===1?'item':'items'} · ${esc(t.disc)}. Saved in this browser.</p><div class="row" style="margin-top:10px"><button class="btn primary" type="button" data-tp="go">Place room</button><button class="btn ghost" type="button" data-tp="del">Delete template</button></div>`}
  else{const p0=room&&room.tpl&&room.tpl.p||{};
    el.innerHTML=`<div class="tpl-grid"><div><div class="fld">${t.fields.filter(f=>!(room&&f.newOnly)).map(f=>{const v=p0[f.k]!=null?p0[f.k]:f.d;return`<label>${esc(f.l)}${f.opts?`<select data-tf="${f.k}">${f.opts.map(o=>`<option value="${o[0]}"${o[0]===v?' selected':''}>${esc(o[1])}</option>`).join('')}</select>`:(f.auto?`<input type="text" inputmode="numeric" data-tf="${f.k}" data-auto value="${+v>0?v:'Auto'}" placeholder="Auto" autocomplete="off">`:`<input type="number" data-tf="${f.k}" value="${v}" min="${f.min}" max="${f.max}" step="${f.step||(f.int?1:50)}">`)}${f.note?`<small class="muted" style="display:block;font-size:11px">${esc(f.note)}</small>`:''}</label>`}).join('')}</div></div><div><div id="tpl-sum"></div></div></div>
    <div class="row" style="margin-top:12px"><button class="btn primary" type="button" data-tp="go">${room?(t.fit?'Fit out room':'Update room'):'Place room'}</button><span class="muted" id="tpl-msg"></span></div>`;tplSum()}
  $('#tpl-modal').hidden=false;const f=el.querySelector('input,button');if(f)f.focus()}
const tplVals=()=>{const q={};document.querySelectorAll('#tpl-body [data-tf]').forEach(i=>{q[i.dataset.tf]=i.value});return q};
function tplSum(){const t=tplGet(TPLD.code),el=$('#tpl-sum');if(!t||!t.build||!el)return;const B=t.build(tplVals(),TPLD.room),q=tplVals(),go=document.querySelector('#tpl-body [data-tp=go]');if(go)go.disabled=!!B.tooBig;
  if(B.tooBig){el.innerHTML=`<dl class="kv">${B.sum.map(r=>`<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl><p style="color:var(--danger);margin-top:8px">${esc(B.notes[0])}</p>`;return}
  const sc=Math.min(300/B.iw,190/B.ih),W=B.iw*sc,H=B.ih*sc,fixed=t.fields.filter(f=>!f.opts&&!(TPLD.room&&f.newOnly)&&!(f.auto&&!isFinite(parseFloat(q[f.k])))&&String(B.p[f.k])!==String(num(q[f.k],NaN))).map(f=>f.l);
  el.innerHTML=`<svg class="tpl-prev" viewBox="-6 -6 ${W+12} ${H+12}" width="${W+12}" height="${H+12}" aria-hidden="true"><rect x="0" y="0" width="${W}" height="${H}" class="rm"/>${B.items.map(it=>{const w=it.l.w*sc,d=it.l.d*sc,v=it.r===90||it.r===270;return`<rect class="${/cooler|air-con/i.test(it.l.name)?'cu':'rk'}" x="${it.x*sc-(v?d:w)/2}" y="${it.y*sc-(v?w:d)/2}" width="${v?d:w}" height="${v?w:d}"/>`}).join('')}</svg>
  <dl class="kv" style="margin-top:8px">${B.sum.map(r=>`<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl>${fixed.length?`<p class="muted" style="color:var(--danger)">Out of range, so the limit is used: ${esc(fixed.join(', '))}.</p>`:''}<p class="muted" style="margin-top:6px">${B.notes.map(esc).join(' ')}</p>`}
(()=>{const m=$('#tpl-modal');if(!m)return;/* a box that says Auto is replaced by the first key typed */m.addEventListener('focusin',e=>{const i=e.target;if(i.dataset&&i.dataset.auto!=null&&!/\d/.test(i.value))i.select()});m.addEventListener('input',e=>{if(e.target.dataset.tf)tplSum()});m.addEventListener('change',e=>{const k=e.target.dataset.tf;if(!k)return;/* a field that fills in others (the conference room's Size) */const t=tplGet(TPLD.code),v=t&&t.pick&&t.pick(k,e.target.value);if(v)for(const f in v){const i=m.querySelector(`[data-tf="${f}"]`);if(i)i.value=v[f]}tplSum()});
  m.addEventListener('click',e=>{const b=e.target.closest('[data-tp]');if(!b)return;const a=b.dataset.tp;
    if(a==='close')m.hidden=true;
    else if(a==='del'){const tt=tplGet(TPLD.code);if(!confirm(`Delete the room template "${tt?tt.name:''}"?\n\nThis cannot be undone. Rooms already placed from it stay on the plan.`))return;UTPL=UTPL.filter(t=>t.code!==TPLD.code);const kept=tplKeep();m.hidden=true;renderLib();toast(kept?'Template deleted':'Template deleted here, but this browser did not store the change, so it will be back at the next start')}
    else if(a==='go'||a==='yes'){const room=TPLD.room&&S.objs.includes(TPLD.room)?TPLD.room:null,tt=tplGet(TPLD.code),q=a==='yes'?TPLD.q||{}:tplVals(),wn=a==='go'&&room&&tt&&tt.warn?tt.warn(room):'';
      /* a template that replaces work already in the room asks first, in this dialog: go ahead or cancel */
      if(wn){TPLD.q=q;$('#tpl-body').innerHTML=`<p id="tpl-warn" style="max-width:520px">${esc(wn)}</p><div class="row" style="margin-top:14px"><button class="btn primary" type="button" data-tp="yes">Replace the fit-out</button><button class="btn ghost" type="button" data-tp="close">Cancel</button></div>`;const y=$('#tpl-body [data-tp=yes]');if(y)y.focus();return}
      m.hidden=true;if(room)tplUpdate(room,q,TPLD.code);else tplPlace(TPLD.code,q)}})})();

