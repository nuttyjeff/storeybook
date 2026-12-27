/* ================= the building's front: painted, and with a right-click menu, in the Building view (26 Dec 2026) =================
   Paint did nothing on a front and said nothing, though its hint promised 3D, and a right-click did nothing either. A front's colour is kept by floor, as a place in the
   list of front colours (FAC_COLS), so Paint gives the floor pressed the nearest of those and says which it took. Shift paints every floor, as SketchUp's Shift paints all
   that match; Alt picks a colour up. A click with Select opens the floor in 2D as before. The menu holds what the panels already offer, nothing of its own. */
const FNT={at:undefined,id:null};
/* the place in FAC_COLS nearest to a colour, and whether it is that very colour */
function frontCol(hex){const q=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),a=q(/^#[0-9a-f]{6}$/i.test(hex||'')?hex:'#d9c7a7');let b=1,m=1e9;FAC_COLS.forEach(([,c],i)=>{if(!c)return;const z=q(c),d=2*(a[0]-z[0])**2+4*(a[1]-z[1])**2+3*(a[2]-z[2])**2;if(d<m){m=d;b=i}});return{i:b,name:FAC_COLS[b][0],same:m===0}}
const frontLv=id=>S.bld&&S.bld.levels.find(l=>l.id===id)||null;
/* the colour a floor's front shows now, or null where it is as its facade was designed */
const frontNow=l=>FAC_COLS[+l.fcol>0?+l.fcol:facOpt(facadeAt(S.bld,l),'col')||0]||null;
function frontPaint(id,every){const l=frontLv(id),nm=levelNames(S.bld),C=frontCol(P.paintCol||'#d9c7a7'),L=every?S.bld.levels.filter(q=>q.kind!=='B'):[l];if(!l)return;if(!every&&l.kind==='B'){toast(`${nm[id]} is below the ground and has no front to paint`);return}
  if(L.every(q=>+q.fcol===C.i)){toast(`${every?'Every front is':nm[id]+' is'} already ${C.name}`);return}checkpoint();L.forEach(q=>{q.fcol=C.i});
  /* a room with a facade of its own keeps the colour it was given */const own=L.some(q=>(floorObjsOf(S,q.id)||[]).some(o=>o.t==='room'&&o.facade));markDirty();render();build3D();
  toast(`${every?'Every front':nm[id]+' front'} painted ${C.name}${C.same?'':', the front colour nearest to yours'}.${own?' Rooms with a facade of their own keep theirs.':''}${every||S.bld.levels.length<2?'':TOUCH?' Hold a floor for its menu to paint them all.':' Shift-click paints every floor.'}`)}
/* Paint, pressed in the Building view */
function frontPress(e){const id=bldPickAt(e),l=frontLv(id);if(!l){toast('Paint: '+(TOUCH?'tap':'click')+' a floor of the building to colour its front. The roof is chosen in Floors, Exterior');return}
  if(e.altKey){const c=frontNow(l);if(!c||!c[1]){toast('This front has its own finish and no colour to pick up');return}P.paintCol=c[1];savePrefs();renderInspector();updateHint();toast('Picked colour: '+c[0]);return}frontPaint(id,e.shiftKey)}
/* ---- the menu ---- */
function frontItems(id){const l=frontLv(id),fac=['bf-fac','Facade, roof and windows…'];if(!l)return[fac,['bf-fit','Zoom to the building']];const up=l.kind!=='B',n=levelNames(S.bld)[id],C=frontCol(P.paintCol||'#d9c7a7'),many=S.bld.levels.filter(q=>q.kind!=='B').length>1,top=S.bld.levels[S.bld.levels.length-1].id===id;
  return[['grp',n],['bf-open','Open this floor in 2D']].concat(BV.cut?[['bf-all','Show every floor']]:top?[]:[['bf-cut','Hide the floors above']],up?[['bf-paint',`Paint this front ${C.name}`]].concat(many?[['bf-paintall',`Paint every front ${C.name}`]]:[],+l.fcol>0?[['bf-plain','Take the paint off this front']]:[]):[],[fac,['bf-fit','Zoom to the building']])}
function frontMenu(e){closePops();FNT.id=FNT.at=bldPickAt(e)||null;bldHover(FNT.id);try{showMenu(e.clientX,e.clientY)}finally{FNT.at=undefined}}
/* right-drag pans the view, so a right press opens the menu when it is let go without having moved */
function frontCtx(e){if(!(e.buttons&2)){if(!FNT.drag)frontMenu(e);FNT.drag=false;return}const x=e.clientX,y=e.clientY;addEventListener('pointerup',u=>{if(Math.hypot(u.clientX-x,u.clientY-y)<=5&&bldView)frontMenu(u)},{once:true,capture:true})}
addEventListener('pointerdown',e=>{if(e.button!==2||!bldView)return;const x=e.clientX,y=e.clientY;FNT.drag=false;addEventListener('pointerup',u=>{FNT.drag=Math.hypot(u.clientX-x,u.clientY-y)>5;setTimeout(()=>{FNT.drag=false},50)},{once:true,capture:true})},true);
$('#ctxmenu').addEventListener('click',e=>{const b=e.target.closest('[data-cm^="bf-"]');if(!b)return;const a=b.dataset.cm.slice(3),id=FNT.id;$('#ctxmenu').hidden=true;bldHover(null);
  if(a==='fit')frame3D('persp');else if(a==='fac'){showTab('bld',true);const t=$('#p-bld [data-bs=facade]');if(t)t.scrollIntoView({block:'center'})}
  else if(a==='all'||a==='cut'){BV.cut=a==='cut'?id:'';renderBldBar();build3D()}
  else if(!frontLv(id))return;else if(a==='open'){setView('2d');switchFloor(id)}
  else if(a==='paint'||a==='paintall')frontPaint(id,a==='paintall');else if(a==='plain'){checkpoint();delete frontLv(id).fcol;markDirty();render();build3D();toast('The front is as its facade was designed again')}});
