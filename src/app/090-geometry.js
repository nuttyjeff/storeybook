/* ================= geometry ================= */
function rotPt(x,y,cx,cy,deg){const t=deg*Math.PI/180,c=Math.cos(t),s=Math.sin(t),dx=x-cx,dy=y-cy;return[cx+dx*c-dy*s,cy+dx*s+dy*c]}
const rectP=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
function ellP(rx,ry,n){const p=[];n=n||20;for(let i=0;i<n;i++){const t=i/n*Math.PI*2;p.push([Math.cos(t)*rx,Math.sin(t)*ry])}return p}
/* a mirrored item (flip) is drawn mirrored in x: what is not the same on both sides is given so here, for the clash check, the exits, the sheets and 3D alike (26 Dec 2026: the bare corner of a mirrored L desk was tested as the desk) */
const mirL=(o,z)=>o.flip&&(o.shape==='L'||o.shape==='rack')?z.map(p=>p.map(q=>[-q[0],q[1]]).reverse()):z;
function bodyLocal(o){return mirL(o,bodyPlain(o))}
function bodyPlain(o){
  const w=o.w,d=o.d;
  if(ROUND_SHAPES.includes(o.shape))return[ellP(w/2,d/2)];if(o.shape==='star')return starBody(o);
  if(o.shape==='L'){const a=Math.min(o.a||Math.min(w,d)/2,w,d);return[rectP(-w/2,-d/2,w/2,-d/2+a),rectP(-w/2,-d/2+a,-w/2+a,d/2)]}
  /* a corner sofa: a table stands in its crook (495-home-f-lounge.js) */if(o.shape==='hjlso'){const s=Math.min(900,d*0.48),q=Math.min(900,w*0.36);return[rectP(-w/2,-d/2,w/2,-d/2+s),rectP(w/2-q,-d/2+s,w/2,d/2)]}
  return[rectP(-w/2,-d/2,w/2,d/2)];
}
/* overall size of what the 3D model really occupies (eaves, door handles, partition feet, stair enclosure, paper tray, sink tap, bench screens).
   The plan shows it as a dashed outline when it is bigger than the item's own box, and clash checks use it. */
function envOf(o){const w=num(o.w,0),d=num(o.d,0),hw=w/2,hd=d/2,H=num(o.h,0),nm=String(o.name||'').toLowerCase();let x0=-hw,x1=hw,y0=-hd,y1=hd,top=H;
  if(o.t!=='item')return {x0,x1,y0,y1,top,grown:false};
  if(o.shape==='rack'){if(num(o.cf,0)>0)y1+=25;if(num(o.cb,0)>0)y0-=25}
  else if(/guard/.test(nm)){x0-=300;x1+=300;y0-=300;y1+=300}
  else if(/island/.test(nm)){y0-=250;y1+=20}
  else if(/printer|mfd/.test(nm)||o.code==='MFD'){y1+=80}
  else if(/partition panel/.test(nm)&&d<400){y0=Math.min(y0,-200);y1=Math.max(y1,200)}
  else if(o.shape==='stair'){x0-=150;x1+=150;y0-=150}
  else if(/sink/.test(nm)){y1+=20;top=H+262}
  if(/bench/.test(nm)&&o.shape!=='set')top=H+355;
  if(/cylinder/.test(nm))top=H+70;
  /* a tilted bullet camera hangs lower than its own height */let under=null;if(o.shape==='cctvb'){const t=num(o.tilt,20)*Math.PI/180,hh=Math.max(10,H||50);under=Math.round(hh*Math.cos(t)+d*Math.sin(t))}
  return {x0,x1,y0,y1,top,under,grown:x0<-hw||x1>hw||y0<-hd||y1>hd}}
