/* ================= the columns of a building with cars under it (29 Dec 2026) =================
   The owner's rule for a basement car park: the columns of the floors above go straight down, and as many cars as can be are fitted between them. So the lines are those of the building above ground, as they
   would be with no basement at all, and nothing is moved for a car. Where the basement runs past the building, lines of its own carry the part outside, and stop at the ground. (From 27 to 29 December 2026 the
   lines were set for the cars first; that was taken out.)
     carsUnder()              the parking asked for under this building, or null
     strOwnLines(C, F)        {X, Y}: the lines of the floors above ground
     strCellarLines(C, L, pts) those lines, and more of them out to the edges of a basement of this outline (its rooms, to the middle of the walls; the turn at the foot of a ramp and a further stair are outside them) */
const carsUnder=()=>{const p=S.bld&&S.bld.siteplan&&S.bld.siteplan.parking;return p&&p.kind==='basement'&&p.lots>0?p:null};
/* a planter, a rug or a picture is put down after the cars are laid out, and moves to suit a column: it does not move the lines */const strDecor=o=>/^(planter|rug|framed picture|coffee table)\b/i.test(o.name||'');
function strOwnLines(C,F){const U=(F||strReadFloors()).filter(f=>!f.bas&&f.pl.length).map(f=>f.things.some(q=>strDecor(q.o))?Object.assign({},f,{things:f.things.filter(q=>!strDecor(q.o))}):f),cor=fireCfg().corridor;if(!U.length)return null;let X=strLines(U,0,C,[],cor),Y=strLines(U,1,C,[],cor);for(let k=0;k<2;k++){X=strLines(U,0,C,Y,cor);Y=strLines(U,1,C,X,cor)}return X.length&&Y.length?{X,Y}:null}
function strCellarLines(C,L,pts){const z=bboxPts(pts),ins=C.col/2+(P.wall||150)-(S.wallT||P.wall||150)/2,more=(A,lo,hi)=>{const a=A[0],b=A[A.length-1],p=Math.round(lo+ins),q=Math.round(hi-ins),none=()=>0;/* a strip under a metre beside the last line hangs on it */return[...(a-p>=1000?[p,...strFill(p,a,C,none)]:[]),...A,...(q-b>=1000?[...strFill(b,q,C,none),q]:[])]};return{X:more(L.X,z.x0,z.x1),Y:more(L.Y,z.y0,z.y1)}}
/* lines that are settled */
{const f=strLines;strLines=function(F,ax,C){return C.lines?C.lines[ax].slice():f.apply(this,arguments)}}
{const f=strGridPlanG;strGridPlanG=function*(C){if(C.lines||!carsUnder()||!S.bld.levels.some(l=>l.kind==='B'))return yield* f(C);let L=null;const F=strReadFloors();yield;const own=strOwnLines(C,F),B=F.filter(q=>q.bas).flatMap(q=>q.rooms.filter(r=>r.spid!=='parking-bay'&&/* a further stair outside its wall */r.spid!=='cellar-core').flatMap(r=>r.pts));if(own&&B.length)L=strCellarLines(C,own,B);yield;return yield* f(L?Object.assign({},C,{lines:[L.X,L.Y]}):C)}}
