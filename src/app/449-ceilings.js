/* ================= ceilings: the slab soffit, the floor's ceiling, and a room's own false ceiling ================= */
/* Owner, 18 Dec 2026: "most buildings now are designed with open ceilings, so always measured down from slab soffit, have a function to add
   false ceiling and to be able to push and pull where required."

   What the building model already had (070-building-model.js), and still has:
     a floor's ceiling   bld.ceiling, or a floor's own: the height of the ceiling above the floor. Walk draws a ceiling there, ceiling items hang from it
     its ceiling void    bld.void, or a floor's own: the space between that ceiling and the slab above
     the slab soffit     the underside of the slab above = ceiling + void above the floor. Nothing used to be measured from it; services now are (448-services.js)
   So every floor has always had a ceiling with a void over it. What is new is that ONE ROOM can differ from its floor:
     room.fc absent   the plan's default. In a plan made before 18 Dec 2026 (no S.oc): the floor's ceiling, exactly as before.
                      In a plan made since (S.oc 1; owner: "New plans start open"): open to the slab soffit
     room.fc > 0      the room has its own false ceiling at that height above the floor (never above the soffit)
     room.fc === 0    the room has no ceiling: it is open to the slab soffit
     room.fc 'floor'  the room has the floor's ceiling, at the height set in Floors and following it (only written in a plan with open ceilings,
                      where absent means open)
   One per room; a false ceiling over part of a room would be drawn as its own room-shaped piece later (the room is the outline today).
   What follows a room's ceiling: anything ON the ceiling (the Ceiling category and items mounted on the ceiling: lights, speakers, microphones,
   acoustic panels, a projector) hangs from it and moves when it is pushed or pulled. What does not: services, which stay under the soffit.
   No engineering rule is here: no minimum void, no ceiling height from any code. The two numbers below are drawing limits only. */
const FC_DEF={/* the lowest a false ceiling can be pushed: the same floor a storey's own ceiling has in Floors */min:1000,/* how far under the soffit a new false ceiling starts on a floor that has no ceiling void to take its height from */gap:300,/* how far under the lowest service in the room a new false ceiling starts (owner, 19 Dec 2026: "under the room's services"): a drawing default, not a clearance */under:50};
/* (functions, so that code in earlier files can call them while the app is still starting) */
function roomCeil(r,ceil,sof){ceil=ceil==null?svcCeil():ceil;sof=sof==null?ceil+svcVoid():sof;const v=r?r.fc:undefined;
  if(typeof v==='number'&&isFinite(v))return v>0?{kind:'own',h:Math.min(v,sof)}:{kind:'open',h:sof};return v!=='floor'&&S.oc===1?{kind:'open',h:sof}:{kind:'floor',h:ceil}}
/* the room a point is in: the smallest one, so a room inside a room wins */
function roomAt(x,y){let best=null,ba=Infinity;S.objs.forEach(o=>{if(o.t!=='room'||!o.pts||o.pts.length<3||!pointInPoly(x,y,o.pts))return;const a=Math.abs(polyArea(o.pts));if(a<ba){ba=a;best=o}});return best}
/* the height of the ceiling over a point: what a ceiling item there hangs from */
function ceilAt(x,y,ceil,sof){return roomCeil(roomAt(x,y),ceil,sof).h}
/* how high something that goes "to the ceiling" goes at a point: the slab soffit in a room that is open to it, otherwise the floor's ceiling height as
   it always was (a room's own false ceiling does not change it). Full-height carpentry uses it (owner, 19 Dec 2026) */