function envLocal(o){const e=envOf(o);return e.grown?[rectP(e.x0,e.y0,e.x1,e.y1)]:bodyLocal(o)}
function zoneLocal(o){return mirL(o,zonePlain(o))}
function zonePlain(o){
  const w=o.w,d=o.d,z=[];
  if(o.shape==='round'){if(o.cf>0)z.push(ellP(w/2+o.cf,d/2+o.cf));return z}
  if(doorLeaf(o)&&isDoorItem(o))return doorZone(o);if(o.shape==='door'||o.shape==='door2'){const s=o.cf||w;z.push(rectP(-w/2,d/2,w/2,d/2+(o.shape==='door2'?o.wide||Math.min(s,w/2):s)));return z}
  /* a vehicle comes through: clear a metre inside */if(o.shape==='doorv'){z.push(rectP(-w/2,-d/2-1000,w/2,-d/2));return z}
  if(o.shape==='L'){const a=Math.min(o.a||Math.min(w,d)/2,w,d);if(o.cf>0)z.push(rectP(-w/2+a,-d/2+a,w/2,-d/2+a+o.cf));return z}
  if(o.shape==='rack'){
    /* racks: clear_front_mm and clear_back_mm are door leaf widths. The swing is a quarter circle of that radius from the hinge.
       A leaf half the rack width or less means split doors, hinged at both corners. */
    const sweep=(y,sg,R)=>{if(!(R>0))return;const leaf=(hx,dir)=>{const p=[[hx,y]];for(let i=0;i<=8;i++){const t=i/8*Math.PI/2;p.push([hx+dir*R*Math.cos(t),y+sg*R*Math.sin(t)])}z.push(p)};
      if(R<=w/2+1){leaf(-w/2,1);leaf(w/2,-1)}else leaf(-w/2,1)};
    sweep(d/2,1,o.cf);sweep(-d/2,-1,o.cb);return z}
  if(o.cf>0)z.push(rectP(-w/2,d/2,w/2,d/2+o.cf));
  if(o.cb>0)z.push(rectP(-w/2,-d/2-o.cb,w/2,-d/2));
  return z;
}
const toW=(o,poly)=>poly.map(p=>{const q=rotPt(p[0],p[1],0,0,o.r||0);return[q[0]+o.x,q[1]+o.y]});
function bboxPts(pts){let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity;pts.forEach(p=>{if(p[0]<a)a=p[0];if(p[1]<b)b=p[1];if(p[0]>c)c=p[0];if(p[1]>d)d=p[1]});return{x0:a,y0:b,x1:c,y1:d}}
function objPts(o){
  if(o.t==='item')return toW(o,rectP(-o.w/2,-o.d/2,o.w/2,o.d/2));
  if(o.t==='room')return o.pts;
  if(o.t==='wall')return wallPathPts(o);
  if(o.t==='text'){const w=(o.text||'').length*o.size*0.55,h=o.size;const q=rectP(o.x-w/2,o.y-h/2,o.x+w/2,o.y+h/2);return o.r?q.map(p=>rotPt(p[0],p[1],o.x,o.y,o.r)):q}
  if(o.t==='dim')return[o.a,o.b];
  if(o.t==='trunk')return o.pts;
  return[];
}
const objBox=o=>{const b=bboxPts(objPts(o));if(o.t==='wall'){const h=(o.th||0)/2;b.x0-=h;b.y0-=h;b.x1+=h;b.y1+=h}return b};
const isWallish=o=>o.t==='room'||o.t==='wall';
/* a room made by closing a wall keeps following that wall's curves and corners */
/* a new corner where the wall (or room edge) was double-clicked; a curved side splits into two arcs on the same circle */
/* after a wall or room is reshaped, doors, windows and wall FCUs that sat on a changed edge move with it */
/* ob: how far each side bowed before, when that has changed too. A bowed side is followed along its arc: the same share of its length, the same distance off it, turned as it turns there */
function followWall(o,old,skip,ob){if(!old||!o.pts||o.spline)return;const bow=(L,i)=>o.t==='wall'&&L&&+L[i]||0;const closed=o.t==='room'||!!o.closed,n=old.length;if(o.pts.length!==n)return;
  const segs=[];for(let i=0;i<(closed?n:n-1);i++){const j=(i+1)%n,a=old[i],b=old[j],A=o.pts[i],B=o.pts[j];const h0=bow(ob||o.bulge,i),h1=bow(o.bulge,i);if(a[0]===A[0]&&a[1]===A[1]&&b[0]===B[0]&&b[1]===B[1]&&h0===h1)continue;segs.push([a,b,A,B,h0,h1])}
  if(!segs.length)return;const tol=Math.max(o.th||0,P.wall||0,150)/2+200;
  S.objs.filter(x=>(isOpening(x)||isWallMount(x))&&!(skip&&skip(x))).forEach(x=>{for(const[a,b,A,B,h0,h1]of segs){if(h0||h1){if(arcFollow(x,a,b,A,B,h0,h1,tol))break;continue}const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)continue;const ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,dx=x.x-a[0],dy=x.y-a[1],al=dx*ux+dy*uy,pd=-dx*uy+dy*ux;
    if(al<-50||al>L+50||Math.abs(pd)>tol+(x.d||0)/2)continue;const L2=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L2<1)continue;const vx=(B[0]-A[0])/L2,vy=(B[1]-A[1])/L2,t=Math.max(0,Math.min(L2,al/L*L2));
    x.x=Math.round(A[0]+vx*t-vy*pd);x.y=Math.round(A[1]+vy*t+vx*pd);const da=(Math.atan2(vy,vx)-Math.atan2(uy,ux))*180/Math.PI;x.r=Math.round(((x.r||0)+da)%360*10)/10;break}});clashDirty=true}
