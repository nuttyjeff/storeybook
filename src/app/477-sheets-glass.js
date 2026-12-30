/* ================= drawing sheets: a glass outside is glass on the plan too (26 Dec 2026) =================
   The app gives a building a glass ground floor after its rooms are laid out. The 3D view, the elevations and the sections then leave out the windows drawn in that wall (facGlassWins, 460-facade-windows.js), but
   the floor plan sheet still showed a brick wall with small windows, W1, W1, W1: two buildings in one set. While a sheet is made (shOn, 478-sheets-2-plans.js) such a wall is a glass wall and the windows it
   stands in for are not there: not on the plan, not in the marks and not in the window schedule. The plan itself keeps both, and shows them again under any other facade.
   A wall whose type a person chose is what that person chose */
let SHG={k:'',v:null};
/* the walls of the plan on screen, in a building the app gave its outside (bld.pgl). The windows stay to be seen and picked */
function shGlassSVG(){const b=S.bld,l=b.levels.find(q=>q.id===b.active),keep=S.objs;if(!l||l.kind==='B')return wtSVG();const k=JSON.stringify(keep.filter(o=>o.t==='room'||isWin(o)).map(o=>[o.id,o.pts,o.wt,o.facade,o.x,o.y,o.w,o.r]));try{S.objs=shGlassObjs(l,keep,k);return wtSVG()}finally{S.objs=keep}}
function shGlassObjs(l,objs,key){const b=S.bld;if(!b||!l||l.kind==='B'||!Array.isArray(objs))return objs;const own=objs.filter(r=>r.t==='room'&&r.pts&&FACADES.some(f=>f[0]===r.facade)),fk=facadeAt(b,l);if(!facAllGlass(fk)&&!own.some(r=>facAllGlass(r.facade)))return objs;
  const keep=S.objs,k=[l.id,fk,+P.wall||0,key||PLAN_REV,curTab?curTab.id:'',objs.length].join('|');if(SHG.k===k&&(key||SHG.o===objs))return SHG.v;
  try{S.objs=objs;const no=facGlassWins(b,l),at=facKindAt(own,fk),out=wtOutside(objs),typed=wtHas(objs),v=objs.filter(o=>!no.has(o.id)).map(o=>{if(o.t!=='room'||o.nowall||o.court||o.bridge||!o.pts)return o;const was=wtSides(o),L=was?was.slice():o.pts.map(()=>null);let n=0;
      o.pts.forEach((a,i)=>{const c=o.pts[(i+1)%o.pts.length],len=Math.hypot(c[0]-a[0],c[1]-a[1]),e=L[i];if(len<1||e&&e.k!==undefined&&e.n>=0||!facAllGlass(at((a[0]+c[0])/2,(a[1]+c[1])/2))||!(out(a,c,len)>0.5))return;L[i]=Object.assign({},e,{k:'glass',n:-1});n++});
      return n?Object.assign({},o,{wt:wtKeep(o.pts,L,was&&o.wt.x)}):o});SHG={k,o:objs,v};return v}catch(e){console.error(e);return objs}finally{S.objs=keep}}
