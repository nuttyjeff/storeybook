/* ================= homes: flats and condominiums, one home as one thing =================
   A plan can say that it is homes: S.bld.use='homes'. Nothing is guessed from a name (archUseKnown, 469, is too loose for this): a person or a command says it, and the
   first home that is made says it for a building whose use nobody has named. An office with quarters may have homes in it and stays an office (use:'other').
   A home is the rooms that carry its id (room.home) and one record, S.bld.homes=[{id,stack,type,beds,printed,mir}]:
     stack    the number that is the same on every floor, "04"; the number of the home is floor and stack, #05-04, worked out and never kept
     type     "C1"; beds and printed (the area printed in the sales kit, m2) are the same for every home of a type
     mir      this one is the mirror of its type
     up       this is the upper level of the home with the same stack on the floor below (a penthouse on two floors): one home, not two
   Homes on a typical floor are drawn once and are on every floor that shares it, like its rooms. A floor with its own layout has its own.
   Areas are never kept: homeArea measures them, to the middle of the walls, balconies, ledges and voids apart. The printed area is another figure and is shown beside it.
   S.bld.homeSet={kind:'condominium'|'flats',place:'central'|'outside'|'estates'} is what the rules need and no drawing says. Everything is optional: a plan without it is as before. */
const HOME_KIND={condominium:'Condominium',flats:'Flats'},HOME_PLACE={central:'Central Area',outside:'Outside the Central Area',estates:'In an estate on URA Maps 2 to 10'},HOME_MAX=2000;
const homesOn=p=>!!((p=p||S)&&p.bld&&p.bld.use==='homes'),homeRecs=()=>S.bld&&Array.isArray(S.bld.homes)?S.bld.homes:[],homeRec=id=>homeRecs().find(h=>h.id===id)||null;
/* ---------- what a room of a home is, by what it was drawn as (outdoor, 496-balcony.js) and else by its name ---------- */
const HOME_RE=[['shaft',/\bshafts?\b|\bducts?\b|\brisers?\b/i],['ledge',/\bledge\b|\bcondenser\b/i],['void',/\bvoids?\b|open to below/i],['planter',/\bplanter\b/i],['balcony',/balcon(y|ies)|\bpes\b|private enclosed space|\bterrace\b|\bpatio\b/i],['shelter',/\bshelter\b|\bh\.?s\.?\b|bomb/i],['bath',/\bbath|\btoilets?\b|\bwc\b|\bw\.c\b|powder|shower|en-?suite|wash ?room/i],
  /* two rooms in one go by the larger */['bed',/\bbed ?rooms?\b[^a-z]*[\/+&]/i],['room',/\bliving\b|\bfamily\b/i],['walkin',/walk[- ]?in|wardrobe|dressing|\bwic\b/i],['kitchen',/kitchen|pantry/i],['lift',/\blifts?\b/i],['bed',/\bbed ?rooms?\b|\bbed\b|\bmaster\b|\bguest room\b/i],['store',/\bstore\b|storage|store ?room/i],['yard',/\byard\b|utility|laundry/i],['hall',/\bhall\b|hallway|foyer|entrance|passage|corridor|\bentry\b/i]];
