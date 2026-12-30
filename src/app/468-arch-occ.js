/* ================= how many people a room where somebody sleeps counts for (27 Dec 2026) =================
   Rule ARC-48 as SCDF's table stands since 1 March 2026, brought up to date with the owner's approval on 27 December 2026:
     a dormitory      4.2 m2 a person of its sleeping area AND its living area: a lounge on a floor with a dormitory counts. Barracks are counted so (the owner's decision)
     a hostel         and a hotel (ARC-83, approved the same day): for students or staff, and staff quarters: 2 to a room, or 15 m2 a person where that is more. Never fewer than the beds in it: a room for four holds four
   archOcc (468-arch-plan.js) takes the use as a word, or as what occAs gives: {use, live, hostel}. occAs looks at the other rooms of the floor and at what the building is called; it gives the
   word back where neither line applies, so every other floor counts as it did */
const OCC_LIVE=/\blounge\b|\bcommon ?room|\brecreation ?room|\btv ?room|\bday ?room|\bliving (?:room|area)/i,OCC_BED=/\b(?:bed ?room|student ?room|study ?bed ?room|sleeping room|resident(?:'?s)? room|(?:single|double|twin|triple|quad) room)\b/i,
  OCC_HOSTEL=/\b(?:students?|staff|nurses?|employees?)(?:'s|s'|')? (?:hostels?|quarters|halls? of residence|residences?|accommodation|housing)\b|\bhostels? for (?:the )?(?:[a-z]+ )?(?:students|staff|nurses|employees)\b|\bhalls? of residence\b/i,
  OCC_DORM=/\bbarracks?\b|\bbunk|\bworkers?'?s?'? dormitor|\bdormitor(?:y|ies) for (?:[a-z]+ )?workers/i;
const occSaid=t=>[t,S.name,S.brief&&S.brief.title].filter(Boolean).join(' ');
/* a building of rooms to sleep in: hotels, boarding houses, serviced apartments (ARC-83) and hostels (ARC-48). Backpackers' (ARC-84) and capsule hotels (ARC-85) count at 3 m2, barracks and workers' dormitories at 4.2 */
const OCC_HOTEL=/\bhotels?\b|\bboarding houses?\b|\bserviced apartments?\b|\bguest ?houses?\b/i,OCC_BACK=/\bbackpack/i,OCC_CAPS=/\bcapsules?\b/i,occPack=t=>OCC_BACK.test(t||'')||OCC_CAPS.test(t||''),
  occHostel=(use,said)=>!OCC_DORM.test(said||'')&&!occPack(said)&&(use==='hotel'||!use&&(OCC_HOSTEL.test(said||'')||OCC_HOTEL.test(said||'')));
const occRoom=n=>OCC_BED.test(n||'')||slpKind(n||'')==='guest'||/\b(?:guest|hotel|deluxe|superior|standard|family) ?rooms?\b|\bsuites?\b|\bapartments?\b|\bstudios?\b(?! ?office)/i.test(n||'')&&!/\btoilet|\bbath|\blobby|\bcorridor|\bstor(?:e|age)\b|\bdesign\b|\bdance\b/i.test(n||'');
/* a floor of homes: a kitchen and a living room with bedrooms, or a building named as flats */
const occHome=(names,said)=>{const has=re=>names.some(n=>re.test(n||''));return has(/\bbed ?rooms?\b/i)&&has(/\bliving\b/i)&&has(/\bkitchen/i)||sprHomes(said||'')};
/* what counts besides the name: null-prototype flags, only those that are so. names: the rooms of the floor; said: what the building is called; all: the rooms of the whole building, where they are known */
function occAs(use,names,said,all){const t=String(said||''),A=all||names,pack=(use==='hotel'||!use)&&occPack(t),barr=use==='hotel'&&OCC_DORM.test(t),live=!pack&&(barr||names.some(n=>slpKind(n||'')==='dorm')||use==='hotel'&&A.some(n=>slpKind(n||'')==='dorm')),home=use!=='hotel'&&occHome(names,t),re=x=>x.test(t),
    f={live,hostel:!home&&occHostel(use,t),pack,barr,home,homes:home||re(/\bcondo/i)||re(/\bclub ?house\b/i)&&re(/\bresidential|\bapartments?|\bflats\b/i),camp:re(/\bmilitary|\bcamps?\b|\barmy\b|armed forces|\bbarracks?\b|\bbase\b/i),mph:use==='school'&&A.some(n=>/multi[ -]?purpose|\b(?:school|assembly) hall\b/i.test(n||'')),hosp:re(/\bhospitals?\b|\bnursing (?:home|care)/i),supervised:re(/\bsupervisory care/i),station:re(/\bstation\b|\bterminal\b|\bairport\b/i),theatre:re(/\btheat(?:re|er)|\bcinema|\bconcert hall|\bauditorium/i)||names.some(n=>/\btheat(?:re|er)|\bcinema|\bconcert hall|\bauditorium/i.test(n||'')),fixed:re(/\bfixed (?:individual )?seat/i)};
  const on=Object.keys(f).filter(k=>f[k]);return on.length?Object.assign({use},Object.fromEntries(on.map(k=>[k,true]))):use}
/* the persons, or null where the table's other lines go on */
function occSleep(name,m2,u){const n=f=>Math.ceil(m2/f-1e-6),dorm=slpKind(name)==='dorm';if(u.pack&&(dorm||occRoom(name)))return n(OCC_PACK);if(u.barr&&!dorm&&occRoom(name))return n(4.2);if(u.hostel&&!dorm&&occRoom(name))return Math.max(OCC_ROOMS[0][2],n(OCC_ROOMS[0][1]));return u.live&&OCC_LIVE.test(name)&&!/karaoke/i.test(name)?n(4.2):null}
/* a room to sleep in that holds at least as many as it has beds */const occBedded=(name,u)=>!!(u&&(u.hostel||u.pack||u.barr)&&(occRoom(name)||u.pack&&slpKind(name)==='dorm'));
/* a floor as the review has it: the same for all its rooms */
const OCC_FLOORS=new WeakMap();
function occFloor(f,use){let q=OCC_FLOORS.get(f);if(!q||q.use!==use){const a=S.bld&&S.bld.arch&&S.bld.arch.opts;q={use,as:occAs(use,(f.rooms||[]).map(r=>r.name||''),occSaid(a&&a.text),use==='school'||use==='hotel'?archFloorSet().flatMap(g=>g.rooms.map(r=>r.name||'')):null)};OCC_FLOORS.set(f,q)}return q.as}
const occBeds=(f,r)=>{const o=(f.objs||[]).filter(o=>slpBeds(o)&&pointInPoly(o.x,o.y,r.pts));return o.reduce((a,q)=>a+slpBeds(q),0)};
/* the persons of a room and of a floor as they were counted before 27 December 2026 (occWas, 468-arch-occ-lines.js), for a plan that was not planned with the lines as they stand now; Infinity for one that was */
const occNewPlan=()=>!!(S.bld&&(S.bld.arch&&S.bld.arch.lifts||S.bld.kitv)),
  occRoomWas=(f,r,use)=>{const nm=r.name||'',m2=Math.abs(polyArea(r.pts))/1e6,n=occWas(nm,m2,use),k=HALL_RE.test(nm)&&!OCC_WAS0.test(nm)?Math.max(hallAsked(nm),hallSeatsIn(f.objs,r)):0;return Math.max(n||0,k)},
  occLate=(f,use)=>occNewPlan()?Infinity:f.rooms.reduce((a,r)=>a+occRoomWas(f,r,use),0);
const OCC_SINCE='since 27 December 2026 each room counts by its own line of rules ARC-48 and ARC-83 to ARC-96. Nothing was redrawn.';
