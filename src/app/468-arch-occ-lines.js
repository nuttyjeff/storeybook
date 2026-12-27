/* ================= the line of the table a room counts by (27 Dec 2026) =================
   Rules ARC-04 and ARC-48 (docs/rules/architecture.md), and the one place in the app where the name of a room is matched to them. Each entry: [the words, m2 a person, the rule, the row of the rule].
   A figure of 0 is a room that is not counted, null one that no rule in use has a figure for: it counts by the use of the building, or not at all. test/tools/occ-suite.mjs reads the rule file and
   stops the gate when a figure here and a figure there are not the same, or when a row there has no entry here. Whole words, never a part of one: a workshop is no shop and a second storey no store.
   How a name is read (occWords, occFind): "a and b", "a / b", "a with b" are two places in one room, and the one with more people counts. Of one place the last words say what it is: a training store
   is a store, a shop office an office. What comes after "for", "near", "to" or in brackets only says which. */
const OCC_LINES=[
  /* toilets, corridors, lobbies, locker rooms and pantries: ARC-48. Stairs, lifts, shafts, plant and refuse are the app's own reading, as before */
  [/\b(?:corridors?|passage(?:s|ways?)?|lobby|lobbies|toilets?|wash ?rooms?|wcs?|stair(?:s|cases?|ways?|wells?)?|lifts?|risers?|shafts?|plant|plant ?rooms?|m&e|ahus?|pump(?:s|sets?| ?rooms?)?|tanks?|electrical|comms|switch ?(?:board ?)?rooms?|lockers?|pantry|pantries|ablutions?|servers?|bins?|refuse|flexible spaces?)\b/g,0,'ARC-48','Toilets, corridors, lobbies, locker rooms and pantries'],
  [/\b(?:offices?|open plan|business cent(?:re|er)s?|co ?working(?: (?:space|area)s?)?|work ?(?:stations?|spaces?|places?|areas?|rooms?|zones?|bays?|points?|desks?)|work(?! ?shop)|duty officers?(?:'s|')?(?: room)?)\b/g,10,'ARC-04','office'],
  [/\b(?:(?!work|bishop)[a-z]*shops?|shopping|retail(?: stores?)?|(?:book|convenience|grocery) ?stores?)\b/g,5,'ARC-04','shop'],
  [/\brestaurants?\b/g,1.5,'ARC-04','restaurant'],
  [/\b(?:apartments?|maisonettes?|flats?(?! roof))\b/g,15,'ARC-48','Apartment or maisonette'],
  [/\b(?:class ?rooms?|tutorial(?: rooms?)?|training(?: rooms?)?)\b/g,1.5,'ARC-48','Classroom'],
  [/\b(?:meetings?|conferences?|seminars?|board ?rooms?|(?:discussion|huddle|briefing) rooms?)\b/g,1.5,'ARC-48','Conference, meeting and seminar room'],
  [/\b(?:consult(?:s|ing|ants?|ations?)?(?:'s|')?(?: (?:rooms?|offices?))?|doctors?(?:'s|')? rooms?)\b/g,5,'ARC-48','Consultant room'],
  [/\bexam(?:s|inations?)?\b/g,5,'ARC-48','Examination room'],
  [/\btreatments?\b/g,5,'ARC-48','Treatment room'],
  [/\bout ?patients?(?:'s|')? waiting\b/g,1.5,'ARC-48','Out-patient waiting area'],
  [/\bwaiting\b/g,3,'ARC-48','Waiting area'],
  [/\breceptions?\b/g,3,'ARC-48','Reception area'],
  [/\b(?:stores?|storage|store ?rooms?)\b/g,30,'ARC-48','General storage'],
  [/\b(?:car ?parks?|(?:car |vehicle )?parking|vehicle parks?)\b/g,30,'ARC-48','Car parking area'],
  [/\b(?:(?:super|hyper|mini) ?(?:markets?|marts?)|department(?:al)? stores?)\b/g,5,'ARC-48','Supermarket and department store'],
  [/\b(?:canteens?|cafeterias?|cafes?|coffee ?(?:shops?|houses?))\b/g,1.5,'ARC-48','Canteen and cafeteria'],
  [/\bfast ?food(?: (?:outlets?|restaurants?|shops?|stores?|cafes?|canteens?|counters?))?\b/g,1,'ARC-48','Fast food outlet'],
  [/\bgym(?:s|nasiums?|nasia)?\b/g,3.5,'ARC-48','Gymnasium'],
  [/\b(?:dorms?|dormitory|dormitories|bunks?|bunk ?rooms?|barrack(?:s|'s)?(?: ?rooms?)?)\b/g,4.2,'ARC-48','Dormitory'],
  [/\blectures?\b/g,1.5,'ARC-48','Lecture room'],
  [/\b(?:staff offices?)\b/g,10,'ARC-48','Staff office'],
  [/\b(?:(?:director|manager)s?(?:'s|')?(?: (?:rooms?|offices?))?|cabins?)\b/g,15,'ARC-48','Director or manager room'],
  [/\b(?:drafting(?: (?:areas?|rooms?|offices?))?|drawing offices?)\b/g,5,'ARC-48','Drafting area'],
  /* no figure in the rules in use, and named here so that a word before them is not taken for the room: an electrical workshop, a gallery shop's showroom, a training laboratory. Serviced apartments are not settled (ARC-48, Caution), and water is not treated by a doctor */
  [/\b(?:work ?shops?|laborator(?:y|ies)|labs?|show ?rooms?|serviced apartments?|(?:water|sewage|waste|effluent) treatments?)\b/g,null,'','']];
/* the row that is counted for each room and not by area alone, by the kind of building: occSleep (468-arch-occ.js) */
const OCC_ROOMS=[['Student or staff hostel, staff quarters',15,2]];
/* a name in plain small letters: MeetingRoom2 and Café count as "meeting room 2" and "cafe". A hyphen inside a word is a space, one between words parts them */
const occWords=n=>String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u2018\u2019]/g,"'").replace(/([a-z])([A-Z])/g,'$1 $2').replace(/([a-z])(\d)/gi,'$1 $2').replace(/(\d)([a-z])/gi,'$1 $2').toLowerCase().replace(/_/g,' ').replace(/\s[-\u2013\u2014|]\s|[\u2013\u2014|:]/g,' | ').replace(/-/g,' ').replace(/&/g,' & ').replace(/\bm\s*&\s*e\b/g,'m&e').replace(/\s+/g,' ').trim();
/* the line whose words end last, the longest of those that end together: undefined when there is none */
function occLast(t){let b=null;for(const L of OCC_LINES)for(const m of t.matchAll(L[0])){const s=m.index,e=s+m[0].length;if(!b||e>b.e||e===b.e&&s<b.s)b={L,s,e}}return b?b.L:undefined}
const OCC_AND=/ & |[\/,+;]| (?:and|or|with) /,OCC_WHICH=/ (?:for|near|by|beside|between|next to|to|from|serving|behind|opposite|outside|at|in|on) |[(\[]/;
/* the lines of a name: what it is called before it is said which one it is, and the whole of it when that gives none */
const occFind=t=>{const f=x=>x.split(OCC_AND).map(occLast).filter(Boolean),a=f(t.split(OCC_WHICH)[0]);return a.length?a:f(t)};
const OCC_READ=new Map();
/* [the entries of OCC_LINES a room of this name is counted by]. A name in parts ("Store - toilet") with a part that is not counted is not counted, as before */
function occRead(name){name=String(name||'');let v=OCC_READ.get(name);if(v)return v;const P=occWords(name).split(' | ').map(occFind).filter(a=>a.length);v=P.find(a=>a.every(L=>L[1]===0))||P.flat();
  /* the waiting area of out-patients, however it is said */if(/\bout ?patients?\b|\b(?:poly)?clinics?\b/.test(occWords(name)))v=v.map(L=>L[3]==='Waiting area'?OCC_OUT:L);if(OCC_READ.size>4000)OCC_READ.clear();OCC_READ.set(name,v);return v}
const OCC_OUT=OCC_LINES.find(L=>L[3]==='Out-patient waiting area');
/* a room that is not counted at all */
const occNone=name=>{const v=occRead(name);return v.length>0&&v.every(L=>L[1]===0)};
/* m2 a person of a room: a number, 0 when it is not counted, null when no rule in use has a figure. use: a word of ARCH_USE. A clinic is where out-patients go, so whoever waits there is one */
function occM2(name,use){const v=occRead(name),own=(ARCH_USE[use]||ARCH_USE.office).occ;if(!v.length)return own;const q=v.map(L=>L[1]===null||use==='hotel'&&L[3]==='Apartment or maisonette'?own:use==='clinic'&&L[3]==='Waiting area'?OCC_OUT[1]:L[1]),n=q.filter(x=>x>0);return n.length?Math.min(...n):q.includes(null)?null:0}
/* a room for a crowd by its figure: the two doors of ARC-11 are looked for there */
const occCrowd=(name,use)=>{const m=occM2(name,use);return m>0&&m<=1.5};
/* a workshop nobody is counted in, as the rules in use have no figure for one: said in the review (469), never in silence */
const occNoFigure=(name,use)=>/\bwork ?shops?\b/.test(occWords(name))&&occM2(name,use)===null;
/* ---- how names were read before 27 December 2026, by parts of words ---- only to tell, on a plan that was drawn before, what is new since then (occLate, archRoomWas) */
const OCC_WAS0=/corridor|passage|lobby|toilet|wash ?room|\bwc\b|stair|\blifts?\b|riser|shaft|plant|m&e|\bahu\b|\bpump|\btanks?\b|electrical|comms|switch ?room|locker|pantry|ablution|server|\bbin\b|refuse|flexible space/i,
  OCC_WAS=[[/meeting|conference|seminar|board ?room/i,1.5],[/class ?room|lecture|training/i,1.5],[/consult/i,5],[/exam|treatment/i,5],[/waiting/i,3],[/reception/i,3],[/stor(e|age)/i,30],[/canteen|cafe/i,1.5],[/restaurant/i,1.5],[/gym/i,3.5],[/dorm|bunk/i,4.2],[/shop|retail/i,5],[/director|manager|cabin/i,15],[/office|open plan|work/i,10]];
function occWas(name,m2,use){if(OCC_WAS0.test(name))return 0;const r=OCC_WAS.find(q=>q[0].test(name)),f=r?r[1]:(ARCH_USE[use]||ARCH_USE.office).occ;return f?Math.ceil(m2/f-1e-6):null}