/* what sits in a side that is or was bowed; false when it is not in it */
function arcFollow(x,a,b,A,B,h0,h1,tol){const g0=arcGeom(a,b,h0),g1=arcGeom(A,B,h1);if(g0.len<1||g1.len<1)return false;
  /* the share along it, and how far off to its left */let f,off;const L=g0.L,ux=(b[0]-a[0])/L,uy=(b[1]-a[1])/L,dir=(g,P,Q,t)=>g.straight?Math.atan2(Q[1]-P[1],Q[0]-P[0]):g.ta+g.sweep*t+(g.sweep>0?1:-1)*Math.PI/2;
  if(g0.straight){const dx=x.x-a[0],dy=x.y-a[1],al=dx*ux+dy*uy;if(al<-50||al>L+50)return false;f=al/L;off=-dx*uy+dy*ux}
  else{let t=Math.atan2(x.y-g0.C[1],x.x-g0.C[0])-g0.ta;const s=Math.sign(g0.sweep);while(t*s<-Math.PI)t+=2*Math.PI*s;while(t*s>2*Math.PI)t-=2*Math.PI*s;if(t*s<0&&t*s+2*Math.PI<=Math.abs(g0.sweep)+0.02)t+=2*Math.PI*s;f=t/g0.sweep;if(f*g0.len<-50||(f-1)*g0.len>50)return false;off=(Math.hypot(x.x-g0.C[0],x.y-g0.C[1])-g0.r)*-s}
  if(Math.abs(off)>tol+(x.d||0)/2)return false;f=Math.max(0,Math.min(1,f));const d0=dir(g0,a,b,f),d1=dir(g1,A,B,f),p=g1.straight?[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f]:(t=>[g1.C[0]+Math.cos(t)*g1.r,g1.C[1]+Math.sin(t)*g1.r])(g1.ta+g1.sweep*f);
  x.x=Math.round(p[0]-Math.sin(d1)*off);x.y=Math.round(p[1]+Math.cos(d1)*off);x.r=((Math.round(((x.r||0)+(d1-d0)*180/Math.PI)*10)/10)%360+360)%360;return true}