/* a room called something these words do not know (DB/ST, Utility, Powder) keeps its name: as says what it counts as */const HOME_AS={living:'Living or dining',bed:'Bedroom',bath:'Bathroom or WC',kitchen:'Kitchen',shelter:'Household shelter',store:'Store',yard:'Yard or utility',walkin:'Wardrobe',hall:'Hall or entrance',lift:'Private lift',shaft:'Shaft'};
const homeAsOf=v=>{const t=String(v==null?'':v).toLowerCase().trim();return Object.keys(HOME_AS).find(k=>k===t||HOME_AS[k].toLowerCase()===t)||({bedroom:'bed',bathroom:'bath',wc:'bath',wardrobe:'walkin',room:'living',dining:'living',utility:'yard'})[t]||''};
const HOME_OUT={balcony:1,ledge:1,planter:1,void:1},homeKind=o=>{const k=o.outdoor&&o.outdoor.kind;return k?k==='ac'?'ledge':k:o.as&&HOME_AS[o.as]?o.as==='living'?'room':o.as:(HOME_RE.find(q=>q[1].test(o.name||''))||['room'])[0]};
const homeRoomsOn=(objs,id)=>objs.filter(o=>o.t==='room'&&o.home===id&&Array.isArray(o.pts)&&o.pts.length>2);
/* m2: in (inside, shelter and walls to their middle), balcony, ledge, planter, void. A room drawn wholly inside another of the home is counted once */
function homeArea(rooms){const a={in:0,balcony:0,ledge:0,planter:0,void:0},L=rooms.map(r=>({k:homeKind(r),a:Math.abs(polyArea(r.pts))/1e6,b:bboxPts(r.pts),r})).sort((x,y)=>y.a-x.a);
  L.forEach((q,i)=>{const c=centroid(q.r.pts),over=L.slice(0,i).filter(z=>z.b.x0<=q.b.x0+1&&z.b.x1>=q.b.x1-1&&z.b.y0<=q.b.y0+1&&z.b.y1>=q.b.y1-1&&pointInPoly(c[0],c[1],z.r.pts)).pop();a[HOME_OUT[q.k]?q.k:'in']+=q.a;if(over)a[HOME_OUT[over.k]?over.k:'in']-=q.a});return a}
/* every different floor of the building once: {objs, names (of all the floors like it), lids, unique}. Floors that share their rooms but not a room's name are different; with split, so are those with other stairs, and the ground floor */
function homeFloors(split){ensureBld(S);if(!roofMode)syncFloorOut(S);const b=S.bld,nm=levelNames(b),st=levelStack(b),by=new Map(),out=[];b.levels.forEach((l,i)=>{const k=l.unique?'':JSON.stringify([l.kind,l.names||{},split?[coresOn(b,i).map(c=>c.id),nm[l.id]==='L1']:0]),f=k&&by.get(k),e={lid:l.id,name:nm[l.id],i,ffl:st[i].ffl,ftf:st[i].ftf,l};if(f){f.at.push(e);return}const q={objs:floorObjsOf(S,l.id)||[],at:[e],unique:!!l.unique};if(k)by.set(k,q);out.push(q)});
  out.forEach(q=>{q.names=q.at.map(e=>e.name);q.rooms=q.objs.filter(o=>o.t==='room'&&!o.court&&Array.isArray(o.pts)&&o.pts.length>2)});return out}
const homeFloorNo=n=>/^L(\d+)$/.test(n)?n.slice(1).padStart(2,'0'):n;
/* #05-04; a home with no stack number yet shows a question mark */
const homeNo=(floor,h)=>`#${homeFloorNo(floor)}-${h&&h.stack||'?'}`;
/* the homes of every different floor: [{f, h (its record), rooms, area, beds, nos}]. L1, B1... each home once for all the floors that share it */
function homesAll(F){return(F||homeFloors()).flatMap(f=>{const ids=[...new Set(f.rooms.map(r=>r.home).filter(Boolean))];return ids.map(id=>{const h=homeRec(id)||{id},rooms=homeRoomsOn(f.rooms,id);return{f,h,rooms,area:homeArea(rooms),beds:homeBeds(h,rooms),nos:f.names.map(n=>homeNo(n,h))}})}).sort((x,y)=>x.f.at[0].i-y.f.at[0].i||natCmp(x.h.stack||'~',y.h.stack||'~'))}
/* each home once, for all the floors it is on: homesAll with the upper levels put into the homes below them. n: how many there are. An upper level with no home under it stands alone */
function homeUnits(F){const L=homesAll(F).map(x=>Object.assign(x,{at:x.f.at.slice()})),ups=L.filter(x=>x.h.up),out=L.filter(x=>!x.h.up);ups.forEach(u=>{const left=[];u.at.forEach(e=>{const y=out.find(x=>x.h.stack===u.h.stack&&x.at.some(q=>q.i===e.i-1));if(!y){left.push(e);return}
    /* only the homes that have this level over them are the home of two levels: the others of the same drawing are not */let t=y;if(y.at.length>1){t=Object.assign({},y,{at:y.at.filter(q=>q.i===e.i-1)});y.at=y.at.filter(q=>q.i!==e.i-1);out.push(t)}const a={};Object.keys(t.area).forEach(k=>a[k]=t.area[k]+u.area[k]);t.area=a;t.rooms=t.rooms.concat(u.rooms);t.beds=homeBeds(t.h,t.rooms);t.upper=e.name});if(left.length){u.at=left;u.alone=true;out.push(u)}});
  out.forEach(x=>{x.names=x.at.map(e=>e.name);x.nos=x.names.map(n=>homeNo(n,x.h));x.n=x.at.length});return out.sort((x,y)=>x.at[0].i-y.at[0].i||natCmp(x.h.stack||'~',y.h.stack||'~'))}