function fcCap(x,y,ceil,sof){ceil=ceil==null?svcCeil():ceil;sof=sof==null?ceil+svcVoid():sof;const r=roomAt(x,y);return r&&roomCeil(r,ceil,sof).kind==='open'?sof:ceil}
/* the same for a door or window, which stands in a wall: the soffit when the room on either side of it is open */
function fcCapAt(x,y,r,ceil,sof){const g=(+r||0)*Math.PI/180,nx=-Math.sin(g)*300,ny=Math.cos(g)*300;return[1,-1].some(k=>{const q=roomAt(x+nx*k,y+ny*k);return!!q&&roomCeil(q,ceil,sof).kind==='open'})?sof:ceil}
/* how high the top of a door or window is over its floor: the one figure for the sheets, the wall section and the IFC, as 3D and the quantities have it (31 Dec 2026: a window with no height of its own, floor to ceiling, was 2,100 on some and 3,700 on another) */
function openTop(o,ceil,sof){const cap=fcCapAt(o.x,o.y,o.r,ceil,sof),lo=Math.max(0,+o.sill||0);return isWin(o)?Math.max(lo,+o.h>0?Math.min(lo+ +o.h,cap):cap):doorH(o,cap)}
/* the service runs and devices that are in a room, each with its underside and top above the floor (a run counts when any part of it is over the room) */
function fcRoomSvc(r){const out=[],ceil=svcCeil(),sof=svcSoffit(),inR=(x,y)=>pointInPoly(x,y,r.pts);S.objs.forEach(o=>{if(svcRun(o)){let hit=false;for(let i=0;i<o.pts.length-1&&!hit;i++){const a=o.pts[i],b=o.pts[i+1];for(let k=0;k<=8&&!hit;k++)hit=inR(a[0]+(b[0]-a[0])*k/8,a[1]+(b[1]-a[1])*k/8)}if(hit){const lv=svcLevel(o,ceil);out.push({o,name:svcRunName(o),bot:lv.mbot,top:lv.top})}}
  else if(isDev(o)&&!isDevFloor(o)&&inR(o.x,o.y)){const lv=devLevel(o,sof);out.push({o,name:o.label||o.name,bot:lv.bot,top:lv.top})}});return out}
/* a new false ceiling starts just under the lowest service in the room, so it hides them; in a room with no services, at the floor's own false ceiling
   height (the building's setting), kept under the soffit. It does not move afterwards when services are added or changed */
