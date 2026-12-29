/* ================= the basement of a long piece of work, drawn once (29 Dec 2026) =================
   A design is worked in parts, and after each turn it is run again from the start with the parts that are ready (480-interview-g-breathe.js). The basement was no such part: it was drawn again in every turn. Since it
   lays out its cars more than once and looks for a further stair it takes longer than a turn, so each turn gave one new part, and a five-storey office drew its basement 74 times. A linked AI was then told that its
   design would make more than 40,000 things, and got nothing. The basement is a part now: it is drawn once for each try of a floor, and put back as it was drawn. The hose walks measured in it
   (fireReach) are parts of their own elsewhere, of some 10 ms each: here they are not, or the work would stop half way through a basement and lose it. */
{const f=siteBasement;siteBasement=function(sp,say,not){const b=S.bld,L=breathPart(`basement ${JSON.stringify(sp.parking)} ${b.levels.length} ${S.objs.length} ${Math.round(Math.abs(polyArea(archOutline(floorObjsOf(S,b.levels[groundI(b)].id)||[])||[[0,0]])))}`,()=>{const T=[],was=BREATH;BREATH=null;try{f.call(this,sp,t=>T.push([t]),(id,t)=>T.push([id,t]))}finally{BREATH=was}return T},
  ()=>({objs:S.objs,bld:S.bld}),q=>{S.objs=q.objs;S.bld=q.bld;/* the caller goes on with the brief it holds */S.bld.siteplan=sp;clashDirty=true});
  SITE_WHY.delete(S.pid+'|parking');L.forEach(q=>q.length>1?not(...q):say(q[0]))}}