const homeBeds=(h,rooms)=>h.beds!=null?h.beds:rooms.filter(r=>homeKind(r)==='bed').length;
const homeBedSay=n=>n?`${n} bedroom${n>1?'s':''}`:'Studio';
/* the open floor's name, or '' on the roof */
const homeHere=()=>roofMode||!S.bld?'':levelNames(S.bld)[bldLevel(S).id];
/* a home by what somebody calls it: its id, its stack, or its number. The open floor's own first */
function homeBy(ref){const t=String(ref==null?'':ref).trim(),m=/^#?\s*(?:[BL]?\d+)\s*-\s*([A-Za-z0-9]{1,6})$/i.exec(t),k=homeStack(m?m[1]:t);if(!t)return null;const on=new Set(S.objs.map(o=>o.home).filter(Boolean)),L=homeRecs().filter(h=>h.id===t).concat(homeRecs().filter(h=>k&&String(h.stack).toLowerCase()===k.toLowerCase()));return L.find(h=>on.has(h.id))||L[0]||null}
/* a stack number as it is written: 4 is 04 */
const homeStack=v=>{const t=String(v==null?'':v).trim().replace(/^#/,'').replace(/[^A-Za-z0-9]/g,'').slice(0,6);return/^\d$/.test(t)?'0'+t:t},homeTxt=v=>String(v==null?'':v).replace(/[<>"'`\\]/g,'').replace(/\s+/g,' ').trim().slice(0,24);
/* the ids in use anywhere in the building */
function homesUsed(){const u=new Set(),b=S.bld,add=L=>(L||[]).forEach(o=>{if(o&&o.home)u.add(o.home)});add(S.objs);if(b){add(b.typical);b.levels.forEach(l=>add(l.base))}return u}
/* records nobody is in are dropped, so that a stack number is free again when its home is gone. Undo brings back the whole of it */
function homesTidy(keep){if(!S.bld||!S.bld.homes)return;const u=homesUsed();S.bld.homes=S.bld.homes.filter(h=>u.has(h.id)||h.id===keep||keep instanceof Set&&keep.has(h.id))}
function homeNext(){const n=homeRecs().map(h=>/^\d+$/.test(h.stack||'')?+h.stack:0);let k=1;while(n.includes(k))k++;return String(k).padStart(2,'0')}
function homeAdd(q){ensureBld(S);if(!S.bld.homes)S.bld.homes=[];if(S.bld.homes.length>=HOME_MAX)throw new Error(`a plan can keep ${fmt(HOME_MAX)} different homes`);const h={id:uid(),stack:homeStack(q&&q.stack)||homeNext(),type:homeTxt(q&&q.type)};if(q)['beds','printed','mir','up'].forEach(k=>{if(q[k]!=null&&q[k]!==false)h[k]=q[k]});S.bld.homes.push(h);return h}
/* the first home makes the building homes, unless its use is known to be another */
function homesSay(){ensureBld(S);if(S.bld.use)return'';let k=null;try{k=archUseKnown()}catch(e){}if(k)return`The building is read as ${ARCH_USE[k].n.toLowerCase()}, so the rules for homes are not used. Send {"do":"homes","on":true} if it is homes`;S.bld.use='homes';return'The building is homes from now on: its checks follow the rules for homes'}
/* the open floor's own copy of a home that another layout has too, before it is changed: a home of its own with the same stack */
function homeOwn(h){const b=S.bld;if(!b||roofMode)return h;const l=bldLevel(S),els=(l.unique?[b.typical]:[]).concat(b.levels.filter(q=>q.unique&&q!==l).map(q=>q.base));if(!els.some(L=>(L||[]).some(o=>o.home===h.id)))return h;const n=Object.assign({},h,{id:uid()});b.homes.push(n);S.objs.forEach(o=>{if(o.home===h.id)o.home=n.id});return n}
/* beds and the printed area belong to the type: set on one, set on all of it; a home given a type that is there takes them */
function homePut(h,q,not){const no=not||(()=>{}),same=()=>h.type?homeRecs().filter(x=>x.type===h.type):[h];
  if(q.stack!=null){const s=homeStack(q.stack);if(!s)no('a stack is letters and digits, such as 04');else if(s!==h.stack){if(homeRecs().some(x=>x!==h&&x.stack===s&&S.objs.some(o=>o.home===x.id)))no(`stack ${s} is on this floor already`);else h.stack=s}}
  if(q.type!=null){const t=homeTxt(q.type);if(t!==h.type){const m=homeRecs().find(x=>x!==h&&x.type===t);h.type=t;if(t&&m)['beds','printed'].forEach(k=>{if(m[k]!=null)h[k]=m[k];else delete h[k]})}}
  if(q.beds!==undefined){const v=q.beds===null||q.beds===''?null:+q.beds;if(v===null)same().forEach(x=>delete x.beds);else if(Number.isInteger(v)&&v>=0&&v<=9)same().forEach(x=>{x.beds=v});else no('beds is a whole number from 0 to 9')}
  if(q.printed!==undefined){const v=q.printed===null||q.printed===''?null:+q.printed;if(v===null)same().forEach(x=>delete x.printed);else if(v>0&&v<=5000)same().forEach(x=>{x.printed=Math.round(v*100)/100});else no('the printed area is in m2, from 1 to 5,000')}
  ['mir','up'].forEach(k=>{if(q[k]!==undefined){if(q[k])h[k]=true;else delete h[k]}});return h}
/* ---------- a copy of rooms is another home ----------
   Called with the copies of one set (paste, duplicate, an array, Move with Ctrl, a component), before or after they join the plan. A whole home copied beside itself is a new one with
   the next free stack; some of its rooms copied alone belong to no home until somebody says so; rooms brought to a floor that has not got that home keep it */
function homesRenew(L){const by=new Map(),ids=new Set(L.map(o=>o.id));L.forEach(o=>{const w=o.hw;delete o.hw;if(o.t==='room'&&o.home){if(!by.has(o.home))by.set(o.home,{R:[],w});by.get(o.home).R.push(o)}});if(!by.size)return L;homesTidy(new Set(by.keys()));
  by.forEach(({R,w},id)=>{const h=homeRec(id),here=S.objs.filter(o=>o.t==='room'&&o.home===id&&!ids.has(o.id));if(here.length&&R.length<here.length){R.forEach(o=>delete o.home);return}if(h&&!here.length)return;const src=h||homeOf(w,id),n=homeAdd({type:src.type,beds:src.beds,printed:src.printed,mir:src.mir,up:src.up,stack:!here.length&&src.stack&&!homeRecs().some(x=>x.stack===src.stack)?src.stack:''});R.forEach(o=>{o.home=n.id})});return L}
/* what the clipboard keeps of a home, for a plan that has never had it */
const homesPack=L=>{L.forEach(o=>{const h=o.t==='room'&&o.home&&homeRec(o.home);if(h)o.hw=clone(h)});return L};
/* ---------- moving, turning and mirroring one ---------- */
/* the rooms of a home on the open floor, with the doors, windows and furniture that go with them */
/* a home's rooms, what is grouped with one of them (the thick walls of a shelter), and the walls drawn inside them */
function homeHold(id){const R=homeRoomsOn(S.objs,id),on=new Set(R),G=new Set(R.map(o=>o.gid).filter(Boolean)),B=R.map(r=>bboxPts(r.pts)),in1=(x,y)=>R.some((r,i)=>x>B[i].x0&&x<B[i].x1&&y>B[i].y0&&y<B[i].y1&&pointInPoly(x,y,r.pts));
  return R.concat(S.objs.filter(o=>{if(on.has(o))return false;if(o.gid&&G.has(o.gid))return true;if(o.t!=='wall'||o.site||!o.pts||o.pts.length<2)return false;const n=o.pts.length-(o.closed?0:1);for(let i=0;i<n;i++){const a=o.pts[i],b=o.pts[(i+1)%o.pts.length];if(!in1((a[0]+b[0])/2,(a[1]+b[1])/2))return false}return true}))}
/* and the things that stand in them: what a copy is made of */
function homeKit(id){const L=homeHold(id),on=new Set(L.map(o=>o.id));return L.concat(carried(homeRoomsOn(S.objs,id),true).filter(o=>!on.has(o.id)))}
/* the closed home a thing belongs to: a room of it, or a group with a room of it */
function homeShut(o){if(!S.bld||!S.bld.homes||o.gid&&typeof SU!=='undefined'&&SU&&SU.gctx===o.gid)return'';const r=o.t==='room'&&o.home?o:o.gid?S.objs.find(q=>q.t==='room'&&q.home&&q.gid===o.gid):null;return r&&!homeOpen(r.home)?r.home:''}
/* a whole home that is flipped becomes the mirror of what it was */
function homesFlipped(L){const by=new Map();L.forEach(o=>{if(o.t==='room'&&o.home)by.set(o.home,(by.get(o.home)||0)+1)});by.forEach((n,id)=>{let h=homeRec(id);if(!h||n<homeRoomsOn(S.objs,id).length)return;h=homeOwn(h);if(h.mir)delete h.mir;else h.mir=true})}
const HOME_AX={x:'x',red:'x',left_right:'x',horizontal:'x',true:'x',y:'y',green:'y',top_bottom:'y',vertical:'y'};
/* c: {stack, x,y (the copy's top left corner) or dx,dy, mirror 'x'|'y', turn} */
function homeCopy(h,c,not){const kit=homeKit(h.id);if(!kit.length)throw new Error('that home is not on this floor');const stack=c.stack!=null?homeStack(c.stack):'';if(stack&&homeRecs().some(q=>q.stack===stack&&S.objs.some(o=>o.home===q.id)))throw new Error(`stack ${stack} is on this floor already`);
  let ax='';if(c.mirror!=null&&c.mirror!==false&&!/^(no|none)$/i.test(String(c.mirror))){ax=HOME_AX[String(c.mirror).toLowerCase()];if(!ax)throw new Error('mirror is "x" (left and right change places) or "y" (top and bottom)')}
  const turn=((aiNum(c.turn,0)%360)+360)%360,gm={},out=kit.map(o=>{const n=clone(o);n.id=uid();delete n.arr;if(n.gid)n.gid=gm[n.gid]=gm[n.gid]||uid();return n});tpFix(kit.map((o,i)=>[o,out[i]]));
  const box=()=>bboxPts(out.filter(o=>o.t==='room').flatMap(o=>o.pts)),b=box(),cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2;if(ax)out.forEach(o=>flipObj(o,ax,cx,cy));if(turn)out.forEach(o=>turnObj(o,cx,cy,turn));
  const q=box(),abs=isFinite(aiNum(c.x,NaN))&&isFinite(aiNum(c.y,NaN)),dx=Math.round(abs?aiNum(c.x)-q.x0:aiNum(c.dx,NaN)),dy=Math.round(abs?aiNum(c.y)-q.y0:aiNum(c.dy,0));if(!isFinite(dx)||(!abs&&!dx&&!dy))throw new Error('home_copy needs x and y, the top left corner of the copy, or dx and dy');
  out.forEach(o=>moveObj(o,clone(o),dx,dy));const n=homeAdd({stack:stack||'',type:h.type,beds:h.beds,printed:h.printed,mir:ax?!h.mir:!!h.mir,up:h.up});out.forEach(o=>{if(o.t==='room')o.home=n.id});
  /* an opening in a wall the two share is drawn once */const same=o=>S.objs.some(z=>isOpening(z)&&Math.hypot(z.x-o.x,z.y-o.y)<60&&Math.abs(z.w-o.w)<60),put=out.filter(o=>!isOpening(o)||!same(o));put.forEach(o=>S.objs.push(o));
  const nb=out.filter(o=>o.t==='room'),hit=S.objs.find(o=>o.t==='room'&&o.home!==n.id&&!o.court&&nb.some(r=>homeLaps(r.pts,o.pts)));if(hit&&not)not(`the copy lies over "${hit.name}"`);return{h:n,n:put.length}}
/* do two rooms cover the same ground (their middles, or most of the smaller box) */
function homeLaps(p,q){const a=bboxPts(p),b=bboxPts(q),w=Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0),h=Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0);if(w<=50||h<=50)return false;const st=Math.max(100,Math.min(w,h)/6);for(let x=Math.max(a.x0,b.x0)+st/2;x<Math.min(a.x1,b.x1);x+=st)for(let y=Math.max(a.y0,b.y0)+st/2;y<Math.min(a.y1,b.y1);y+=st)if(pointInPoly(x,y,p)&&pointInPoly(x,y,q))return true;return false}
/* ---------- the commands ---------- */
const homeSayOne=h=>`home ${homeNo(homeHere(),h)}${h.type?' '+h.type+(h.mir?' mirrored':''):''}`;
const homeQ=c=>{const q={};if(c.type!=null)q.type=c.type;if(c.beds!==undefined)q.beds=c.beds;const p=c.printed_m2!==undefined?c.printed_m2:c.printed;if(p!==undefined)q.printed=p;if(c.mirrored!==undefined)q.mir=!!c.mirrored;if(c.upper!==undefined)q.up=!!c.upper;return q};
function homeCmd(c,x){if(roofMode)throw new Error('homes are on a floor, not on the roof');const ref=c.home??c.stack??c.number;let h=homeBy(ref);const on=!!h&&S.objs.some(o=>o.home===h.id);
  if(c.remove===true||c.on===false){if(!on)throw new Error('there is no home '+homeTxt(ref)+' on this floor');h=homeOwn(h);S.objs.forEach(o=>{if(o.home===h.id)delete o.home});homesTidy();return`${homeSayOne(h)} is no longer a home; its rooms stay`}
  const R=S.objs.filter(o=>o.t==='room'&&!o.court&&o.pts&&o.pts.length>2),w=Array.isArray(c.within)&&c.within.length>=4?c.within.map(v=>aiNum(v,NaN)):null,In=w?R.filter(r=>{const b=bboxPts(r.pts);return b.x0>=Math.min(w[0],w[2])-20&&b.x1<=Math.max(w[0],w[2])+20&&b.y0>=Math.min(w[1],w[3])-20&&b.y1<=Math.max(w[1],w[3])+20}):R;let L=[];
  const names=[].concat(c.rooms||c.room||c.ids||[]).slice(0,200);if(names.length)names.forEach(n=>{const t=String(n).trim(),a=In.filter(r=>r.id===t),b=a.length?a:In.filter(r=>(r.name||'').toLowerCase()===t.toLowerCase()),free=b.length>1?b.filter(r=>!r.home||h&&r.home===h.id):b;if(!b.length)x.not(`no room "${homeTxt(t)}"${w?' inside that box':''}`);else if(free.length!==1&&!a.length)x.not(`${free.length?'more than one room is':'every room of that name is in a home, or is'} called "${homeTxt(t)}": give its id, or "within" the box of the home`);else L.push(free[0]||b[0])});else if(w)L=In.filter(r=>homeKind(r)!=='lift');
  if(!L.length&&!on)throw new Error(names.length||w?'none of those rooms can make a home':'home needs "rooms" (names or ids) or "within":[x0,y0,x1,y1], or the stack of a home on this floor');
  if(h&&!on&&L.length&&c.type!=null&&homeTxt(c.type)!==h.type)h=null;const info=[];
  if(!h||!on&&!homeRec(h.id))h=homeAdd({stack:c.stack??c.number??(ref!=null&&!/^[a-z0-9]{8,}$/i.test(String(ref))?ref:''),type:''});else if(on)h=homeOwn(h);
  const had=L.filter(r=>r.home&&r.home!==h.id);if(had.length)info.push(`${had.length} of those rooms were in another home and are now in ${homeNo(homeHere(),h)}`);L.forEach(r=>{r.home=h.id});const q=homeQ(c);if(c.new_stack!=null)q.stack=c.new_stack;homePut(h,q,x.not);homesTidy(h.id);const s=homesSay();if(s)info.push(s);x.info.push(...info.map(t=>t+(/[.!]$/.test(t)?'':'.')));
  return`${homeSayOne(h)}, ${homeRoomsOn(S.objs,h.id).length} rooms`}
/* "home" on a room command: the stack or the id of the home it belongs to. A stack that is on another floor is the same home there */
function homeOnRoom(o,v){if(v===null||v===''){delete o.home;return}let h=homeBy(v);if(!h){if(!homeStack(v))return'home is a stack number, such as "04"';h=homeAdd({stack:v,type:''})}o.home=h.id;homesSay()}
const homeAsPut=(o,v)=>{if(v==null||v===''||/^(name|none|by its name)$/i.test(v)){delete o.as;return}const k=homeAsOf(v);if(!k)return'counts_as must be '+Object.keys(HOME_AS).join(', ')+' or none';o.as=k};
function homeTypeCmd(c,x){const t=homeTxt(c.type),L=homeRecs().filter(h=>h.type===t);if(!t||!L.length)throw new Error(`no home is of type "${t}". Types here: ${[...new Set(homeRecs().map(h=>h.type).filter(Boolean))].join(', ')||'none yet'}`);const q=homeQ(c);['type','mir','up'].forEach(k=>delete q[k]);homePut(L[0],q,x.not);const to=c.rename!=null?homeTxt(c.rename):'';if(c.rename!=null&&!to)x.not('a type needs a name');if(to)L.forEach(h=>{h.type=to});return`type ${to||t}: ${L.length} drawn home${L.length>1?'s':''}`}
/* the building is homes, or not; and what the rules ask that no drawing says */
function homesCmd(c,x){ensureBld(S);const b=S.bld,s=Object.assign({},b.homeSet),say=[];if(c.on===false){b.use='other';say.push('the building is not homes')}else if(c.on!==undefined||c.kind==null&&c.place==null){b.use='homes';say.push('the building is homes')}
  [['kind',HOME_KIND],['place',HOME_PLACE]].forEach(([k,M])=>{if(c[k]===undefined)return;const v=String(c[k]||'').toLowerCase().trim();if(!v||v==='none'){delete s[k];say.push(k+' not said')}else if(M[v]){s[k]=v;say.push(M[v].toLowerCase())}else x.not(`${k} must be ${Object.keys(M).join(', ')} or none`)});if(Object.keys(s).length)b.homeSet=s;else delete b.homeSet;if(!say.length)throw new Error('nothing to set');return say.join(', ')}
/* ---------- a plan file is not to be trusted ---------- */
function homeOf(h,id){h=h&&typeof h==='object'?h:{};const o={id,stack:homeStack(h.stack),type:homeTxt(h.type)};if(Number.isInteger(h.beds)&&h.beds>=0&&h.beds<=9)o.beds=h.beds;if(typeof h.printed==='number'&&h.printed>0&&h.printed<=5000)o.printed=h.printed;['mir','up'].forEach(k=>{if(h[k]===true)o[k]=true});return o}
function homesClean(b){if(!b)return;if(b.use!==undefined&&!/^[a-z]{2,20}$/.test(String(b.use)))delete b.use;const S1=b.homeSet;if(S1!==undefined){const o={};if(S1&&typeof S1==='object'){if(HOME_KIND[S1.kind])o.kind=S1.kind;if(HOME_PLACE[S1.place])o.place=S1.place}if(Object.keys(o).length)b.homeSet=o;else delete b.homeSet}
  const seen=new Set(),H=(Array.isArray(b.homes)?b.homes:[]).slice(0,HOME_MAX).filter(h=>h&&typeof h==='object'&&typeof h.id==='string'&&SAFE_ID.test(h.id)&&!seen.has(h.id)&&seen.add(h.id)).map(h=>homeOf(h,h.id));
  if(H.length)b.homes=H;else delete b.homes;const drop=o=>{if(o&&o.home!==undefined&&!seen.has(o.home))delete o.home};[b.typical].concat((b.levels||[]).map(l=>l.base)).forEach(L=>(L||[]).forEach(drop));return drop}
{const base=migratePlan;migratePlan=function(){const r=base.apply(this,arguments),p=r&&r.plan;if(p&&p.bld){const d=homesClean(p.bld);(p.objs||[]).forEach(d)}return r}}
feature({name:'homes',bldKeys:['use','homes','homeSet'],
  commands:{home:{topic:'rooms',run:homeCmd},homes:{topic:'rooms',run:homesCmd},home_type:{topic:'rooms',run:homeTypeCmd},
    home_copy:{topic:'rooms',makes:c=>{const h=homeBy(c.home??c.from);return h?homeRoomsOn(S.objs,h.id).length*6:40},run(c,x){if(roofMode)throw new Error('homes are on a floor, not on the roof');const h=homeBy(c.home??c.from);if(!h)throw new Error(`no home "${homeTxt(c.home??c.from)}"`);const r=homeCopy(h,c,x.not);return`${homeSayOne(r.h)}, a copy of ${homeNo(homeHere(),h)}, ${r.n} things`}}},
  fields:{room:{home:(o,v)=>homeOnRoom(o,v),counts_as:(o,v)=>homeAsPut(o,v)}},
  sets:[{k:'counts_as',on:'room',t:'text',n:24,put:(o,v)=>{const no=homeAsPut(o,v);if(no)throw new Error(no)},say:'what a room of a home counts as when its name does not say it: '+Object.keys(HOME_AS).join(', ')+', or none'},{k:'home',on:'room',t:'text',n:12,put:(o,v)=>{const no=homeOnRoom(o,v);if(no)throw new Error(no)},say:'the stack of the home a room is in'}],
  clean:{room(o){if(o.as!==undefined&&!HOME_AS[o.as])delete o.as;if(o.home!==undefined&&!(typeof o.home==='string'&&SAFE_ID.test(o.home)))delete o.home}},
  guide:{rooms:[
    '- Flats and condominiums: {"do":"homes","on":true,["kind":"condominium|flats"],["place":"central|outside|estates"]}  says that the building is homes, so that the checks and rules for homes are used and not those for offices. kind and place only when the person or the kit says them',
    '- {"do":"room",...,"home":"04"}  the stack this room belongs to; or {"do":"home","stack":"04","rooms":["Living","Bedroom 1",...] or "within":[x0,y0,x1,y1],["type":"C1"],["beds":3],["printed_m2":94]}  makes rooms that are drawn one home. A home has its rooms, balcony and ledge, never the shared corridor, lobby, lifts or stairs. The number is floor and stack, #05-04, and is worked out. printed_m2 is the area the sales kit prints; StoreyBook measures its own. On typical floors a home drawn once is on every floor. {"do":"home","stack":"04","type":"C2"} changes one, "remove":true makes it plain rooms again. A home on two floors is one home: give its upper floor the same stack and "upper":true',
    '- {"do":"home_copy","home":"04","stack":"05","x":..,"y":..,["mirror":"x|y"],["turn":90|180|270]}  another home of the same type with its doors, windows and furniture; x,y is the top left corner of the copy ("dx","dy" moves it instead); mirror x swaps left and right. Draw each type once and copy it: do not draw the same home twice',
    '- {"do":"set","ids":[...],"counts_as":"store"}  a room of a home whose name does not say what it is (DB/ST, Flex) keeps its name and counts as '+Object.keys(HOME_AS).join(', ')+', or none for its name',
    '- {"do":"home_type","type":"C1",["rename":"C1a"],["beds":3],["printed_m2":94]}  for every home of that type']}});
/* a fitting from the library, with a size, a height, joinery and a name of its own; and a turn from 0 to 360 */
const kitRot=d=>((d%360)+360)%360;
const kitLib=c=>LIB.find(l=>l.code===c)||defLib().find(l=>l.code===c);
function kitItem(q){const l=kitLib(q.code);if(!l)return null;const o=itemFromLib(l,q.x,q.y,q.r||0);if(q.w)o.w=q.w;if(q.d)o.d=q.d;if(q.h)o.h=q.h;if(q.jo)o.jo=q.jo;if(q.name)o.name=q.name;else hmName(o);return o}
