/* ================= how many people a room where somebody sleeps counts for (27 Dec 2026) =================
   Rule ARC-48 as SCDF's table stands since 1 March 2026, brought up to date with the owner's approval on 27 December 2026:
     a dormitory      4.2 m2 a person of its sleeping area AND its living area: a lounge on a floor with a dormitory counts. Barracks are counted so (the owner's decision)
     a hostel         for students or staff, and staff quarters: 2 to a room, or 15 m2 a person where that is more. Never fewer than the beds in it: a room for four holds four
   archOcc (468-arch-plan.js) takes the use as a word, or as what occAs gives: {use, live, hostel}. occAs looks at the other rooms of the floor and at what the building is called; it gives the
   word back where neither line applies, so every other floor counts as it did */
const OCC_LIVE=/\blounge\b|\bcommon ?room|\brecreation ?room|\btv ?room|\bday ?room|\bliving (?:room|area)/i,OCC_BED=/\b(?:bed ?room|student ?room|study ?bed ?room|sleeping room|resident(?:'?s)? room|(?:single|double|twin|triple|quad) room)\b/i,
  OCC_HOSTEL=/\b(?:students?|staff|nurses?|employees?)(?:'s|s'|')? (?:hostels?|quarters|halls? of residence|residences?|accommodation|housing)\b|\bhostels? for (?:the )?(?:[a-z]+ )?(?:students|staff|nurses|employees)\b|\bhalls? of residence\b/i,
  OCC_DORM=/\bbarracks?\b|\bbunk|\bworkers?'?s?'? dormitor|\bdormitor(?:y|ies) for (?:[a-z]+ )?workers/i;
const occSaid=t=>[t,S.name,S.brief&&S.brief.title].filter(Boolean).join(' '),occHostel=(use,said)=>(use==='hotel'||!use)&&OCC_HOSTEL.test(said||'')&&!OCC_DORM.test(said||''),
  occRoom=n=>OCC_BED.test(n||'')||slpKind(n||'')==='guest';
function occAs(use,names,said){const live=names.some(n=>slpKind(n||'')==='dorm'),hostel=occHostel(use,said);return live||hostel?{use,live,hostel}:use}
/* the persons, or null where the table's other lines go on */
function occSleep(name,m2,u){if(u.hostel&&occRoom(name)&&slpKind(name)!=='dorm')return Math.max(2,Math.ceil(m2/15-1e-6));return u.live&&OCC_LIVE.test(name)?Math.ceil(m2/4.2-1e-6):null}
/* a floor as the review has it: the same for all its rooms */
const OCC_FLOORS=new WeakMap();
function occFloor(f,use){let q=OCC_FLOORS.get(f);if(!q||q.use!==use){const a=S.bld&&S.bld.arch&&S.bld.arch.opts;q={use,as:occAs(use,(f.rooms||[]).map(r=>r.name||''),occSaid(a&&a.text))};OCC_FLOORS.set(f,q)}return q.as}
const occBeds=(f,r)=>{const o=(f.objs||[]).filter(o=>slpBeds(o)&&pointInPoly(o.x,o.y,r.pts));return o.reduce((a,q)=>a+slpBeds(q),0)};
/* the persons of a room and of a floor as they were counted before 27 December 2026 (occWas, 468-arch-occ-lines.js), for a plan that was not planned with the lines as they stand now; Infinity for one that was */
const occNewPlan=()=>!!(S.bld&&S.bld.arch&&S.bld.arch.lifts),
  occRoomWas=(f,r,use)=>{const nm=r.name||'',m2=Math.abs(polyArea(r.pts))/1e6,n=occWas(nm,m2,use),k=HALL_RE.test(nm)&&!OCC_WAS0.test(nm)?Math.max(hallAsked(nm),hallSeatsIn(f.objs,r)):0;return Math.max(n||0,k)},
  occLate=(f,use)=>occNewPlan()?Infinity:f.rooms.reduce((a,r)=>a+occRoomWas(f,r,use),0);
const OCC_SINCE='since 27 December 2026 each room counts by its own line of rule ARC-48. Nothing was redrawn.';
