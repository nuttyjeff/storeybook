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
/* STARTING VALUES for a whole school. each: m2 of the whole building for a pupil, when the area is said and the pupils are not. least: under so many m2 no hall, canteen or library is added. floor: m2 of one floor before another storey is taken. hall: how many times the hall's area a floor needs, so that it goes in beside the stairs and corridors. long, deep: a floor so many times as long as deep, and no less deep than so many m, so that the classrooms stand in one row along the windows. door: m2 of the ground floor kept free of classrooms, so that the reception stands by the entrance */
const IV_SCHOOL={each:10,least:1500,floor:1600,hall:2.2,long:3.2,deep:18,door:100};
/* a whole school: its teachers' desks stand in staff rooms, not in one open office. Desks the person asked for by name stay as asked */
const IV_STAFFROOM=18;/* STARTING VALUE: desks in one staff room at the most */
function ivTeachers(d,find){if(!ivWholeSchool(d)||ivPartsNow(d))return;const o=find('Open office'),r=find('Staff room');if(!o||!r||o.src==='person'||o.asked||!(o.qty>0)||r.sv==='person'&&r.unit!=='people')return;const n=r.src==='person'&&r.qty>0?r.qty:Math.ceil(o.qty/IV_STAFFROOM);if(r.src==='person'&&!r.qty)return;if(r.sv!=='person')r.v=Math.ceil(o.qty/n);r.unit='people';r.qty=n;o.qty=0}
/* the rooms visitors come to stand on the ground floor by the entrance (zone, read by archLay in 468). Not in an office: its layouts stay as they are */
const IV_DOOR=/^(?:Reception|Waiting area|Guard room)$/;
function ivByDoor(d,n,L){if(d.kind==='office')return;L.forEach(o=>{if(!IV_DOOR.test(o.name)||o.per==='floor'||o.on)return;o.zone='front';if(n>1&&!o.floor&&o.qty===1)o.floor='L1'})}
