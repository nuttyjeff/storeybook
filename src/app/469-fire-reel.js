/* ================= a hose reel for every part of a floor (28 Dec 2026) =================
   Past the exit doors a reel was kept only when it shortened the longest walk in some room. In a shed of one hall the far corners are two: one reel mends one of them, the longest walk stays as it was,
   and so nothing was drawn, with 62 m to a reel where rule MEC-43 allows 36. Such a floor is now covered as it is for the extinguishers (fireCover, 469-fire-c-places.js): by how much of it each reel
   brings within reach, on a wall, else on the face of a column, else on a stand of its own in front of the glass (a starting value: SS 575 is not read).
     fireReelMore(objs, add, have, w)   puts the reels still needed in add: {w: the reach after them, bare: the place no reel can be put for, or null}
     fireReelDoor(objs, d, l, q0)       the one of an exit door with no clear wall within 5 m: on a column there, else on a stand. {o, cmd} or null */
function fireReelMore(objs,add,have,w){const at0=add.length,c=fireCover(objs.concat(add.map(a=>a.o)),{code:'HREEL',lim:FIRE_V.reel,have:have.concat(add.map(a=>a.o)),pen:r=>{const p=fireReelPen(r,null);return p==null?null:p<=800?0:p},stand:1});add.push(...c.add);const all=have.concat(add.map(a=>a.o)),v=add.length>at0?fireReach(objs,all.map(fireFront)):w;
  return{w:v,bare:v&&v.worst>FIRE_V.reel&&c.at||null}}
const fireReelOff=add=>({col:add.filter(a=>a.cmd.on_column&&!a.cmd.stand).length,post:add.filter(a=>a.cmd.stand).length});
function fireReelDoor(objs,d,l,q0){const q=Object.assign({near:[d.o.x,d.o.y],max:FIRE_V.door-50,pen:r=>fireReelPen(r,d.room),score:(x,y)=>{const m=Math.hypot(x-d.o.x,y-d.o.y);return m<=FIRE_V.door-450?m:null}},q0),c=fireOnCol(objs,l,q),p=c||fireSpot(objs,l.w,l.d,Object.assign({},q,{glass:1}));return p?firePutAt('HREEL',c?p:Object.assign(p,{post:1})):null}
/* why there is none, and where they stand when it is not a wall */
const fireReelBare=r=>r.bare?` There is no clear wall or column for one near (${r.bare.map(Math.round).join()}): something stands in front of every one. Move it, then ask for the hose reels again.`:'';
const fireReelStand=n=>[n.col?`${n.col} on the face of a column`:'',n.post?`${n.post} on a stand of ${n.post>1?'their':'its'} own in front of the glass, where no wall is clear`:''].filter(Boolean).join(' and ');
/* ---- a landing valve where the stair has no walls of its own yet ----
   In a basement car park the main comes down beside a stair that is drawn without a room. Its valve was put on the nearest wall, 5 m off, and the far corner was then 42 m from it. Now it hangs on the main itself */
const fireWallAt=(objs,e)=>objs.some(o=>(o.t==='room'&&!o.nowall||o.t==='wall')&&o.pts&&o.pts.some((p,i)=>(i+1<o.pts.length||o.t==='room'||o.closed)&&segDist(e[0],e[1],p,o.pts[(i+1)%o.pts.length])<250));
const fireValveBare=(m,e)=>{const l=aiLib('LVAL'),n=m.W.n;return{do:'place',code:'LVAL',x:Math.round(e[0]+n[0]*l.d/2),y:Math.round(e[1]+n[1]*l.d/2),rotation:((Math.round(Math.atan2(n[1],n[0])*180/Math.PI-90)%360)+360)%360,on_column:true,stand:true,height:+l.mz||900,laid:true}};
