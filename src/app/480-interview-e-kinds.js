/* ================= the interview for a new building: the rooms a kind of building starts from when nobody names them (25 Dec 2026) =================
   One table for the kinds that had none. Every room, number and size here is a STARTING VALUE and no rule: each is marked as assumed in the brief, with Change beside it.
   A row: [the room, how many, its size]. A number or a size may be worked out from the people: f(n) with n the pupils, patients or people. The unit of a size is the one of
   IV_ROW (480-interview-e-rooms.js). A room with 0 stands under "More rooms" on the card and is not drawn. */
const ivTo=(v,k,lo,hi)=>Math.max(lo,Math.min(hi,Math.ceil(v/k)*k));
const IV_KIND_ROWS={
 /* a whole school beside its classrooms, offices and staff room. A third of the pupils eat, or are in the hall, at one time */
 school:[['Multi-purpose hall',1,n=>ivTo(n/3,10,60,300)],['Dining hall',1,n=>ivTo(n/3,10,30,400)],['Kitchen',1,n=>ivTo(n/3*0.375,5,15,150)],['Library',1,n=>ivTo(n/6,10,60,150)],['Activity room',n=>n>300?2:1,25],['Medical room',1,12],['Reception',1,20]]};
function ivKindRows(d,key,add){const n=key==='school'?ivGet(d,'students').v:0;IV_KIND_ROWS[key].forEach(([name,q,v])=>add(name,typeof q==='function'?q(n):q,typeof v==='function'?v(n):v))}
/* a primary or a secondary school, a school with no other word: the whole school, and not one block of classrooms, a tuition centre or a school of music. Where an area is said that is too small for it, the classrooms and offices alone */
const IV_NOSCHOOL=/\b(?:music|art|arts|dance|ballet|language|driving|cooking|culinary|nursing|nursery|pre|flying|diving|swimming|training|tuition|business|beauty|design|coding)[ -]?schools?\b|\bschool (?:block|unit)\b|\bschool of (?!about\b|around\b|\d)|\b(?:kindergarten|preschool|tuition|training cent(?:re|er)|childcare)\b/;
function ivWholeSchool(d){if('whole' in d.memo)return d.memo.whole;const A=ivAreaSaid(d),n=typeof d.ans.students==='number'?d.ans.students:d.sd.students||(ivRowSaid(d,'Classroom')||0)*(d.sd.klass||IV_START.klass);return d.memo.whole=d.kind==='school'&&/\bschools?\b/.test(d.sd.s)&&!IV_NOSCHOOL.test(d.sd.s)&&(!A||A>=Math.max(IV_SCHOOL.least,n*IV_SCHOOL.each*0.8))}
/* STARTING VALUES for a whole school. each: m2 of the whole building for a pupil, when the area is said and the pupils are not. least: under so many m2 no hall, canteen or library is added. floor: m2 of one floor before another storey is taken. hall: how many times the hall's area a floor needs, so that it goes in beside the stairs and corridors. long, deep: a floor so many times as long as deep, and no less deep than so many m, so that the classrooms stand in one row along the windows */
const IV_SCHOOL={each:10,least:1500,floor:1600,hall:2.2,long:3.2,deep:18};
/* a whole school: its teachers' desks stand in staff rooms, not in one open office. Desks the person asked for by name stay as asked */
const IV_STAFFROOM=18;/* STARTING VALUE: desks in one staff room at the most */
function ivTeachers(d,find){if(!ivWholeSchool(d)||ivPartsNow(d))return;const o=find('Open office'),r=find('Staff room');if(!o||!r||o.src==='person'||o.asked||!(o.qty>0)||r.sv==='person'&&r.unit!=='people')return;const n=r.src==='person'&&r.qty>0?r.qty:Math.ceil(o.qty/IV_STAFFROOM);if(r.src==='person'&&!r.qty)return;if(r.sv!=='person')r.v=Math.ceil(o.qty/n);r.unit='people';r.qty=n;o.qty=0}
/* the rooms visitors come to stand on the ground floor by the entrance (zone, read by archLay in 468). Not in an office: its layouts stay as they are */
const IV_DOOR=/^(?:Reception|Waiting area|Guard room)$/;
function ivByDoor(d,n,L){if(d.kind==='office')return;L.forEach(o=>{if(!IV_DOOR.test(o.name)||o.per==='floor'||o.on)return;o.zone='front';if(n>1&&!o.floor&&o.qty===1)o.floor='L1'})}
/* a shop by its area: [from this many m2, the share of the store, its least and its most]. The sales area takes the rest of the floor */
const IV_SHOP={store:0.1,superStore:0.18,least:10,most:300,floor:2000,staff:150/* m2 from which it has an office and a staff room */};
function ivShopRows(d,A,sup,add){const big=A>=IV_SHOP.staff?1:0;add('Store',1,ivTo(A*(sup?IV_SHOP.superStore:IV_SHOP.store),5,IV_SHOP.least,IV_SHOP.most));if(sup)add('Cold store',1,ivTo(A*0.03,5,10,60));add('Closed office',big,10);add('Staff room',big,A>=600?20:12)}
/* a laboratory: benches in rooms for so many people, a desk for each to write at, and the rooms round them. No rule of a laboratory is in use: what goes on in it decides the fire and air rules, and those are to be checked */
const IV_LABS={people:8,m2:60,desks:8/* the most in one write-up room, where each has a desk away from the benches */};
function ivLabRows(d,W,add){const n=Math.max(1,Math.ceil(W/IV_LABS.people)),big=W>=10?1:0;add('Laboratory',n,IV_LABS.m2,{unit:'m2'});add('Equipment room',big);add('Chemical store',1);{const q=Math.ceil(W/IV_LABS.desks);add('Write-up room',q,Math.ceil(W/q))}add('Closed office',Math.max(big,Math.round(W/IV_START.perOffice)));add('Open office',0);add('Meeting room',1);add('Reception',big,15);add('Locker room',1,W>20?20:12);add('Pantry',1,W>20?20:12);add('Store',1);add('Library',0)}
/* a hospital is not planned: the clinic chosen in its place starts with more of what a hospital's outpatients see */
function ivHospRows(L,add){const t=L.find(r=>r.name==='Treatment room');if(t)t.qty=2;const p=L.find(r=>r.name==='Pharmacy');if(p)p.qty=1;const c=L.find(r=>r.name==='Closed office');if(c)c.qty=1;add('X-ray room',1);add('Laboratory',1,20,{unit:'m2'})}
