/* ---- what a command must say before it is run (26 Dec 2026). A place, a size or a floor that is missing or cannot be read used to be taken as 0, or passed over in silence:
   a door asked for by its room alone stood at the corner of the page, and a room asked for on L3 was drawn on the floor that was open. Now it is refused with the reason, or said */
/* the commands that draw or change things on one floor: a "floor" named with one is the floor it is done on, and the floor that was open is opened again */
const AI_ON_FLOOR=new Set('room wall place door window windows array column beam text carpentry conference_room trunk dimension service riser device move rotate duplicate delete group ungroup paint zone delete_room clear_floor path paved_area'.split(' '));
/* opens that floor. The floor to go back to, or null when it is open already */
function aiFloorFor(d,c){/* things named by id by a linked AI: the floor they are on (583-ai-connector-find.js) */if(c._at!=null){if(roofMode||c._at===S.bld.active||!S.bld.levels.some(l=>l.id===c._at))return null;const was=S.bld.active;switchFloor(c._at,true);return was}if(c.floor==null||c.floor===''||d==='delete'&&c.all!=null||c._blk||c._q||!AI_ON_FLOOR.has(d)||c.floors!=null&&d==='room')return null;if(/^roof$/i.test(String(c.floor))){if(roofMode)return null;const was=S.bld.active;enterRoof(true);return was}
  const l=aiLevelByName(c.floor);if(!l)throw new Error(`no floor ${c.floor}: there is ${b0()}`);if(!roofMode&&l.id===S.bld.active)return null;const was=roofMode?'roof':S.bld.active;switchFloor(l.id,true);return was}
const aiIsNum=v=>v!=null&&v!==''&&typeof v!=='boolean'&&!Array.isArray(v)&&isFinite(+v);
/* c: the command, given back as it is to be run. not: a part of it left out, with the reason */
function aiStrict(d,c,not){if(c._q)return c;const no=t=>{throw new Error(t)},most=(k,n)=>{if(c[k]==null)return;if(!aiIsNum(c[k])||+c[k]<1)no(`${k} must be a whole number, 1 or more`);if(+c[k]>n)not(`${k} ${+c[k]}: ${n} at most in one command, so ${n} ${n>1?'were':'was'} made`)},
    ids=()=>{const L=aiGone([].concat(c.ids||c.id||[]),not);return Object.assign({},c,{ids:[...L]})},drop=k=>{const q=Object.assign({},c);delete q[k];return q};
  if(/^(place|door|window|array|column|text)$/.test(d)){if(d==='place'||d==='array'){if(!aiLib(c.code))return c}if(!aiIsNum(c.x)||!aiIsNum(c.y))no(`${d} needs x and y, as numbers in mm`)}
  if(c.floors!=null&&/^(place|door|window|windows|array|column|text|wall)$/.test(d))no(`${d} is drawn on one floor: give "floor", such as "L2", and send one for each floor`);
  /* the elec_ commands take floors since 27 Dec 2026 (466-electrical.js); a linked AI is refused by fireAiCmd itself (469) */if(/^fire_/.test(d)&&c._n==null){const k=c.floor!=null?'floor':c.floors!=null?'floors':'';if(k){not(`it works on every floor, so "${k}" was not used`);return drop(k)}}
  switch(d){
    /* from a linked AI: every field is looked at (583-ai-connector-fields.js) */case 'plan_floor':case 'plan_floors':case 'plan_core':case 'swap_rooms':case 'join_rooms':case 'facility':if(c.exact===true&&!/* looked at already, with what StoreyBook added (584-ai-connector-exact.js) */c._sound){c=clone(c);const L=aicFieldsNo(d,c);if(L.length)no(L.slice(0,12).join('; ')+(L.length>12?`; and ${L.length-12} more`:'')+'. Nothing of this was done')}return c;
    case 'plan':if(c.north!=null&&!aiIsNum(c.north)){not('north must be a number of degrees, clockwise from up');c=drop('north')}return c;
    case 'place':{const l=aiLib(c.code);if(l.cat==='Core')['from','to'].forEach(k=>{if(c[k]!=null&&c[k]!==''&&!aiLevelByName(c[k]))no(`no floor ${c[k]}`)});return c}
    case 'array':most('rows',40);most('cols',40);return c;
    case 'floor':if(c.ceiling!=null)not('the ceiling of one floor is set with floor_to_floor, or with building for every floor');return c;
    case 'add_floor':if(c.total==null)most('count',60);else if(aiIsNum(c.total)){const B=/^b/i.test(c.kind||''),n=Math.min(120,+c.total)-(S.bld?S.bld.levels:[]).filter(l=>(l.kind==='B')===B).length;if(n>60||+c.total>120)not(`total ${+c.total}: 60 floors at most are added in one command, and 120 in all`)}return c;
    case 'duplicate_floor':case 'insert_floor':most('count',60);return c;
    case 'duplicate':most('count',50);if(c._n!=null)c=aicMoveWith(c);return ids();
    case 'move':if(!aiIsNum(c.dx)&&!aiIsNum(c.dy))no('move needs dx or dy, in mm');/* from a linked AI: a desk with its chairs (505-ai-rooms-move.js) */if(c._n!=null)c=aicMoveWith(c);return ids();
    case 'group':case 'ungroup':case 'reset_colour':return ids();
    case 'paint':return c.room?c:ids();
    case 'rotate':{const L=[].concat(c.ids||[]);if(c.id==null&&L.length===1)c=Object.assign({},c,{id:L[0]});if(c.id==null)no('rotate needs "id", one item');if(!aiIsNum(c.rotation))no('rotate needs "rotation", in degrees');if(c._n!=null){const q=aicMoveWith({ids:[c.id],alone:c.alone});if(q.ids.length>1)c=Object.assign({},c,{_with:q.ids.slice(1)})}return c}
    case 'path':['width','height'].forEach(k=>{if(c[k]!=null&&!aiIsNum(c[k]))no(`${k} must be a size in mm`)});return c;
    case 'zone':if(c.zone===undefined)no('zone needs "zone": '+Object.keys(ZONE_BY).join(', ')+' or none');return c;
    case 'grid':['bays_x','bays_y'].forEach(k=>{if(c[k]==null)return;const n=String(c[k]).split(/[,;]+/).filter(t=>t.trim()),bad=n.filter(t=>!parseBays(t).length);if(!n.length||bad.length)no(`${k} must be sizes in mm, like "7200 x 5, 8400"${bad.length?`: ${JSON.stringify(bad[0].trim().slice(0,30))} cannot be read`:''}`)});return c;
    case 'window':case 'windows':['width','gap','sill','height'].forEach(k=>{if(c[k]!=null&&!aiIsNum(c[k]))no(`${k} must be a size in mm`)});if(c.width!=null&&!(+c.width>=300))no('width must be 300 mm or more');if(c.height!=null&&!c.full_height&&!(+c.height>=100))no('height must be 100 mm or more');if(c.sill!=null&&+c.sill<0)no('sill must be 0 or more: the height of the window above the floor');if(c.gap!=null&&+c.gap<0)no('gap must be 0 or more');if(d==='windows'&&c.room!=null&&!aiRoomBy(c.room))no('no room '+c.room);return c}
  return c}