/* a four-corner room (or closed wall) with square corners: dragging one corner keeps it a rectangle, the opposite corner stays put */
function rectFrame(o,i){const P=o.pts;if(!P||P.length!==4||!(o.t==='room'||(o.t==='wall'&&o.closed&&!o.spline&&!(o.bulge||[]).some(x=>x))))return null;
  for(let k=0;k<4;k++){const a=P[(k+3)%4],b=P[k],c=P[(k+1)%4],ux=a[0]-b[0],uy=a[1]-b[1],vx=c[0]-b[0],vy=c[1]-b[1],L1=Math.hypot(ux,uy),L2=Math.hypot(vx,vy);if(L1<1||L2<1||Math.abs((ux*vx+uy*vy)/(L1*L2))>0.02)return null}
  const iC=(i+2)%4,iB=(i+1)%4,iD=(i+3)%4,C=P[iC],nb=P[iB],nd=P[iD],LB=Math.hypot(nb[0]-C[0],nb[1]-C[1]),LD=Math.hypot(nd[0]-C[0],nd[1]-C[1]);
  return{C:C.slice(),iB,iD,u:[(nb[0]-C[0])/LB,(nb[1]-C[1])/LB],v:[(nd[0]-C[0])/LD,(nd[1]-C[1])/LD]}}
function insertCorner(o,w,tol){const segs=o.t==='room'?o.pts.map((p,i)=>[p,o.pts[(i+1)%o.pts.length],i]):rawSegs(o);if(!segs.length)return false;
  let best=null;segs.forEach(([a,b,i])=>{const h=o.t==='wall'&&!o.spline?segBulge(o,i):0;const q=h?arcPoints(a,b,h):[a,b];const pr=polyProj(q,w);if(!best||pr.d<best.d)best={i,a,b,h,q,pr,d:pr.d}});
  if(o.spline){const full=wallPathPts(o).concat(o.closed?[o.pts[0]]:[]),pr=polyProj(full,w);if(pr.d>(tol||fs(12)))return false;best.P=polyAt(full,pr.s).p}else{if(best.d>(tol||fs(12)))return false;best.P=polyAt(best.q,best.pr.s).p}
  const P=[Math.round(best.P[0]),Math.round(best.P[1])];if(Math.hypot(P[0]-best.a[0],P[1]-best.a[1])<50||Math.hypot(P[0]-best.b[0],P[1]-best.b[1])<50)return false;
  checkpoint();const i=best.i;o.pts.splice(i+1,0,P);
  if(o.t==='wall'&&o.bulge){const h=best.h;let b1=0,b2=0;if(h){const g=arcGeom(best.a,best.b,h);const sag=c=>Math.sign(h)*(g.r-Math.sqrt(Math.max(0,g.r*g.r-c*c/4)));b1=sag(Math.hypot(P[0]-best.a[0],P[1]-best.a[1]));b2=sag(Math.hypot(best.b[0]-P[0],best.b[1]-P[1]))}
    while(o.bulge.length<o.pts.length-1)o.bulge.push(0);o.bulge.splice(i,1,b1,b2)}
  markDirty();clashDirty=true;render();renderInspector();schedule3D();toast('Corner added · drag it to reshape');return true}
/* the outline a room takes from the closed wall it follows (the wall's inner face); null when the wall gives none */
function linkPts(w){const q=wallPathPts(w).filter((p,i,a)=>i===0||Math.hypot(p[0]-a[i-1][0],p[1]-a[i-1][1])>1);
  if(q.length>2&&Math.hypot(q[0][0]-q.at(-1)[0],q[0][1]-q.at(-1)[1])<1)q.pop();return q.length<3?null:insetPoly(q,(w.th||0)/2)}
function syncLinkedRooms(objs){objs=Array.isArray(objs)?objs:S.objs;objs.forEach(r=>{if(r.t!=='room'||!r.link)return;const w=objs.find(o=>o.id===r.link);if(!w||w.t!=='wall'||!w.closed){delete r.link;return}
  const key=JSON.stringify([w.pts,w.bulge||0,w.th,!!w.spline]);if(r._lk===key)return;const q=linkPts(w);
  if(!q)return;r.pts=q;Object.defineProperty(r,'_lk',{value:key,writable:true,enumerable:false,configurable:true})})}
