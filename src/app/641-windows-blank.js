/* ================= sides with no openings: walls against a neighbour (27 Dec 2026) =================
   An office between two neighbours was drawn with windows and the lobby's door in both party walls. A linked AI names those sides exactly, no_openings ["east","west"] (plan_floor and design); nothing is guessed
   from a narrow plot. They are kept with the planner's settings (bld.arch.opts.blank), and then on those sides: the planner puts no door and counts no window, the walls take no windows, no vehicle
   door and no outside skin, and the brief is marked against what stands there. A side is the outermost wall of the floor on it, within EDGE mm. */
const BLANK_WC=/toilet|washroom|\bwc\b/i,BLANK={edge:300,sides:['north','south','east','west']};
const blankOf=b=>{const L=b&&b.arch&&b.arch.opts&&b.arch.opts.blank;return Array.isArray(L)?L.filter(s=>BLANK.sides.includes(s)):[]};
/* does a wall from a to b lie along one of these sides of the box B */
const blankOn=(L,B,a,b)=>L.some(s=>{const k=s==='east'||s==='west'?0:1,v=s==='east'?B.x1:s==='west'?B.x0:s==='south'?B.y1:B.y0;return Math.abs(a[k]-v)<BLANK.edge&&Math.abs(b[k]-v)<BLANK.edge});
const blankBox=O=>{const P=O.filter(o=>o.t==='room'&&o.pts).flatMap(o=>o.pts);return P.length?bboxPts(P):null};
/* the planner's own frame, turned by ang: the sides of it that are shut, {front:1, left:1} */
function blankShut(L,ang){if(!L||!L.length)return null;const out={};[['front',0,1],['back',0,-1],['left',-1,0],['right',1,0]].forEach(([k,x,y])=>{const q=arRot([x,y],ang),s=Math.abs(q[0])>0.9?q[0]>0?'east':'west':Math.abs(q[1])>0.9?q[1]>0?'south':'north':'';if(L.includes(s))out[k]=1});return Object.keys(out).length?out:null}
{const f=fillWindows;fillWindows=function(runs,W){const L=blankOf(S.bld),B=L.length&&blankBox(S.objs);if(!B)return f.apply(this,arguments);return f.call(this,runs.filter(r=>!blankOn(L,B,r.a,r.b)),W)}}
/* what stands in those walls, floor by floor: [[floor, side, thing]...] */
function blankFaults(){const L=blankOf(S.bld),out=[];if(!L.length)return out;ensureBld(S);const nm=levelNames(S.bld);S.bld.levels.filter(l=>l.kind!=='B').forEach(l=>{const O=floorObjsOf(S,l.id)||[],B=blankBox(O);if(!B)return;O.filter(o=>isOpening(o)||isVehDoor(o)).forEach(o=>L.forEach(s=>{const k=s==='east'||s==='west',v=s==='east'?B.x1:s==='west'?B.x0:s==='south'?B.y1:B.y0,along=Math.abs(Math.cos((o.r||0)*Math.PI/180))>0.7;if(Math.abs((k?o.x:o.y)-v)<BLANK.edge&&along!==k)out.push([nm[l.id],s,o])}))});return out}
BRIEF_CHECK.blank=()=>{const F=blankFaults(),n=F.length;return{state:n?'not':'met',got:n?ivPl(n,'opening'):'none',why:n?`${ivPl(F.filter(q=>isWin(q[2])).length,'window')} and ${ivPl(F.filter(q=>!isWin(q[2])).length,'door')} stand there, on ${[...new Set(F.map(q=>q[0]))].slice(0,6).join(', ')}`:''}};
