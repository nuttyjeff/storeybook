/* ================= homes on the plan, in Details and in the menus (the model is 468-homes-a-model.js) =================
   A home behaves as a group does in SketchUp: a click takes the whole of it, on the plan and in 3D, a double-click opens it, Esc or a click outside closes it */
const grpKey=o=>{const h=homeShut(o);return h?'h:'+h:o.gid||(o.t==='room'&&o.home?'h:'+o.home:'')},homeOpen=id=>typeof SU!=='undefined'&&!!SU&&SU.gctx==='h:'+id;
/* a room taken with the whole of its home: the plan leaves out the length of every wall, which is for a room by itself */
const homeWhole=o=>!!o.home&&sel.size>1&&!!homeShut(o)&&homeRoomsOn(S.objs,o.home).every(r=>sel.has(r.id));
/* everything in an open home (its rooms and what is in them), or null when what is open is a group */
function homeSet(g){return/^h:/.test(g||'')?new Set(homeKit(g.slice(2)).map(o=>o.id)):null}
/* the outline of its rooms as path data: one line round them, or each room's own where they do not close to one shape */
function homePath(rooms){let p=null;try{p=rooms.length>1?rsUnion(rooms.map(r=>r.pts)):rooms[0].pts}catch(e){}return(p?[p]:rooms.map(r=>r.pts)).map(q=>'M'+q.map(v=>v[0]+' '+v[1]).join('L')+'Z').join('')}
/* the number and type in the corner of the home nearest the top left, clear of the room names in the middle of the rooms */
function homeTagAt(rooms){let m=null;rooms.filter(r=>!HOME_OUT[homeKind(r)]).concat(rooms.slice(0,1)).forEach(r=>r.pts.forEach(p=>{if(!m||p[0]+p[1]<m[0]+m[1])m=p}));return m}
function homesSVG(){if(roofMode||!S.bld||!S.bld.homes||!LY('walls'))return'';const ids=[...new Set(S.objs.map(o=>o.t==='room'&&o.home).filter(Boolean))];if(!ids.length)return'';const f=homeHere(),k=V.k;
  return`<g class="homes" pointer-events="none">`+ids.map(id=>{const R=homeRoomsOn(S.objs,id).filter(visible);if(!R.length)return'';const h=homeRec(id)||{id},b=bboxPts(R.flatMap(r=>r.pts)),on=R.some(r=>sel.has(r.id));let s=`<path class="home-o" d="${homePath(R)}" fill="none" stroke="#2f6fb3" stroke-width="${on?3:2}" stroke-opacity="${on?1:.75}" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
    const w=(b.x1-b.x0)*k;if(w<34||!LY('labels'))return s;const no=homeNo(f,h),t=w>110&&h.type?`${no} ${h.type}`:w>58?no:no.split('-').pop(),z=10.5,at=homeTagAt(R),tw=t.length*z*0.62+8;if(tw>w)return s;
    return s+`<g class="home-t"><rect x="${at[0]+fs(4)}" y="${at[1]+fs(4)}" width="${fs(tw)}" height="${fs(16)}" rx="${fs(3)}" fill="#2f6fb3"/><text x="${at[0]+fs(4+tw/2)}" y="${at[1]+fs(12)}" font-size="${fs(z)}" text-anchor="middle" dominant-baseline="central" fill="#fff" stroke="none" style="paint-order:normal">${esc(t)}</text></g>`}).join('')+'</g>'}
/* the rooms chosen, and the one home they are all of */
const homePick=l=>{const R=l.filter(o=>o.t==='room'&&!o.court),k=new Set(R.map(r=>r.home||''));return{R,id:R.length&&k.size===1?[...k][0]:'',some:R.some(r=>r.home)}};
const homeM2=v=>(+v).toFixed(1)+' m²';
/* the lines of a home's own areas, the same wherever they are shown */
function homeAreaRows(a,printed){const r=[['Inside, to the middle of the walls',homeM2(a.in)]];if(a.balcony)r.push(['Balcony',homeM2(a.balcony)]);if(a.ledge)r.push(['Air-con ledge',homeM2(a.ledge)]);if(a.planter)r.push(['Planter',homeM2(a.planter)]);if(a.void)r.push(['Void',homeM2(a.void)]);if(printed)r.push(['Printed in the sales kit',homeM2(printed)]);return r}
function homeDetails(l){if(roofMode||secSel)return'';const{R,id,some}=homePick(l);if(!R.length)return'';const h=id&&homeRec(id),btn=(k,t,p)=>`<button class="btn sm${p?' primary':''}" type="button" data-home="${k}">${t}</button>`;
  if(!h)return homesOn()?`<div class="sec" style="margin-top:0">Home</div><p class="muted">${some?'These rooms are of more than one home, or some are of none.':R.length>1?'These rooms are not a home yet.':'This room is in no home.'}</p><div class="row">${btn('make',R.length>1?'Make one home':'Make a home',true)}</div>`:'';
  const all=homeRoomsOn(S.objs,id),whole=all.length===R.length,a=homeArea(all),beds=all.filter(r=>homeKind(r)==='bed').length,same=h.type?homeRecs().filter(q=>q.type===h.type&&q!==h).length:0;
  return`<div class="homebox" style="margin-bottom:18px"><p class="big">Home ${esc(homeNo(homeHere(),h))}</p><p class="muted">${h.type?`Type ${esc(h.type)}${h.mir?', mirrored':''} · `:''}${homeBedSay(homeBeds(h,all))} · ${all.length} rooms${whole?'':` · ${esc(R.length>1?R.length+' rooms':R[0].name)} selected`}</p>
    <div class="fld" style="margin-top:8px"><label>Stack<input data-homef="stack" maxlength="6" value="${esc(h.stack||'')}" placeholder="04"></label><label>Type<input data-homef="type" maxlength="24" value="${esc(h.type||'')}" placeholder="B1"></label><label>Bedrooms<input type="number" data-homef="beds" min="0" max="9" step="1" value="${h.beds==null?'':h.beds}" placeholder="${beds}"></label><label>Printed area (m²)<input type="number" data-homef="printed" min="1" step="0.5" value="${h.printed||''}" placeholder="from the kit"></label></div>
    ${levelNames(S.bld)[bldLevel(S).id]==='L1'&&!h.up?'':`<label class="chk" style="margin:8px 0"><input type="checkbox" data-homef="up"${h.up?' checked':''}> Upper level of the home below</label>`}
    ${same?`<p class="muted">Bedrooms and printed area are the same for all ${same+1} homes of this type.</p>`:''}<dl class="kv">${homeAreaRows(a,h.printed).map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl><p class="muted">Measured from the drawing. The printed area is the kit's own figure and is measured another way, so the two are not compared.</p>
    <div class="row" style="flex-wrap:wrap">${homeOpen(id)?'':btn('open','Open')}${btn('copy','Copy')}${btn('copyx','Copy mirrored')}${btn('off','Take apart')}</div></div>${whole?'':'<div class="sec">This room</div>'}`}
/* right-click */
function homeMenu(l){if(roofMode)return[];const{R,id,some}=homePick(l);if(!R.length)return[];if(id)return[...(homeOpen(id)?[]:[['home-open','Open home']]),['home-copyx','Copy home mirrored'],['home-off','Take home apart']];return R.length>1||homesOn()?[['home-make',some?'Make one home of these':'Make home']]:[]}
/* the buttons. A copy lands beside the home, on its right, ready to be moved */
function homeDo(k){const{R,id}=homePick(selList());if(!R.length||S.locked&&k!=='open')return;let h=id&&homeRec(id);
  if(k==='open'){if(h&&typeof SU!=='undefined'&&SU)suGroupEnter('h:'+id);return}
  checkpoint();let say='';try{
    if(k==='make'){const n=homeAdd({type:''});R.forEach(r=>{r.home=n.id});homesTidy(n.id);const s=homesSay();say=`Home ${homeNo(homeHere(),n)} made of ${R.length} room${R.length>1?'s':''}${s&&homesOn()?'. The building is homes from now on':''}`;sel=new Set(R.map(r=>r.id))}
    else if(k==='off'){h=homeOwn(h);S.objs.forEach(o=>{if(o.home===h.id)delete o.home});if(homeOpen(id)&&SU)SU.gctx=null;homesTidy();say='The home is taken apart; its rooms stay'}
    else{const b=bboxPts(homeRoomsOn(S.objs,id).flatMap(r=>r.pts)),r=homeCopy(h,{x:b.x1,y:b.y0,mirror:k==='copyx'?'x':null});if(typeof SU!=='undefined'&&SU)SU.gctx=null;sel=new Set(homeRoomsOn(S.objs,r.h.id).map(o=>o.id));say=`Home ${homeNo(homeHere(),r.h)} made beside it. Drag it to its place`}
  }catch(e){say=e.message}markDirty();clashDirty=true;render();renderInspector();updateHint();if(is3D)build3D();toast(say)}
function homeEdit(k,v){const{id}=homePick(selList());let h=id&&homeRec(id);if(!h||S.locked)return;const no=[];checkpoint();if(k==='stack'||k==='type'||k==='up')h=homeOwn(h);homePut(h,{[k]:k==='stack'?(v.trim()||null):v},t=>no.push(t));markDirty();render();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();renderInspector();if(no.length)toast(no[0].charAt(0).toUpperCase()+no[0].slice(1))}
$('#p-sel').addEventListener('click',e=>{const b=e.target.closest('[data-home]');if(b)homeDo(b.dataset.home)});
$('#p-sel').addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.homef){e.stopPropagation();homeEdit(t.dataset.homef,t.type==='checkbox'?t.checked:t.value)}});
$('#ctxmenu').addEventListener('click',e=>{const b=e.target.closest('[data-cm]');if(!b||!/^home-/.test(b.dataset.cm))return;$('#ctxmenu').hidden=true;homeDo(b.dataset.cm.slice(5))});
