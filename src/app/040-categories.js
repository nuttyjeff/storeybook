/* ================= categories ================= */
const CATS={Workstation:'ws',Seating:'seat',Meeting:'meet',Storage:'store',Pantry:'pantry',Sanitary:'pantry',IT:'it',Electrical:'it',Equipment:'equip',Lounge:'soft',Bedroom:'soft',Partition:'part',Door:'door',Window:'win',Column:'col',Beam:'beam',Ceiling:'ceil',Core:'core',Site:'site',Carpentry:'carp',Plant:'equip',Custom:'custom'};
/* built-in joinery drawn with the Carpentry tool (stage 2 of the conference room work): an ordinary item with shape 'carp'; see 444-carpentry.js */
const isCarp=o=>!!o&&o.t==='item'&&o.shape==='carp';
/* ceiling items: lights, services, sensors, cameras, hanging acoustic panels. Per floor, like furniture */
const isCeil=o=>!!o&&o.t==='item'&&(o.cat==='Ceiling'||o.mount==='ceiling');
/* mounting (stage 1 of the conference room work, 16 Dec 2026): any item can stand on the floor (the default), hang on a wall face or hang from the ceiling.
   o.mount is 'wall' or 'ceiling'; no mount means floor, so plans and libraries saved before this open unchanged. Windows and wall FCUs are wall items by
   their shape and everything in the Ceiling category is a ceiling item, as before.
   Height: a wall or floor item's bottom is o.z above the floor (the same lift that Move along the blue axis sets in 3D);
   a ceiling item's top is o.drop below the ceiling. Ceiling items use the ceiling plan, the Ceiling layer and the ceiling part of the schedule. */
const mountOf=o=>!o?'floor':(o.mount==='wall'||o.mount==='ceiling')?o.mount:(o.shape==='window'||o.shape==='fcuw')?'wall':o.cat==='Ceiling'?'ceiling':'floor';
const MOUNT_L={floor:'Floor',wall:'Wall',ceiling:'Ceiling'};
/* the same two questions asked of a library entry, which has no t */
const libCeil=l=>!!l&&(l.cat==='Ceiling'||l.mount==='ceiling');
const libWall=l=>!!l&&(l.shape==='window'||l.shape==='fcuw'||(l.mount==='wall'&&l.shape!=='set'));
/* cores: stairs, lifts and shafts belong to the building and show on every floor they run through */
const isCore=o=>!!o&&o.t==='item'&&o.cat==='Core';
/* objects kept once for the whole building: cores and the columns a column grid places */
/* site: roads, fences and outdoor items live once for the building, on the ground floor */
const isSite=o=>!!o&&((o.t==='wall'&&!!o.site)||(o.t==='item'&&o.cat==='Site'));
/* service risers too (448-services.js): one object for the building, shown on every floor it passes */
/* a service device that sits on a run (451-devices.js). Written with its shapes spelled out so it can be called before that file has run */
function isDev(o){return !!o&&o.t==='item'&&/^d(sp|df|rg|eg|vl|co|ft)$/.test(o.shape||'')}
/* a floor trap is a device that stands on the floor and sits on no run */
function isDevFloor(o){return isDev(o)&&o.shape==='dft'}
/* a single parking lot carries the Site tag but belongs to the floor it is placed on, a basement as well as the ground */
const isLot=o=>!!o&&o.t==='item'&&o.shape==='parking';
/* fl: a site item that stands on a floor over or under the ground, or on the roof (492-deck.js). It is that floor's own */
/* a path or a paved area (471-paths.js): fl marks one that belongs to a floor above or below the ground, or to the roof */
const isPaving=o=>!!o&&o.t==='wall'&&(o.site==='path'||o.site==='paved');
/* what they are made of: n its name, col its colour on the plan, c3 in 3D where that differs, tex and tile the picture and how many metres of ground it covers */
const PV_FIN={concrete:{n:'Concrete',col:'#c9cac5',c3:'#c4c5bf',tex:'pave',tile:1.5},pavers:{n:'Pavers',col:'#cbb6a0',c3:'#c4ab92',tex:'bond',tile:0.8},asphalt:{n:'Asphalt',col:'#8f949a',c3:'#777c82',tex:'turf',tile:1.2},gravel:{n:'Gravel',col:'#d8cdb4',c3:'#d2c6aa',tex:'turf',tile:0.6},deck:{n:'Timber deck',col:'#b98f63',c3:'#ad8255',tex:'board',tile:0.15}};
const isBldObj=o=>isCore(o)||(isSite(o)&&!isLot(o)&&!o.fl&&!(isPaving(o)&&o.fl))||(!!o&&o.t==='item'&&o.cat==='Column'&&!!o.bldCol)||(isBeam(o)&&!!o.bldCol)||isRiser(o);
/* things that live on a wall: windows sit in it, wall-mounted FCUs sit on its face */
const isWallMount=o=>!!o&&o.t==='item'&&(o.shape==='window'||o.shape==='fcuw'||o.mount==='wall');
/* on the face of the wall and facing the room (wall FCUs, displays, panels), not in the wall like a window */
const isFaceMount=o=>isWallMount(o)&&o.shape!=='window';
const isCCTV=o=>isCeil(o)&&/^cctv/.test(o.shape||'');
const ROUND_SHAPES=['round','colr','cctv','fan','det','spr','dl','pend','spk','wap','pir','tmic'];
/* what can be clicked: the ceiling plan picks ceiling items, the floor plan everything else */
const pickable=o=>isCeil(o)?!!P.rcp:!(P.rcp&&o.t==='item');
const isCol=o=>!!o&&o.t==='item'&&(o.shape==='col'||o.shape==='colr');
function makeColumn(round,w,d,x,y,det){const o={id:uid(),t:'item',code:round?'CR'+Math.round(w):'C'+Math.round(w)+(Math.abs(w-d)>5?'x'+Math.round(d):''),name:round?`Round column ${Math.round(w)}`:`Column ${Math.round(w)} x ${Math.round(d)}`,cat:'Column',shape:round?'colr':'col',w:Math.round(w),d:Math.round(round?w:d),h:0,a:0,seats:0,cf:0,cb:0,nests:false,rate:null,pts:null,x:Math.round(x),y:Math.round(y),r:0,gid:null,label:''};if(det)o.det=true;return o}
/* doors and windows sit in walls, belong to the floor layout and live on the Doors and windows layer */
const isOpening=o=>!!o&&o.t==='item'&&(o.cat==='Door'||o.cat==='Window'||/^door/.test(o.shape||'')||o.shape==='window');
/* a door, in the library or on the plan: it takes the direction of the wall it is put on, as a window does (Alt places it freely) */
const isDoorish=o=>!!o&&(o.cat==='Door'||/^door/.test(o.shape||''))&&o.shape!=='set';
const isWin=o=>!!o&&o.t==='item'&&o.shape==='window';
const catCls=c=>'cat-'+(CATS[c]||'custom');

