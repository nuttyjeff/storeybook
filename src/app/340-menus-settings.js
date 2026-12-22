/* ================= menus & settings ================= */
function closePops(except){if(except!=='#pop-layers'&&$('#t-layers'))$('#t-layers').classList.remove('on');['#pop-set','#pop-fb','#pop-more','#pop-shape','#pop-layers','#pop-floor','#pop-stl','#pop-save','#ctxmenu'].forEach(s=>{if(s!==except)$(s).hidden=true})}
function togglePop(s,anchor){const p=$(s);const open=p.hidden;closePops(s);/* the AI panel sits above every menu, so a menu opened while it shows would open underneath it (found on an iPad, 26 Nov 2026): the panel closes; its conversation is kept */if(open){const ai=$('#ai-panel');if(ai&&!ai.hidden)aiClose()}p.hidden=!open;if(open&&anchor){const r=anchor.getBoundingClientRect(),m=$('#main').getBoundingClientRect();if(s==='#pop-shape'){p.style.left=Math.max(8,r.left-m.left-60)+'px';p.style.bottom=(m.bottom-r.top+8)+'px';p.style.top='auto'}}}
$('#b-set').addEventListener('click',e=>{e.stopPropagation();togglePop('#pop-set');renderSetColors()});
$('#b-more').addEventListener('click',e=>{e.stopPropagation();togglePop('#pop-more')});
$('#t-shape').addEventListener('click',e=>{e.stopPropagation();togglePop('#pop-shape',e.currentTarget)});
$('#pop-shape').addEventListener('click',e=>{const b=e.target.closest('[data-shape]');if(!b)return;shapeKind=b.dataset.shape;setTool('shape-'+shapeKind)});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.pop')&&!e.target.closest('#b-set,#b-fb,#b-more,#t-shape,#t-layers,#b-floor,#v3-stl,#status'))closePops()});
$$('.dock [data-tool]').forEach(b=>{if(b.dataset.tool!=='shape')b.addEventListener('click',()=>setTool(b.dataset.tool))});
const bindSet=(id,key,parse)=>{const el=$(id);const isCb=el.type==='checkbox';const val=P[key];if(isCb)el.checked=!!val;else el.value=String(val);el.addEventListener('change',()=>{P[key]=isCb?el.checked:(parse?parse(el.value):el.value);savePrefs();clashDirty=true;applyTheme();render()})};
/* MIG table editor */
function migText(t){return t.map(r=>`${r.codes.join(', ')} = ${r.area}`).join('\n')}
function openMig(){const C=migCfg();$('#mig-text').value=migText(C.table);$('#mig-tol').value=C.tol||0;$('#mig-under').checked=C.under!==false;$('#mig-err').textContent='';$('#mig-modal').hidden=false;closePops()}
function saveMig(){const rows=[],bad=[];$('#mig-text').value.split(/\n+/).forEach((ln,i)=>{if(!ln.trim())return;const m=/^(.+?)\s*[=:]\s*(\d+(?:\.\d+)?)\s*(?:m2|m²|sqm)?\s*$/i.exec(ln.trim());if(!m){bad.push(i+1);return}
    const codes=m[1].split(/[,/]|\bor\b/i).map(c=>c.trim().toUpperCase().replace(/\s+/g,'')).filter(Boolean);if(codes.length)rows.push({codes,area:+m[2]})});
  if(bad.length)return $('#mig-err').textContent=`Line ${bad.join(', ')} needs the form: COL, ME7 = 16`;if(!rows.length)return $('#mig-err').textContent='Add at least one line';
  P.mig=Object.assign(migCfg(),{table:rows,tol:Math.max(0,num($('#mig-tol').value,0)),under:$('#mig-under').checked});savePrefs();$('#mig-modal').hidden=true;render();renderInspector();if(!$('#p-sch').hidden)renderSchedule();toast('MIG table saved in this browser')}