function fcStart(r){const c=svcCeil(),s=svcSoffit(),base=Math.max(Math.min(FC_DEF.min,s),c<s?c:s-FC_DEF.gap);if(!r)return base;const L=fcRoomSvc(r);return L.length?fcClamp(Math.min(...L.map(x=>x.bot))-FC_DEF.under):base}
function fcClamp(v){return Math.round(Math.max(Math.min(FC_DEF.min,svcSoffit()),Math.min(svcSoffit(),v)))}
const fcRooms=ids=>(ids?ids.map(byId):selList()).filter(o=>o&&o.t==='room');
function fcDone(msg){markDirty();clashDirty=true;render();renderInspector();schedule3D();if(msg)toast(msg)}
/* each of these is one undo step */
function fcAdd(ids){const L=fcRooms(ids);if(!L.length){toast('Select a room first, then Add false ceiling');return false}checkpoint();let h=0;L.forEach(o=>{h=o.fc=fcStart(o)});fcDone(L.length>1?'False ceilings added. Push/Pull or Details changes their height':`False ceiling at ${fmt(h)} mm. Push/Pull or Details changes its height`);return true}
function fcRemove(ids){const L=fcRooms(ids).filter(o=>roomCeil(o).kind!=='open');if(!L.length){toast('Select a room that has a ceiling first');return false}checkpoint();L.forEach(o=>{o.fc=0});fcDone('Ceiling removed: the room is open to the slab soffit');return true}
function fcFollow(ids){const L=fcRooms(ids).filter(o=>roomCeil(o).kind!=='floor');if(!L.length)return false;checkpoint();L.forEach(o=>{if(S.oc===1)o.fc='floor';else delete o.fc});fcDone('The room has the floor\'s ceiling again');return true}
/* ---- Details for a room ---- */
function fcRoomHTML(o){const c=roomCeil(o),sof=svcSoffit(),fl=svcCeil();
  const say=c.kind==='own'?`This room's own false ceiling. The underside of the slab above (the soffit) is ${fmt(sof-c.h)} mm above it, at ${fmt(sof)}.`:c.kind==='open'?`Open ceiling: the room goes up to the underside of the slab above (the soffit), ${fmt(sof)} mm above the floor.`:`The floor's ceiling, ${fmt(fl)} mm above the floor (set in Floors). The underside of the slab above (the soffit) is ${fmt(sof-fl)} mm above it.`;
  return`<div class="sec">Ceiling</div><p class="muted" data-fcsay="${c.kind}" style="margin:2px 0 6px">${say}</p>${c.kind==='own'?`<div class="fld"><label>False ceiling height (mm)<input type="number" data-f="fc" value="${r1(c.h)}" step="50" min="${FC_DEF.min}" max="${r1(sof)}"></label><span></span></div>`:''}
    <div class="row">${c.kind==='own'?'':'<button class="btn sm" type="button" data-fc="add">Add false ceiling</button>'}${c.kind==='own'?'<button class="btn sm" type="button" data-fc="remove">Remove false ceiling</button>':c.kind==='floor'?'<button class="btn sm" type="button" data-fc="remove">Open ceiling</button>':''}${c.kind==='floor'?'':'<button class="btn sm" type="button" data-fc="follow">Use the floor\'s ceiling</button>'}</div>
    ${c.kind==='own'?(()=>{const L=fcRoomSvc(o),thr=L.filter(x=>x.bot<c.h-0.5&&x.top>c.h+0.5),bel=L.filter(x=>x.top<=c.h+0.5),nm=a=>[...new Set(a.map(x=>x.name))].map(esc).join(', ');return(thr.length?`<p class="muted" data-fcthrough="${thr.length}" style="margin-top:6px">Pass through this ceiling: ${nm(thr)}.</p>`:'')+(bel.length?`<p class="muted" data-fcbelow="${bel.length}" style="margin-top:6px">Below this ceiling: ${nm(bel)}.</p>`:'')+(L.length&&!thr.length&&!bel.length?`<p class="muted" data-fcabove="${L.length}" style="margin-top:6px">Every service in this room is above this ceiling.</p>`:'')})():''}
    <p class="muted" style="margin-top:6px">Ceiling lights, speakers and panels hang from the room's ceiling. Services stay under the slab soffit${c.kind==='own'?', above this ceiling unless they are set lower. Push/Pull moves it':''}.</p>`}
