/* ================= labels on the plan keep off each other ================= */
/* Service labels, device labels and furniture names sat on room names and areas (BACKLOG, Demo leftovers, 20 Dec 2026). In order of who gives way:
     a room's name and area stand in the middle of the room, unless a duct, a device or a riser on show is there: then they move to the nearest place in
       the room that is clear, or stay in the middle when there is none. They have a halo of the paper's colour, so a line under them does not cross them out
     a run's code keeps clear of them (454-services-ends.js)
     a device's code goes to the first free side of the device, or is left out (the legend and Details still name it); a label the user typed always shows
     a furniture name that would sit on a room's name is left out; a label the user typed always shows */
/* what a room's text keeps off: [{seg}|{box}], for the draw under way */
var roomLblAt=new Map();
function roomLblBlocks(){if(!LY('svc'))return[];const out=[];S.objs.forEach(o=>{if(!visible(o))return;
  if(svcRun(o)&&svcHas(o.sys)){const w=Math.max(20,+o.w||150);if(w*V.k<4)return;for(let i=0;i<o.pts.length-1;i++)out.push({a:o.pts[i],b:o.pts[i+1],r:w/2})}
  else if((isDev(o)&&!isDevFloor(o))||isRiser(o)){const h=Math.max(o.w,o.d,fs(10))/2;out.push({x0:o.x-h,y0:o.y-h,x1:o.x+h,y1:o.y+h})}});return out}
/* a straight piece crosses a box widened by its half width */
function segHitsBox(a,b,r,B){let t0=0,t1=1;const d=[b[0]-a[0],b[1]-a[1]];for(const[p,q]of[[-d[0],a[0]-B.x0+r],[d[0],B.x1+r-a[0]],[-d[1],a[1]-B.y0+r],[d[1],B.y1+r-a[1]]]){if(Math.abs(p)<1e-9){if(q<0)return false}else{const t=q/p;if(p<0)t0=Math.max(t0,t);else t1=Math.min(t1,t)}if(t0>t1)return false}return true}
/* where each room's text goes, worked out at the start of a draw */
function roomLblPlace(){roomLblAt=new Map();roomLblOn=new Set();let K;try{K=roomLblBlocks()}catch(e){console.error(e);return}if(!K.length)return;
  S.objs.forEach(o=>{if(o.t!=='room'||!o.pts||o.pts.length<3)return;const c=roomLblPt(o.pts),B=svcRoomLblBox(o,c);if(!B)return;const b=bboxPts(o.pts),N=K.filter(q=>q.a?segHitsBox(q.a,q.b,q.r,b):svcHitBox(q,b));if(!N.length)return;
    const free=(dx,dy)=>{const X={x0:B.x0+dx,y0:B.y0+dy,x1:B.x1+dx,y1:B.y1+dy};if((dx||dy)&&![[X.x0,X.y0],[X.x1,X.y0],[X.x1,X.y1],[X.x0,X.y1]].every(p=>pointInPoly(p[0],p[1],o.pts)))return false;return!N.some(q=>q.a?segHitsBox(q.a,q.b,q.r,X):svcHitBox(q,X))};
    if(free(0,0))return;const h=(B.y1-B.y0)/2,w=(B.x1-B.x0)/2,T=[];for(let i=-8;i<=8;i++)for(let j=-6;j<=6;j++)T.push([j*w/2,i*h/2]);
    T.sort((p,q)=>Math.hypot(p[0],p[1])-Math.hypot(q[0],q[1])||q[1]-p[1]);const t=T.find(p=>free(p[0],p[1]));if(t)roomLblAt.set(o.id,[c[0]+t[0],c[1]+t[1]]);else roomLblOn.add(o.id)})}
/* a room's text point: its middle, or where it was moved to */
const roomLblC=o=>roomLblAt.get(o.id)||roomLblPt(o.pts);
/* the text boxes taken so far in this draw: room text, riser labels, run labels, then each device's label as it is placed */
var lblTaken=null;
/* a device's code: the first of its places (the usual one first) that is free. P: [[x, y, anchor]] */
function devLblAt(P,txt,own){if(!lblTaken)return P[0];const f=fs(9),box=q=>{const hl=String(txt).length*f*0.31+f*0.3,cx=q[2]==='start'?q[0]+hl:q[2]==='end'?q[0]-hl:q[0];return svcTxtBox(cx,q[1],txt,f,0)},q=P.find(p=>!lblTaken.some(b=>svcHitBox(box(p),b)))||(own?P[0]:null);if(q)lblTaken.push(box(q));return q}
/* true when a furniture name at x, y would sit on a room's name or area */
function itemLblHidden(o,B,x,y,txt,size,g){return!!B.length&&!o.label&&(b=>B.some(q=>svcHitBox(q,b)))(svcTxtBox(x,y,txt,size,g))}
{const st=document.createElement('style');st.textContent='.room-lbl,.room-area{paint-order:stroke;stroke:var(--paper);stroke-width:.24em;stroke-linejoin:round;stroke-opacity:.85}';document.head.appendChild(st)}
