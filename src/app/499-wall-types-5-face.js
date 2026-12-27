/* ================= wall types, 5: what an outside wall shows (27 Dec 2026) =================
   An armoury was given concrete walls, and the answer said "Concrete on 4 wall sides"; but the floor had a glass facade of its own, which is what stands in front of them, and the AI told the
   person that there was no glass. A facade belongs to a room, else to the floor, else to the building. So whoever sets a type on an outside wall is told what shows there, and with "face":true the
   part of the facade in front of the room (or, for scope outside, of the floor) becomes the nearest one there is.
     wfAt(l, r)   the facade that shows in front of a room on a floor        wfOut(objs, r)   the outside sides of a room        WF_LIKE   the facade for a type of wall */
const WF_LIKE={brick:'brick',conc:'precast',glass:'glass',block:'render',dry:'render'};
const wfName=k=>(FACADES.find(f=>f[0]===k)||['','plain render'])[1].toLowerCase(),wfAt=(l,r)=>r&&FACADES.some(f=>f[0]===r.facade)?r.facade:facadeAt(S.bld,l),wfGlass=k=>/^(?:glass|fins|bands)$/.test(k);
const wfOut=(objs,r)=>{const pl=objs.filter(q=>q.t==='room'&&!q.court&&q.pts&&q.pts.length>2).map(q=>q.pts);return wtSidesOf(r).filter(q=>q.L>1&&runIsOutside({a:q.a,b:q.b,L:q.L,t:Math.max(+P.wall||0,60)},pl))};
/* is there a wall behind this facade that a person sees? */
const wfHides=(f,k)=>wfGlass(f)&&k!=='glass'||!wfGlass(f)&&k==='glass';
/* after wall_type: [{floor, room, facade}] of the outside walls that show something else, or the facade changed. on: names of floors. rooms: null for every room of those floors */
function wfAfter(on,rooms,k,face,all){const nm=levelNames(S.bld),hid=[],put=[];S.bld.levels.forEach(l=>{if(!on.includes(nm[l.id]))return;const O=l.id===S.bld.active?S.objs:floorObjsOf(S,l.id)||[],like=WF_LIKE[k];if(face&&all){if(l.facade!==like){l.facade=like;delete l.fcol;put.push([nm[l.id],'']);}O.forEach(r=>{if(r.t==='room'&&r.facade){delete r.facade;delete r.fcol}});return}
    O.filter(r=>r.t==='room'&&!r.court&&!r.nowall&&(!rooms||rooms.includes(r.name))).forEach(r=>{if(!wfOut(O,r).length)return;const f=wfAt(l,r);if(face){if(f===like)return;r.facade=like;delete r.fcol;put.push([nm[l.id],r.name])}else if(wfHides(f,k))hid.push([nm[l.id],r.name,f])})});return{hid,put}}
