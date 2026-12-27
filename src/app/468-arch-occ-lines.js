/* ================= the line of the table a room counts by (27 Dec 2026) =================
   Rules ARC-04, ARC-48 and ARC-83 to ARC-96 (docs/rules/architecture.md), and the one place in the app where the name of a room is matched to them. Each entry: [the words, m2 a person, the rule, the row of the rule].
   A figure of 0 is a room that is not counted, null one that no rule in use has a figure for: it counts by the use of the building, or not at all. test/tools/occ-suite.mjs reads the rule file and
   stops the gate when a figure here and a figure there are not the same, or when a row there has no entry here. Whole words, never a part of one: a workshop is no shop and a second storey no store.
   How a name is read (occWords, occFind): "a and b", "a / b", "a with b" are two places in one room, and the one with more people counts. Of one place the last words say what it is: a training store
   is a store, a shop office an office. What comes after "for", "near", "to" or in brackets only says which. */
const OCC_LINES=[
  /* toilets, corridors, lobbies, locker rooms and pantries: ARC-48. Stairs, lifts, shafts, electrical and comms rooms and refuse are the app's own reading, as before */
  [/\b(?:corridors?|passage(?:s|ways?)?|lobby|lobbies|toilets?|wash ?rooms?|wcs?|stair(?:s|cases?|ways?|wells?)?|lifts?|risers?|shafts?|electrical|comms|switch ?(?:board ?)?rooms?|lockers?|pantry|pantries|ablutions?|bins?|refuse|flexible spaces?)\b/g,0,'ARC-48','Toilets, corridors, lobbies, locker rooms and pantries'],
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
  /* ---- approved by the owner on 27 December 2026, late (ARC-86 to ARC-96) ---- a figure may be a function of where the room is: c as occAs gives it (468-arch-occ.js), with the use as c.use; {room: n} is n people a room */
  [/\blounges?\b/g,2.5,'ARC-86','Lounge'],
  [/\b(?:staff|visitors?)(?:'s|')? lounges?\b/g,3,'ARC-86','Staff lounge; visitors lounge'],
  [/\b(?:common|recreation|hobby|games|club|society) ?rooms?\b/g,1.5,'ARC-86','Common room, recreation room, hobby room, indoor games room, club room, society room'],
  [/\b(?:billiards?|snooker|pool table) ?rooms?\b/g,5,'ARC-86','Billiards room'],
  [/\b(?:function (?:rooms?|halls?)|ball ?rooms?|banquet(?:ing)?(?: (?:halls?|rooms?))?|event (?:halls?|spaces?|rooms?)|promotion areas?|expositions?|trade fairs?|exhibitions?(?: (?:halls?|areas?|rooms?|spaces?))?|convention halls?)\b/g,1.5,'ARC-87','Function room, ball room, promotion area, exposition/ trade fair area'],
  [/\b(?:auditoriums?|auditoria|theat(?:re|er)s?|cinemas?)\b/g,1.5,'ARC-87','Auditorium/ theatre, with individual fixed seating'],
  [/\b(?:multi ?purpose (?:halls?|rooms?)|(?:school|town|assembly|community) halls?)\b/g,c=>c.use==='school'?1:1.5,'ARC-87','Multi-purpose hall/ room, others'],
  [/\b(?:prayer (?:halls?|rooms?)|worship halls?|crematori(?:um|a)|grand ?stands?|seating areas?|orchestr(?:a|al) pits?)\b/g,1.5,'ARC-87','Prayer hall, crematoria, grandstand/ seating area, orchestral pit'],
  [/\bpre ?function(?: (?:rooms?|areas?|lobby))?\b/g,0,'ARC-87','Pre-function room'],
  [/\b(?:back ?stage|stages?)\b/g,c=>c.use==='school'?3:c.theatre?0:null,'ARC-87','Stage, front/ back: schools, colleges'],
  [/\b(?:projection|lighting control|(?:av|audio ?visual) control) ?rooms?\b/g,5,'ARC-87','Projection, lighting control and audio visual control rooms'],
  [/\b(?:av|audio ?visual) (?:areas?|rooms?)\b/g,3,'ARC-87','Audio visual area'],
  /* not the bar of a building, as in admin bar or bar west */[/^bars?\b(?! (?:east|west|north|south|front|back|end|[a-d]\b))|\b(?:(?:wine|cocktail|hotel|restaurant|lounge|pool|sports?|roof ?top|sky|public|lobby|cafe) bars?|pubs?|discos?|discotheques?)\b/g,1,'ARC-88','Bar/ pub; discotheque'],
  [/\b(?:night ?clubs?|karaoke(?: (?:lounges?|rooms?|bars?))?)\b/g,1.5,'ARC-88','Night club; karaoke lounge'],
  [/\b(?:refreshments?(?: areas?)?|(?:snack|coffee|juice|salad) bars?|hawker(?: cent(?:re|er)s?)?|food courts?|dining(?: (?:halls?|rooms?|areas?))?|mess(?: ?halls?| ?rooms?)?|cook ?houses?)\b/g,1.5,'ARC-88','Refreshment area; snack bar; hawker centre; other dining areas'],
  [/\bbowling(?: (?:alleys?|cent(?:re|er)s?))?\b/g,1,'ARC-88','Bowling alley'],
  [/\bamusement (?:parks?|cent(?:re|er)s?)\b/g,1,'ARC-88','Amusement park'],
  [/\b(?:kitchens?|service areas?|house ?keeping)\b/g,10,'ARC-89','Kitchen/ service area; service area; housekeeping'],
  [/\b(?:laundr(?:y|ies) machines?|machine laundr(?:y|ies))\b/g,15,'ARC-89','Laundry, with machine operation'],
  [/\blaundr(?:y|ies)(?: rooms?)?\b/g,10,'ARC-89','Laundry, others'],
  [/\b(?:(?:filing|file) (?:rooms?|stores?)|filing|(?:print(?:ing)?|copy|photocopy(?:ing)?)(?: (?:rooms?|areas?|and copy))?|ticket(?:ing)? offices?)\b/g,10,'ARC-89','Filing room/ store; machine/ printing room; ticketing office'],
  [/\b(?:archives?|(?:library |book )?stacks?(?: (?:areas?|rooms?))?)\b/g,10,'ARC-89','Archive or library, stack area'],
  [/\b(?:librar(?:y|ies)|reading (?:rooms?|areas?))\b/g,5,'ARC-89','Archive or library, reading area; reading room'],
  [/\b(?:strong ?rooms?|deposit rooms?|goods stor(?:es?|age)|book stor(?:es?|age)|ware ?houses?|godowns?)\b/g,30,'ARC-89','Deposit/strong room; goods storage; book storage'],
  [/\bproduction(?: (?:areas?|floors?|halls?|rooms?|spaces?))?\b/g,10,'ARC-90','Production area'],
  [/\b(?:packing(?: (?:areas?|rooms?|halls?))?|distribution (?:areas?|cent(?:re|er)s?|halls?))\b/g,10,'ARC-90','Packing/ distribution area'],
  [/\bwork ?shops?\b/g,c=>c.camp||!/^(?:industrial|office|shop)$/.test(c.use)?5:10,'ARC-90','Workshop, industrial'],
  [/\b(?:laborator(?:y|ies)|labs?)\b/g,c=>c.use==='clinic'?20:5,'ARC-90','Laboratory, schools and others'],
  [/\b(?:un)?loading (?:bays?|areas?|docks?)\b/g,{room:4},'ARC-90','Loading/ unloading area'],
  [/\b(?:plant(?: ?rooms?)?|m&e(?: rooms?)?|ahus?(?: rooms?)?|pump(?:s|sets?)?(?: ?rooms?)?|tanks?(?: ?rooms?)?|chillers?(?: rooms?)?|servers?(?: rooms?)?|data (?:cent(?:re|er)s?|halls?|rooms?))\b/g,30,'ARC-91','Mechanical plant room; server room'],
  [/\bcomputer rooms?\b/g,5,'ARC-91','Computer room'],
  [/\b(?:wards?|sick bays?|patients?(?:'s|')? rooms?)\b/g,10,'ARC-92','Patient accommodation, room or ward'],
  [/\b(?:intensive care(?: units?)?|icu)\b/g,20,'ARC-92','Patient accommodation, intensive care'],
  [/\boperat(?:ion|ing) (?:theat(?:re|er)s?|rooms?)\b/g,7.5,'ARC-92','Operation theatre'],
  [/\b(?:nurs(?:e|es|ing)(?:'s|')? stations?|(?:physio)?therapy(?: (?:cent(?:re|er)s?|rooms?|areas?))?)\b/g,10,'ARC-92','Nursing station; therapy centre'],
  [/\b(?:pharmac(?:y|ies)|dispensar(?:y|ies))(?: staff)?\b/g,10,'ARC-92','Pharmacy, staff area'],
  [/\b(?:pharmacy|dispensary) (?:public )?waiting(?: areas?)?\b/g,2,'ARC-92','Pharmacy, public waiting area'],
  [/\b(?:mortuary|mortuaries)\b/g,30,'ARC-92','Mortuary'],
  [/\bsurgical viewing(?: galler(?:y|ies))?\b/g,3,'ARC-92','Gallery, surgical viewing'],
  [/\b(?:areas? of refuge|refuge areas?)\b/g,c=>c.use!=='clinic'?null:c.supervised?0.56:c.hosp?2.8:1.4,'ARC-92','Area of refuge, hospital and nursing care facility'],
  [/\b(?:fitness|health clubs?|spas?|dance studios?)(?: (?:clubs?|cent(?:re|er)s?|rooms?))?\b/g,5,'ARC-93','Fitness club/ centre; health club/ centre; spa; dance studio'],
  [/\b(?:multi ?purpose )?(?:indoor )?sports? (?:halls?|cent(?:re|er)s?)\b/g,c=>c.use==='school'&&!c.mph?1:3,'ARC-93','Indoor sport hall, others; multi-purpose sports hall; training area of a sports or swimming complex or stadium'],
  [/\bsquash(?: courts?)?\b/g,{room:2},'ARC-93','Squash court'],
  [/\b(?:(?:swimming|lap) pools?|pools?)(?! table)\b/g,c=>c.homes?5:c.use==='public'?2.5:null,'ARC-93','Swimming pool, condominium/ apartment'],
  [/\b(?:swimming )?pool ?(?:side )?decks?\b/g,c=>c.use==='public'&&!c.homes?5:10,'ARC-93','Swimming pool deck, condominium, hotel, private club, serviced apartment'],
  [/\b(?:skating|ice) rinks?\b/g,3,'ARC-93','Skating rink: rink area'],
  [/\bspectators?(?: (?:areas?|seating))?\b/g,1.5,'ARC-93','Skating rink: spectator area'],
  [/\b(?:child(?:ren)?(?:'s)? )?play ?grounds?\b/g,5,'ARC-93','Children playground'],
  [/\b(?:show ?rooms?|bazaars?|design studios?)\b/g,5,'ARC-94','Showroom; bazaar; design studio'],
  [/\b(?:banking halls?|detention(?: rooms?)?)\b/g,3,'ARC-94','Banking hall; detention room'],
  [/\btrading (?:floors?|rooms?)\b/g,2,'ARC-94','Trading floor'],
  [/\bgaller(?:y|ies)\b/g,2.5,'ARC-94','Gallery, exhibits'],
  [/\b(?:choir|prayer|seating|trading|viewing) galler(?:y|ies)\b/g,1.5,'ARC-94','Gallery, choir, prayer, seating, trading or viewing'],
  [/\b(?:atriums?|atria|concourses?)(?: floors?)?\b/g,3,'ARC-95','Atrium floor; concourse'],
  [/\b(?:foyers?|(?:arrivals?|departures?)(?: (?:halls?|areas?|lounges?))?)\b/g,c=>c.station?1.5:null,'ARC-95','Foyer, passenger arrival/ departure areas of a bus, airport or ferry terminal or station'],
  [/\broof (?:gardens?|terraces?)\b/g,c=>c.homes?0:1.5,'ARC-95','Roof garden/ roof terrace, public: other areas'],
  [/\broof (?:gardens?|terraces?) (?:health|exercise) corners?\b/g,5,'ARC-95','... health/ exercise corner'],
  [/\bjogging tracks?\b/g,3,'ARC-95','... jogging track or foot path up to 3 m wide'],
  [/\broof\b(?! (?:garden|terrace|plant))/g,0,'ARC-95','Roof'],
  [/\b(?:link ?ways?|link bridges?)\b/g,5,'ARC-95','Pedestrian linkway, building to building'],
  [/\bshopping link ?ways?\b/g,2,'ARC-95','Pedestrian linkway, with commercial activities'],
  [/\bstation link ?ways?\b/g,3.5,'ARC-95','Pedestrian linkway, building to station'],
  [/\b(?:bath ?rooms?|showers?(?: rooms?)?|changing(?: rooms?)?|restrooms?|(?:sick|first aid) rooms?)\b/g,0,'ARC-96','bath rooms, changing rooms, restrooms and sick rooms'],
  /* no figure, and named here so that a word before them is not taken for the room. Serviced apartments go by the room (ARC-83, occSleep), and water is not treated by a doctor */
  [/\b(?:serviced apartments?|(?:water|sewage|waste|effluent) treatments?)\b/g,null,'','']];
/* rows of the rules that one entry above covers with another figure, by where the room is: the row, its figure, a name and the place. occ-suite.mjs reads them against the file as it does the entries */
const OCC_ALSO=[['Multi-purpose hall/ room, school or college',1,'School hall',{use:'school'}],['Workshop, institutional',5,'Workshop',{use:'school'}],['Laboratory, healthcare occupancy',20,'Laboratory',{use:'clinic'}],
  ['Area of refuge, ambulatory care facility and custodian care facility',1.4,'Area of refuge',{use:'clinic'}],['Area of refuge, supervisory care facility',0.56,'Area of refuge',{use:'clinic',supervised:1}],
  ['Indoor sport hall, school with multi-purpose hall',3,'Sports hall',{use:'school',mph:1}],['Indoor sport hall, school without multi-purpose hall',1,'Sports hall',{use:'school'}],
  ['Swimming pool, public sports complex or public swimming complex',2.5,'Swimming pool',{use:'public'}],['Swimming pool deck, public sports complex or public swimming complex',5,'Swimming pool deck',{use:'public'}]];
/* the row that is counted for each room and not by area alone, by the kind of building: occSleep (468-arch-occ.js) */
const OCC_ROOMS=[['Student or staff hostel, staff quarters',15,2]],OCC_PACK=3;
/* a name in plain small letters: MeetingRoom2 and Café count as "meeting room 2" and "cafe". A hyphen inside a word is a space, one between words parts them */
const occWords=n=>String(n||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[\u2018\u2019]/g,"'").replace(/([a-z])([A-Z])/g,'$1 $2').replace(/([a-z])(\d)/gi,'$1 $2').replace(/(\d)([a-z])/gi,'$1 $2').toLowerCase().replace(/_/g,' ').replace(/\s[-\u2013\u2014|]\s|[\u2013\u2014|:]/g,' | ').replace(/-/g,' ').replace(/&/g,' & ').replace(/\bm\s*&\s*e\b/g,'m&e').replace(/\s+/g,' ').trim();
/* the line whose words end last, the longest of those that end together: undefined when there is none */
function occLast(t){let b=null;for(const L of OCC_LINES)for(const m of t.matchAll(L[0])){const s=m.index,e=s+m[0].length;if(!b||e>b.e||e===b.e&&s<b.s)b={L,s,e}}return b?b.L:undefined}
const OCC_AND=/ & |[\/,+;]| (?:and|or|with) /,OCC_WHICH=/ (?:for|near|by|beside|between|next to|to|from|serving|behind|opposite|outside|at|in|on) |[(\[]/;
/* the lines of a name: what it is called before it is said which one it is, and the whole of it when that gives none */
const occFind=t=>{const f=x=>x.split(OCC_AND).map(p=>occLast(p.trim())).filter(Boolean),a=f(t.split(OCC_WHICH)[0]);return a.length?a:f(t)};
const OCC_READ=new Map();
/* [the entries of OCC_LINES a room of this name is counted by]. A name in parts ("Store - toilet") with a part that is not counted is not counted, as before */
function occRead(name){name=String(name||'');let v=OCC_READ.get(name);if(v)return v;const P=occWords(name).split(' | ').map(occFind).filter(a=>a.length);v=P.find(a=>a.every(L=>L[1]===0))||P.flat();
  /* the waiting area of out-patients, however it is said */const w=occWords(name),row=t=>OCC_LINES.find(L=>L[3]===t);/* a linkway with shops, or to a station */if(/\blink (?:ways?|bridges?)\b|\blinkways?\b/.test(w)&&v.some(L=>/^Pedestrian/.test(L[3]))){if(/\b(?:shops?|retail|commercial)\b/.test(w))v=[row('Pedestrian linkway, with commercial activities')];else if(/\b(?:station|mrt)\b/.test(w))v=[row('Pedestrian linkway, building to station')]}
  if(/\bout ?patients?\b|\b(?:poly)?clinics?\b/.test(w))v=v.map(L=>L[3]==='Waiting area'?OCC_OUT:L);if(OCC_READ.size>4000)OCC_READ.clear();OCC_READ.set(name,v);return v}
const OCC_OUT=OCC_LINES.find(L=>L[3]==='Out-patient waiting area');
/* a room that is not counted at all */
const occNone=name=>{const v=occRead(name);return v.length>0&&v.every(L=>L[1]===0)};
/* the figures of a room where it is: m2 a person, 0, {room: people}, or null when no rule in use has one and the building has none either. at: a word of ARCH_USE, or what occAs gives. A clinic is where
   out-patients go, so whoever waits there is one; the rooms inside a home are not counted by the lines for public places */
function occFigs(name,at){const c=at&&at.use!==undefined?at:{use:at},use=c.use,v=occRead(name),own=(ARCH_USE[use]||ARCH_USE.office).occ;if(!v.length)return[own];
  return v.map(L=>{const f=typeof L[1]==='function'?L[1](c):L[1];return f===null||use==='hotel'&&L[3]==='Apartment or maisonette'||c.home&&L[2]>'ARC-85'&&f!==0?own:use==='clinic'&&L[3]==='Waiting area'?OCC_OUT[1]:f})}
/* the most people by any of them: 0 when the room is not counted, null when there is no figure */
function occN(name,m2,at){const q=occFigs(name,at),n=q.filter(f=>f).map(f=>f.room||Math.ceil(m2/f-1e-6));return n.length?Math.max(...n):q.includes(null)||q.includes(undefined)?null:0}
/* m2 a person: a number, 0 or null as above */
function occM2(name,at){const q=occFigs(name,at),n=q.filter(f=>f>0);return n.length?Math.min(...n):q.includes(null)?null:0}
/* a room for a crowd by its figure: the two doors of ARC-11 are looked for there */
const occCrowd=(name,at)=>{const m=occM2(name,at);return m>0&&m<=3};
/* rooms whose people are the seats asked for or drawn, where those are more than the area counts for */
const occHall=n=>(HALL_RE.test(n||'')||/\b(?:function|ball|event|exhibition) ?rooms?\b|\bbanquet|\bcinema|\bevent space/i.test(n||''))&&!/\boperat(?:ing|ion) theat/i.test(n||'')&&!occNone(n);
/* ---- how names were read before 27 December 2026, by parts of words ---- only to tell, on a plan that was drawn before, what is new since then (occLate, occRoomWas), and for the starting counts of toilets and lifts, which were set by it and are no fire rules */
const OCC_WAS0=/corridor|passage|lobby|toilet|wash ?room|\bwc\b|stair|\blifts?\b|riser|shaft|plant|m&e|\bahu\b|\bpump|\btanks?\b|electrical|comms|switch ?room|locker|pantry|ablution|server|\bbin\b|refuse|flexible space/i,
  OCC_WAS=[[/meeting|conference|seminar|board ?room/i,1.5],[/class ?room|lecture|training/i,1.5],[/consult/i,5],[/exam|treatment/i,5],[/waiting/i,3],[/reception/i,3],[/stor(e|age)/i,30],[/canteen|cafe/i,1.5],[/restaurant/i,1.5],[/gym/i,3.5],[/dorm|bunk/i,4.2],[/shop|retail/i,5],[/director|manager|cabin/i,15],[/office|open plan|work/i,10]];
function occWas(name,m2,use){if(OCC_WAS0.test(name))return 0;const r=OCC_WAS.find(q=>q[0].test(name)),f=r?r[1]:(ARCH_USE[use]||ARCH_USE.office).occ;return f?Math.ceil(m2/f-1e-6):null}
