/* ================= where people sleep: a window for the room, a shower and toilets for whoever is on the floor (26 Dec 2026) =================
   The question documents turned up a hostel with bedrooms in the middle of the building, a floor of beds with no shower, and as many toilets for women as for men on a
   floor where only men sleep. The planner (468) asks here which rooms want a window, which floors need a shower room and whose toilets a floor has; the review names what
   is left. No rule in use in docs/rules says any of this for a dormitory or a hostel, so nothing here cites one and nothing here is a "must": they are starting points. */
const archSleeps=n=>{const k=slpKind(n);return k==='dorm'||k==='guest'};
/* 1 women, 2 men, 0 anyone */
const archSide=n=>/^(?:wo|fe)m(?:e|a)/i.test(n)?1:/^(?:men|male)/i.test(n)?2:0;
/* STARTING VALUES: how much worse a row with no outside wall is for a room with beds, and a row with one for a room that can do without, while beds want it. each: what one such room weighs when sizes of floor are compared, m2 */
const ARCH_WIN={beds:1,other:0.25,each:6};
/* a row of rooms with floor on both sides of it has no outside wall. inside(x, y) in the frame of the plan */
function archDarkRow(s,inside){for(const t of[0.2,0.5,0.8]){const a=s.a0+(s.a1-s.a0)*t;for(const d of[s.d0-120,s.d1+120])if(!(s.v?inside(d,a):inside(a,d)))return false}return true}
/* what a row is worth to a room beside its shape */
const archWinPen=(r,s,beds)=>!beds?0:archSleeps(r.name)?s.dark?ARCH_WIN.beds:0:!s.dark&&/shower|laundry|store|locker|linen|drying/i.test(r.name)?ARCH_WIN.other:0;
/* shower rooms on the floors where people sleep, for whoever sleeps there: a shower room on a floor without them goes to a floor that has none, and one more is added where that is not enough and
   the brief says which floor each room is on. floors: [{rooms}], asked: the list with the number on each floor; both are changed. A room the person gave a floor stays, and in an exact list no room is added */
function archShowerFloors(floors,asked,rows,exact){if(floors.length<2)return;asked.filter(a=>/shower/i.test(a.name)&&slpKind(a.name)==='shower').forEach(a=>{const row=rows.find(r=>r.name===a.name)||{},sd=archSide(a.name);if(row.floor||/* a list that was sent says how many on each floor: that stands (27 Dec 2026) */exact&&row.on&&!row.shared)return;
    const beds=floors.map(f=>f.rooms.filter(r=>archSleeps(r.name)&&(!sd||archSide(r.name)===sd)).length);if(!beds.some(v=>v))return;const own=f=>f.rooms.filter(r=>r.name===a.name);
    beds.forEach((v,i)=>{if(!v||own(floors[i]).length)return;const from=floors.findIndex((f,j)=>own(f).length>(beds[j]?1:0));if(from>=0){const q=own(floors[from])[0];floors[from].rooms=floors[from].rooms.filter(r=>r!==q);floors[i].rooms.push(q);a.cnt[from]--;a.cnt[i]++;return}
      /* not where the floors of the rooms were not said: the beds may stand elsewhere on the plan than in this count */if(!row.on||exact)return;const j=floors.findIndex(f=>own(f).length);if(j<0)return;floors[i].rooms.push(Object.assign({},own(floors[j])[0]));a.cnt[i]++;a.qty++})})}
/* the toilets of a floor where only men or only women sleep, and where nobody else has anything to do: both are theirs. 1 women, 2 men, 0 both */
function archWcSide(need){const L=need.rooms.concat(need.halls||[],need.open||[]).map(r=>r.name).filter(n=>!/^(?:store|laundry|locker|linen|drying|lounge|tv |common room|gym|plant|ahu|mdf|server|electrical|flexible)/i.test(n)),B=L.filter(n=>archSleeps(n));if(!B.length||L.some(n=>!archSleeps(n)&&slpKind(n)!=='shower'))return 0;const s=archSide(B[0]);return s&&L.every(n=>archSide(n)===s)?s:0}
const archWcNames=(sp,need)=>{const s=need.wash?need.wash.side:archWcSide(need);if(!s)return;const w=s===1?'Female toilet':'Male toilet';sp.filter(q=>/^(?:fe)?male toilet$/i.test(q.name)).forEach((q,i)=>{q.name=`${w} ${i+1}`})};
/* the rooms with beds that touch no outside wall and no open court, on one floor as drawn */
function archNoWindow(rooms){const L=rooms.filter(r=>!r.court),B=L.map(r=>bboxPts(r.pts)),at=(x,y)=>L.some((r,i)=>x>=B[i].x0&&x<=B[i].x1&&y>=B[i].y0&&y<=B[i].y1&&pointInPoly(x,y,r.pts));
  return L.filter(r=>archSleeps(r.name||'')).filter(r=>{const P=r.pts;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<800)continue;const nx=(b[1]-a[1])/l*350,ny=(a[0]-b[0])/l*350,n=Math.ceil(l/900);for(let k=0;k<n;k++){const t=(k+0.5)/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;if(!at(x+nx,y+ny)||!at(x-nx,y-ny))return false}}return true})}
REVIEW_CHECKS.push(
{id:'arch.window',disc:'arch',run(){return archFloorSet().filter(f=>f.rooms.length>1).flatMap(f=>{const D=archNoWindow(f.rooms);if(!D.length)return[];const nm=D.slice(0,3).map(r=>r.name).join(', ')+(D.length>3?` and ${D.length-3} more`:'');
  return[archIssue('window','should','',f,`${nm} ${D.length>1?'have':'has'} no outside wall, so no window can go in. No rule is cited: people sleep there. Move ${D.length>1?'them':'it'} to an outside wall, or make the floor longer and less deep.`,{ids:D.map(r=>r.id),at:archAt(D[0])})]})}},
{id:'arch.shower',disc:'arch',run(){const F=archFloorSet(),is=r=>slpKind(r.name||'')==='shower';/* rooms with a bathroom of their own, and plans with no shower room at all, are not asked about */if(!F.some(f=>f.rooms.some(is)))return[];return F.flatMap(f=>{const B=f.rooms.filter(r=>slpKind(r.name||'')==='dorm');if(!B.length)return[];const W=f.rooms.filter(is);/* a floor whose showers stand in another room, or that has none, is looked at by fin.shower (469-review-tools.js) */if(!W.length)return[];const miss=[...new Set(B.map(r=>archSide(r.name)))].filter(s=>!W.some(w=>!archSide(w.name)||archSide(w.name)===s));if(!miss.length)return[];
  return[archIssue('shower','should','',f,`${miss.length===1&&miss[0]?(miss[0]===1?'women':'men')+' sleep':'people sleep'} here and there is no shower room for them on this floor. No rule is cited.`,{ids:[B[0].id],at:archAt(B[0])})]})}});