$('#mig-edit').addEventListener('click',openMig);$('#mig-save').addEventListener('click',saveMig);$('#mig-cancel').addEventListener('click',()=>$('#mig-modal').hidden=true);
$('#mig-reset').addEventListener('click',()=>{$('#mig-text').value=migText(MIG_DEF);$('#mig-tol').value=10;$('#mig-under').checked=true});
$('#s-mig').checked=migCfg().on;$('#s-mig').addEventListener('change',e=>{P.mig=Object.assign(migCfg(),{on:e.target.checked});savePrefs();render();renderInspector();if(!$('#p-sch').hidden)renderSchedule()});
bindSet('#s-grid','grid',Number);bindSet('#s-snap','snap');bindSet('#s-snapsz','snapSize',Number);bindSet('#s-osnap','osnap');bindSet('#s-ortho','ortho');bindSet('#s-dims','dims');bindSet('#s-clash','clash');bindSet('#s-wall','wall',Number);bindSet('#s-theme','theme');bindSet('#s-fill','fill');bindSet('#s-lbl','lbl');bindSet('#s-inv','inv');
/* "Show the book when StoreyBook opens": the website's book landing page (web build only, where window.SB_VENDOR is set; the single file has no book).
   It sets or clears the book's own flag, storeybook.openStraightAway, the one the book's "Open StoreyBook straight away next time" sets (owner, 12 Dec 2026).
   Made here, not in the page, to keep the page inside its size budget; read again each time Settings opens, in case the book changed it */
if(window.SB_VENDOR)(()=>{const K='storeybook.openStraightAway',g=document.createElement('div');g.className='grp';g.textContent='Start';
  const row=document.createElement('div');row.className='set';row.innerHTML='<span>Show the book when StoreyBook opens</span><label class="sw"><input type="checkbox" id="s-book"><span></span></label>';
  $('#pop-set').append(g,row);const cb=$('#s-book');const sync=()=>{let off=false;try{off=localStorage.getItem(K)==='1'}catch(e){}cb.checked=!off};sync();
  $('#b-set').addEventListener('click',sync);
  cb.addEventListener('change',()=>{try{if(cb.checked)localStorage.removeItem(K);else localStorage.setItem(K,'1')}catch(e){}toast(cb.checked?'The book will show when StoreyBook next opens':'StoreyBook will open straight away next time')});
  /* "Book graphics" (owner, 14 Dec 2026): Auto (the book measures the computer), High, Medium, or Low (a still picture and a simple book, no 3D);
     read by the book from storeybook.bookGraphics the next time it opens */
  const G='storeybook.bookGraphics',gr=document.createElement('div');gr.className='set';
  gr.innerHTML='<span>Book graphics</span><select id="s-bookgfx"><option value="auto">Auto</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low (still picture)</option></select>';
  $('#pop-set').append(gr);const sel=$('#s-bookgfx');const syncG=()=>{let v='auto';try{v=localStorage.getItem(G)||'auto'}catch(e){}sel.value=v};syncG();$('#b-set').addEventListener('click',syncG);
  sel.addEventListener('change',()=>{try{if(sel.value==='auto')localStorage.removeItem(G);else localStorage.setItem(G,sel.value)}catch(e){}toast('Book graphics: '+sel.options[sel.selectedIndex].text+', from the next time the book opens')})})();
function applyTheme(){if(P.theme==='system')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=P.theme;updateUnderImg()}
$('#z-in').addEventListener('click',()=>zoomAt(1.25,W/2,H/2));$('#z-out').addEventListener('click',()=>zoomAt(0.8,W/2,H/2));$('#z-fit').addEventListener('click',fit);
$('#m-new').addEventListener('click',()=>{closePops();newTab(blankPlan(),true);toast('New blank plan opened in its own tab')});
/*@dev-only*/$('#m-sample')&&$('#m-sample').addEventListener('click',()=>{closePops();newTab(blankPlan());loadSample();curTab.S=S;renderTabs();toast('Sample office floor opened in a new tab')});/*@end-dev-only*/
$('#m-open').addEventListener('click',()=>{closePops();openPlan()});
$('#m-under').addEventListener('click',()=>{closePops();$('#f-under').click()});
$('#m-undp').addEventListener('click',()=>{closePops();showTab('und',true)});
/* the Design axes menu item and dialog are made here, not in the page, to keep the page inside its size budget */
(()=>{const mi=document.createElement('button');mi.className='mi';mi.type='button';mi.id='m-axes';mi.innerHTML='<svg class="ic" viewBox="0 0 24 24"><path d="M4 20V5M4 20h15"/><path d="M8 16l9-9M17 7v4M17 7h-4"/></svg>Design axes: turn the plan…';$('#m-undp').after(mi);
  const d=document.createElement('div');d.className='keys-modal';d.id='axes-modal';d.hidden=true;d.setAttribute('role','dialog');d.setAttribute('aria-label','Design axes');d.setAttribute('data-keep','');
  d.innerHTML='<div class="keys-card" style="height:auto;max-width:460px"><div class="keys-head"><h3>Design axes</h3><span style="flex:1"></span><button class="btn icon ghost sm" type="button" id="axes-x" aria-label="Close">✕</button></div><div style="padding:14px 16px;display:flex;flex-direction:column;gap:12px"><p class="muted" style="margin:0">Turn the whole plan so a building that sits at an angle is drawn square to the screen. Every floor, the roof and the drawing underneath turn together. North and the campus position turn with it, so nothing moves on site.</p><p id="axes-now" style="margin:0;font-weight:600"></p><button class="btn" type="button" id="axes-pick">Pick a wall to make level</button><div class="row" style="align-items:flex-end"><label class="f" style="flex:1">Or turn by (°), minus for anticlockwise<input type="text" inputmode="decimal" id="axes-deg" autocomplete="off"></label><button class="btn" type="button" id="axes-go">Turn</button></div><button class="btn ghost" type="button" id="axes-reset">Back to how it was first drawn</button></div></div>';
  document.body.appendChild(d)})();