$('#p-sel').addEventListener('click',e=>{const b=e.target.closest('[data-fc]');if(!b)return;const a=b.dataset.fc;if(a==='add')fcAdd();else if(a==='remove')fcRemove();else if(a==='follow')fcFollow()});
/* ---- Push/Pull: a false ceiling's height, between the lowest it can go and the soffit ---- */
function fcPP(o){const id=o.id;return{key:'fc:'+id,label:'False ceiling',get:()=>{const q=byId(id);return q?roomCeil(q).h:0},set:v=>{const q=byId(id);if(q)q.fc=fcClamp(v)},ids:[id]}}
/* ---- plan: a line under the room's name where the room differs from its floor ---- */
function fcPlanLabel(o,c,dy){if(o.fc==null)return'';const k=roomCeil(o);/* the ceiling the floor planner gave a small room beside a hall (469-hall-height.js) is written where the room is wide enough for it, and is in its Details */if(o.pl&&o.pts&&(b=>b.x1-b.x0<fs(10.5)*11)(bboxPts(o.pts)))return'';/* only what differs from the plan's own default is written */const t=k.kind==='own'?'False ceiling '+fmt(k.h):k.kind==='open'?(S.oc===1?'':'Open ceiling'):(S.oc===1?'Ceiling '+fmt(k.h):'');return t?`<text class="room-area fc-lbl" x="${c[0]}" y="${c[1]+dy}" font-size="${fs(10.5)}" text-anchor="middle">${t}</text>`:''}
/* ---- schedule: the area of false ceiling at each height (rooms that have their own) ---- */
function fcSched(){const g=new Map();S.objs.forEach(o=>{if(o.t!=='room'||!o.pts)return;const c=roomCeil(o);if(c.kind!=='own')return;const h=r1(c.h);if(!g.has(h))g.set(h,{h,rooms:0,area:0});const e=g.get(h);e.rooms++;e.area+=Math.abs(polyArea(o.pts))/1e6});return[...g.values()].sort((a,b)=>a.h-b.h)}
function fcSchedHTML(L){if(!L||!L.length)return'';return`<div class="sec">False ceilings</div><table class="sch"><thead><tr><th>Height above floor</th><th style="text-align:right">Rooms</th><th style="text-align:right">Area m²</th></tr></thead><tbody>${L.map(c=>`<tr><td>${fmt(c.h)} mm</td><td class="n">${c.rooms}</td><td class="n">${c.area.toFixed(2)}</td></tr>`).join('')}</tbody><tfoot><tr><td><b>Total</b></td><td class="n"><b>${L.reduce((a,c)=>a+c.rooms,0)}</b></td><td class="n"><b>${L.reduce((a,c)=>a+c.area,0).toFixed(2)}</b></td></tr></tfoot></table>`}
function fcSchedCSV(L,rows){if(!L||!L.length)return;rows.push([],['False ceilings'],['Height above floor mm','Rooms','Area m2']);L.forEach(c=>rows.push([c.h,c.rooms,c.area.toFixed(2)]))}
/* ---- 3D ---- */
const fcPath=(THREE,o,s)=>o.pts.map(p=>new THREE.Vector2(p[0]*s,-p[1]*s));
/* walking: the floor's ceiling is left out over a room that is open, or whose own ceiling is higher than it */
function fcHoles(sh,ceilH,sofH){const{THREE}=T3;S.objs.forEach(o=>{if(o.t!=='room'||!o.pts||o.pts.length<3)return;const c=roomCeil(o,ceilH,sofH);if(c.kind==='open'||(c.kind==='own'&&c.h>ceilH+1))sh.holes.push(new THREE.Path(fcPath(THREE,o,0.001)))})}
/* a room's own false ceiling as a plane at its height. Walking, it is solid, so it hides what is above it. Looking from outside it is see-through,
   as the 3D view shows rooms open from above; it carries the room's id for Push/Pull but is not something Select picks */
function fcModel(group,K,ceilH,sofH,sub){const{THREE,dark,s,stdMat}=K,walk=WALK.on&&!sub&&!bldView;let m0=null;
  S.objs.forEach(o=>{if(o.t!=='room'||o.court||!o.pts||o.pts.length<3)return;const c=roomCeil(o,ceilH,sofH);/* in a plan with open ceilings there is no ceiling over the whole floor, so a room on the floor's ceiling gets its own plane too */if(c.kind!=='own'&&!(c.kind==='floor'&&S.oc===1))return;
    if(!m0)m0=stdMat(walk?{color:new THREE.Color(dark?'#3a4048':'#f3f4f5').convertSRGBToLinear(),side:THREE.DoubleSide,roughness:1}:{color:new THREE.Color(dark?'#aeb6bf':'#8e99a5').convertSRGBToLinear(),side:THREE.DoubleSide,roughness:1,transparent:true,opacity:0.28,depthWrite:false});
    const g=new THREE.ShapeGeometry(new THREE.Shape(fcPath(THREE,o,s)));g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,m0);m.position.y=c.h*s;m.userData.noExport=true;m.userData.fcH=c.h;m.userData.fcKind=c.kind;if(!sub&&c.kind==='own')m.userData.fcRoom=o.id;group.add(m)})}
/* is a wall beside a room that is open to the soffit? a, b: its ends; t: its thickness. Such a wall is drawn up to the soffit (owner, 18 Dec 2026);
   a wall shared with a room that has a ceiling goes to the higher of the two, so it still closes the open room */
function fcWallOpen(a,b,t,ceilH,sofH){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)return false;const nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2,k=t/2+60;
  return[1,-1].some(sg=>{const r=roomAt(mx+nx*k*sg,my+ny*k*sg);return!!r&&roomCeil(r,ceilH,sofH).kind==='open'})}
/* plan style for the ceiling line (kept out of the first page) */
{const st=document.createElement('style');st.textContent='.fc-lbl{font-style:italic}';document.head.appendChild(st)}
