/* ================= the first look at a tall or a large building of homes: low, with the sky over it (27 Dec 2026) =================
   From 20 degrees up a tower shows its roof, its glass mirrors the ground, and the horizon lies behind the bar at the top. Sales pictures stand low. So a building of homes that is tall or stands on a large
   plot is seen from 7 degrees up: the same side as ever, all of it and of its plot in the view, and air over its top. This is what Building opens with and what Perspective goes back to, as before the same
   view; Top down, orbit and zoom are as they were. Every other building opens as it always did. */
const EYE_VIEW={up:7,tall:8,wide:80,air:0.07};
const frameEyeOn=()=>bldView&&homesOn()&&!BV.xray&&!BV.explode&&!BV.campus&&!BV.cut&&!!T3.box&&(S.bld.levels.filter(l=>l.kind!=='B').length>=EYE_VIEW.tall||Math.max(T3.box[0],T3.box[2])>=EYE_VIEW.wide);
/* the direction and the corners for frameFit (491-ease-frame.js), or null: each floor by the box of its own things, so that a tower on a wide plot is not framed as a block as wide as the plot */
function frameEye(){if(!frameEyeOn()||!T3.bldPick||!T3.bldPick.length)return null;const s=0.001,C=T3.controls.target,H=T3.box[1],pts=[],nb=S.bld.levels.filter(l=>l.kind==='B').length;T3.bldPick.forEach((q,i)=>{if(i<nb||!q.B)return;const y=q.y*s-C.y,B=q.B;[[B.x0,B.y0],[B.x1,B.y0],[B.x1,B.y1],[B.x0,B.y1]].forEach(p=>{pts.push([p[0]*s-C.x,y,p[1]*s-C.z]);if(i===nb)pts.push([p[0]*s-C.x,-C.y,p[1]*s-C.z])})});if(!pts.length)return null;
  const t=T3.bldPick[T3.bldPick.length-1].B;[[t.x0,t.y0],[t.x1,t.y0],[t.x1,t.y1],[t.x0,t.y1]].forEach(p=>pts.push([p[0]*s-C.x,H/2+H*EYE_VIEW.air,p[1]*s-C.z]));const x=1.25,z=1.6;return[[x,Math.hypot(x,z)*Math.tan(EYE_VIEW.up*Math.PI/180),z],pts]}