$('#m-axes').addEventListener('click',()=>{closePops();axesOpen()});
$('#axes-modal').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;if(t.id==='axes-x')$('#axes-modal').hidden=true;else if(t.id==='axes-pick')axesPickStart();else if(t.id==='axes-go'){const v=parseFloat($('#axes-deg').value);if(!isFinite(v)||!v)return toast('Type an angle in degrees. A minus sign turns anticlockwise');if(Math.abs(v)>360)return toast('An angle between -360 and 360');turnPlan(v);$('#axes-deg').value=''}else if(t.id==='axes-reset'){const ax=num(S.axes,0);if(ax)turnPlan(-ax)}});
$('#axes-deg').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('#axes-go').click()}});
$('#m-ver').innerHTML=`StoreyBook ${APP_VERSION}${APP_FORK?' ('+APP_FORK+')':''}${APP_TEST?' · '+APP_TEST:''} · plan format ${PLAN_V} · library ${LIB_V}<br>Your plans stay in this browser; nothing is uploaded.<br>© Jeff Ying. Free to use; not for redistribution. Not for statutory submission.`;
$('#m-save').addEventListener('click',()=>{closePops();savePlan(false)});
$('#m-saveas').addEventListener('click',()=>{closePops();savePlan(true)});
$('#m-sch').addEventListener('click',()=>{closePops();exportSchedule()});
$('#m-png').addEventListener('click',()=>{closePops();exportPNG()});
$('#m-fire')&&$('#m-fire').addEventListener('click',()=>{closePops();showTab('fire',true);egressRun()});
/* nothing drawn: say so, as the PNG export does, instead of reporting an empty file as exported (audit X13) */
const planEmpty=all=>{if(!all)return !S.objs.length&&!roofMode;try{if(S.objs.length)return false;const b=S.bld;return !(b&&((b.roofFit||[]).length||(b.typical||[]).length||b.levels.some(l=>(l.base||[]).length)))}catch(e){return false}};
$('#m-dxf')&&$('#m-dxf').addEventListener('click',()=>{closePops();if(planEmpty())return toast('Draw something first');const nm=((S.name||'plan')+' '+(S.bld?levelNames(S.bld)[bldLevel(S).id]:'')).trim().replace(/[\\/:*?"<>|]+/g,'-');saveText(nm+'.dxf',exportDXF(),'application/dxf','.dxf','AutoCAD DXF');toast('DXF exported (current floor, mm) — opens in AutoCAD, import into Revit as a reference')});
/* IFC4 export: storeys, walls, floor slabs and columns — a 3D model Revit imports as BIM elements */
function exportIFC(){
  ensureBld(S);syncFloorOut(S);const b=S.bld,st=levelStack(b),nm=levelNames(b),real=S.objs,mm=0.001;
  let id=0;const L=[];
  const E=(t,a)=>{id++;L.push('#'+id+'='+t+'('+a+');');return '#'+id};
  const GID=()=>{let s='';const cs='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_$';for(let i=0;i<22;i++)s+=cs[(Math.random()*64)|0];return s};
  const SS=s=>String(s==null?'':s).replace(/\\/g,'\\\\').replace(/'/g,"''").replace(/[\r\n]+/g,' ');
  const N=x=>{let v=(+x);if(!isFinite(v))v=0;return (Math.abs(v)<1e-7?0:v).toFixed(5)};
  const PT3=(x,y,z)=>E('IFCCARTESIANPOINT','('+N(x)+','+N(y)+','+N(z)+')');
  const PT2=(x,y)=>E('IFCCARTESIANPOINT','('+N(x)+','+N(y)+')');
  const DIR=(x,y,z)=>E('IFCDIRECTION',z==null?'('+N(x)+','+N(y)+')':'('+N(x)+','+N(y)+','+N(z)+')');
  const A3=p=>E('IFCAXIS2PLACEMENT3D',p+',$,$');
  const ctx=E('IFCGEOMETRICREPRESENTATIONCONTEXT',"$,'Model',3,1.E-05,"+A3(PT3(0,0,0))+',$');
  const units=E('IFCUNITASSIGNMENT','('+[E('IFCSIUNIT','*,.LENGTHUNIT.,$,.METRE.'),E('IFCSIUNIT','*,.AREAUNIT.,$,.SQUARE_METRE.'),E('IFCSIUNIT','*,.VOLUMEUNIT.,$,.CUBIC_METRE.'),E('IFCSIUNIT','*,.PLANEANGLEUNIT.,$,.RADIAN.')].join(',')+')');
  const pname=SS(S.name||'Layout');
  const proj=E('IFCPROJECT',"'"+GID()+"',$,'"+pname+"',$,$,$,$,("+ctx+"),"+units);
  const sitePl=E('IFCLOCALPLACEMENT','$,'+A3(PT3(0,0,0)));
  const site=E('IFCSITE',"'"+GID()+"',$,'Site',$,$,"+sitePl+",$,$,.ELEMENT.,$,$,$,$,$");
  const bldPl=E('IFCLOCALPLACEMENT',sitePl+','+A3(PT3(0,0,0)));
  const bldg=E('IFCBUILDING',"'"+GID()+"',$,'"+pname+"',$,$,"+bldPl+",$,$,.ELEMENT.,$,$,$");
  const body=(solid)=>{const rep=E('IFCSHAPEREPRESENTATION',ctx+",'Body','SweptSolid',("+solid+")");return E('IFCPRODUCTDEFINITIONSHAPE','$,$,('+rep+')')};
  const wallEl=(a,c,tmm,h,stPl)=>{const ax=a[0]*mm,ay=-a[1]*mm,cx=c[0]*mm,cy=-c[1]*mm,dx=cx-ax,dy=cy-ay,len=Math.hypot(dx,dy);if(len<1e-4||h<=0)return null;
    const prof=E('IFCRECTANGLEPROFILEDEF','.AREA.,$,'+E('IFCAXIS2PLACEMENT2D',PT2((ax+cx)/2,(ay+cy)/2)+','+DIR(dx/len,dy/len))+','+N(len)+','+N(Math.max(0.02,tmm*mm)));
    const solid=E('IFCEXTRUDEDAREASOLID',prof+','+A3(PT3(0,0,0))+','+DIR(0,0,1)+','+N(h));
    return E('IFCWALL',"'"+GID()+"',$,'Wall',$,$,"+E('IFCLOCALPLACEMENT',stPl+','+A3(PT3(0,0,0)))+","+body(solid)+",$,.NOTDEFINED.")};
  const colEl=(o,h,stPl,z,beam)=>{const a=(o.r||0)*Math.PI/180;const prof=E('IFCRECTANGLEPROFILEDEF','.AREA.,$,'+E('IFCAXIS2PLACEMENT2D',PT2(o.x*mm,-o.y*mm)+','+DIR(Math.cos(a),-Math.sin(a)))+','+N(Math.max(0.02,(o.w||300)*mm))+','+N(Math.max(0.02,(o.d||300)*mm)));
    const solid=E('IFCEXTRUDEDAREASOLID',prof+','+A3(PT3(0,0,0))+','+DIR(0,0,1)+','+N(h));
    return E(beam?'IFCBEAM':'IFCCOLUMN',"'"+GID()+"',$,'"+(beam?'Beam':'Column')+"',$,$,"+E('IFCLOCALPLACEMENT',stPl+','+A3(PT3(0,0,z||0)))+","+body(solid)+",$,"+(beam?'.BEAM.':'.COLUMN.'))};
  const slabEl=(poly,thick,stPl)=>{if(!poly||poly.length<3)return null;const pts=poly.map(p=>PT2(p[0]*mm,-p[1]*mm));pts.push(pts[0]);
    const pl=E('IFCPOLYLINE','('+pts.join(',')+')');const prof=E('IFCARBITRARYCLOSEDPROFILEDEF','.AREA.,$,'+pl);
    const solid=E('IFCEXTRUDEDAREASOLID',prof+','+A3(PT3(0,0,0))+','+DIR(0,0,-1)+','+N(thick));
    return E('IFCSLAB',"'"+GID()+"',$,'Slab',$,$,"+E('IFCLOCALPLACEMENT',stPl+','+A3(PT3(0,0,0)))+","+body(solid)+",$,.FLOOR.")};
  const storeys=[],contain=[];
  try{b.levels.forEach((lv,i)=>{const elev=st[i].ffl*mm,h=Math.max(2,st[i].ftf*mm);
    const stPl=E('IFCLOCALPLACEMENT',bldPl+','+A3(PT3(0,0,elev)));
    const storey=E('IFCBUILDINGSTOREY',"'"+GID()+"',$,'"+SS(nm[lv.id])+"',$,$,"+stPl+",$,$,.ELEMENT.,"+N(elev));storeys.push(storey);
    S.objs=bldObjs(lv,real);const els=[];
    S.objs.filter(o=>o.t==='room'&&!o.nowall).forEach(r=>{(r.pts||[]).forEach((p,k)=>{const c=r.pts[(k+1)%r.pts.length];els.push(wallEl(p,c,P.wall||100,h,stPl))})});
    S.objs.filter(o=>o.t==='wall'&&!o.site).forEach(w=>wallSegs(w).forEach(([a,c])=>els.push(wallEl(a,c,w.th||100,h,stPl))));
    S.objs.filter(o=>isCol(o)).forEach(o=>els.push(colEl(o,h,stPl)));
    {const sof=st[i].ceiling+st[i].void;S.objs.filter(isBeam).forEach(o=>els.push(colEl(o,(sof-beamBot(o,sof))*mm,stPl,beamBot(o,sof)*mm,true)))}
    floorPlate().forEach(poly=>els.push(slabEl(poly,0.2,stPl)));
    const good=els.filter(Boolean);if(good.length)contain.push([storey,good]);
  })}finally{S.objs=real}
  E('IFCRELAGGREGATES',"'"+GID()+"',$,$,$,"+proj+",("+site+")");
  E('IFCRELAGGREGATES',"'"+GID()+"',$,$,$,"+site+",("+bldg+")");
  if(storeys.length)E('IFCRELAGGREGATES',"'"+GID()+"',$,$,$,"+bldg+",("+storeys.join(',')+")");
  contain.forEach(([storey,els])=>E('IFCRELCONTAINEDINSPATIALSTRUCTURE',"'"+GID()+"',$,$,$,("+els.join(',')+"),"+storey));
  const ts=new Date().toISOString().replace(/\.\d+Z$/,'');
  return `ISO-10303-21;
HEADER;
FILE_DESCRIPTION(('ViewDefinition [CoordinationView]'),'2;1');
FILE_NAME('${pname}.ifc','${ts}',(''),(''),'StoreyBook','StoreyBook','');
FILE_SCHEMA(('IFC4'));
ENDSEC;
DATA;
${L.join('\n')}
ENDSEC;
END-ISO-10303-21;`;
}
$('#m-ifc')&&$('#m-ifc').addEventListener('click',()=>{closePops();if(planEmpty(true))return toast('Draw something first');const nm=(S.name||'building').replace(/[\\/:*?"<>|]+/g,'-');saveText(nm+'.ifc',exportIFC(),'application/x-step','.ifc','IFC model');toast('IFC model exported (all floors, metres) — open or link in Revit')});
$('#m-keys').addEventListener('click',e=>{e.stopPropagation();closePops();openKeys()});

