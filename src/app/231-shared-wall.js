/* ================= the wall between two rooms (ten jobs walked as a user would, 26 Dec 2026: "no single action moves the wall between two rooms") =================
   A wall between rooms is no object of its own: it is a side of each of them. Dragging it moved one whole room, left a gap on one side and covered the neighbour on the
   other. Now the wall itself goes, square to its own line, as an edge does in SketchUp: with Select press on it and drag, or with Move click it and click where it goes.
     what goes      every room side and drawn wall on that line that lies along the wall pressed, so a wall with two rooms on one side moves both of their sides
     the ends       each corner slides along the wall it meets there, so a room keeps its other walls where they are and as they run
     with it        the doors, windows and things hung on it. A door in a wall beside it that would end up in its way slides along just far enough; windows stay
     stops          before a room it makes smaller would be under SW_MIN deep, and where a fitted conference room says its furniture ends (447)
   Alt, a set or a group picked together, and the padlock work as before: the room goes as one. Plan view only: in 3D a wall is pulled with Push/Pull. */
const SW_MIN=500,/* mm, a limit of this tool and not a rule */SW_ON=5;
/* every straight side on the open floor that a room or a drawn wall gives */
function swSides(){const out=[];S.objs.forEach(o=>{if(!o.pts||!visible(o)||o.site)return;if(o.t==='room'){const sg=polyArea(o.pts)>0?1:-1;o.pts.forEach((a,i)=>out.push({o,i,a,b:o.pts[(i+1)%o.pts.length],th:0,room:sg,ghost:!!o.link}))}
    else if(o.t==='wall'&&!o.spline)rawSegs(o).forEach(([a,b,i])=>{if(!segBulge(o,i))out.push({o,i,a,b,th:+o.th||0})})});return out.filter(q=>Math.hypot(q.b[0]-q.a[0],q.b[1]-q.a[1])>50)}
/* the wall under a point, when it stands between two rooms: {u: along it, n: square to it, p: a point on it, m: the sides that go}. o: what was pressed; tol: how near, mm */
function swAt(w,o,tol){if(!o||!isWallish(o)||o.site||S.locked||!o.pts||!o.pts.some((a,i)=>segDist(w[0],w[1],a,o.pts[(i+1)%o.pts.length])<=Math.max(o.th||0,P.wall||0)/2+tol))return null;const all=swSides(),near=all.filter(q=>q.o===o&&segDist(w[0],w[1],q.a,q.b)<=Math.max(q.th/2,o.t==='room'&&!o.nowall?(P.wall||0)/2:0)+tol).sort((p,q)=>segDist(w[0],w[1],p.a,p.b)-segDist(w[0],w[1],q.a,q.b))[0];
  if(!near)return null;const L=Math.hypot(near.b[0]-near.a[0],near.b[1]-near.a[1]),u=[(near.b[0]-near.a[0])/L,(near.b[1]-near.a[1])/L],n=[-u[1],u[0]],p=near.a,off=q=>(q[0]-p[0])*n[0]+(q[1]-p[1])*n[1],al=q=>(q[0]-p[0])*u[0]+(q[1]-p[1])*u[1];
  /* those that run its way, with how far off its line they are, where along it, and on which side the room lies */
  const run=all.map(q=>{const f=off(q.a),g=off(q.b);if(Math.abs(f-g)>SW_ON)return null;const s=al(q.a),e=al(q.b);return Object.assign(q,{f:(f+g)/2,s:Math.min(s,e),e:Math.max(s,e),in:q.room?(e>s?q.room:-q.room):0})}).filter(Boolean),
    on=(x,y)=>Math.abs(x.f-y.f)<=(x.th||y.th?(x.th+y.th)/2+30:SW_ON),meet=(x,y)=>on(x,y)&&Math.min(x.e,y.e)-Math.max(x.s,y.s)>10;
  /* the sides that belong together, found one from another: along each other, or two of one outline that carry straight on */
  const m=[near],has=new Set(m);for(let i=0;i<m.length;i++)run.forEach(q=>{if(!has.has(q)&&(meet(q,m[i])||q.o===m[i].o&&on(q,m[i])&&Math.min(Math.abs(q.s-m[i].e),Math.abs(q.e-m[i].s))<1)){has.add(q);m.push(q)}});
  /* a room on either side of the very place pressed */const at=al(w),here=m.filter(q=>q.room&&q.s<=at+1&&q.e>=at-1);if(!here.some(q=>q.in>0)||!here.some(q=>q.in<0))return null;
  return{u,n,p:p.slice(),m:m.filter(q=>!q.ghost),al,off,rooms:[...new Set(m.filter(q=>q.room).map(q=>q.o))]}}
/* how far a door lies from the line a corner slides along */
const swFromLine=(o,c)=>{const l=Math.hypot(c.k[0],c.k[1])||1;return Math.abs((o.x-c.v[0])*c.k[1]-(o.y-c.v[1])*c.k[0])/l};
/* what the press takes hold of. null: nothing of this kind, and the press is what it always was */
function swGrab(w,o,ev){if(!o||ev.altKey||addMod(ev)||(sel.size>1&&sel.has(o.id)))return null;const G=groupOf(o);if(G.length>1&&!(typeof SU!=='undefined'&&SU&&SU.gctx&&o.gid===SU.gctx))return null;
  /* never most of a small room: a press well inside it is a press on the room */const b=objBox(o),W=swAt(w,o,Math.min(fs(TOUCH&&ev.pointerType!=='mouse'?12:6),o.t==='room'?Math.min(b.x1-b.x0,b.y1-b.y0)*0.15:1e9));if(!W||!W.m.length)return null;
  const{u,n}=W,cor=[],half=Math.max(P.wall||0,...W.m.map(q=>q.th))/2;let lo=-1e9,hi=1e9;const by=new Map();W.m.forEach(q=>{if(!by.has(q.o))by.set(q.o,new Set());by.get(q.o).add(q.i)});
  /* a corner: which way it slides, and how far each way before the side beside it is used up */const slide=(o,j,z,room)=>{const v=o.pts[j],dx=v[0]-z[0],dy=v[1]-z[1],l=Math.hypot(dx,dy)||1,c=(dx*n[0]+dy*n[1])/l;if(Math.abs(c)<0.17){cor.push({o,j,v:v.slice(),k:n});return}cor.push({o,j,v:v.slice(),k:[dx/l/c,dy/l/c],z:z.slice()});const room1=Math.max(0,(l-(room?SW_MIN:150))*Math.abs(c));if(c>0)lo=Math.max(lo,-room1);else hi=Math.min(hi,room1)};
  by.forEach((I,o)=>{const N=o.pts.length,ring=o.t==='room'||o.closed;I.forEach(i=>[[i,(i-1+N)%N,i>0||ring],[(i+1)%N,(i+1)%N,i<N-2||ring]].forEach(([j,sg,more])=>{if(cor.some(c=>c.o===o&&c.j===j))return;const beside=!more||I.has(sg)||o.t==='wall'&&segBulge(o,sg);if(beside){cor.push({o,j,v:o.pts[j].slice(),k:n});return}slide(o,j,o.pts[j===i?(j-1+N)%N:(j+1)%N],o.t==='room')}))});
  /* the free end of a drawn wall that stands against this one stays against it */const range=(s,x)=>W.m.some(q=>s>q.s-x&&s<q.e+x);S.objs.forEach(o=>{if(o.t!=='wall'||o.site||o.spline||o.closed||!o.pts||o.pts.length<2||!visible(o)||by.has(o))return;[[0,1],[o.pts.length-1,o.pts.length-2]].forEach(([j,z])=>{if(Math.abs(W.off(o.pts[j]))<=half+30&&range(W.al(o.pts[j]),30)&&!segBulge(o,Math.min(j,z))&&Math.abs(((o.pts[z][0]-o.pts[j][0])*n[0]+(o.pts[z][1]-o.pts[j][1])*n[1]))>100)slide(o,j,o.pts[z],false)})});
  /* what sits in it or hangs on it, and the doors in the walls it slides along */const lies=(o,v)=>{const r=(o.r||0)*Math.PI/180;return Math.abs(Math.cos(r)*v[0]+Math.sin(r)*v[1])>0.95},conf=W.rooms.map(r=>r.link?null:confRsStart(r,true)).filter(Boolean),kit=new Set(conf.flatMap(c=>c.items.map(i=>i.o.id))),
    take=S.objs.filter(o=>o.t==='item'&&!kit.has(o.id)&&(isOpening(o)||isWallMount(o))&&visible(o)&&lies(o,u)&&Math.abs(W.off([o.x,o.y]))<=half+(isOpening(o)?150:(+o.d||0)/2+60)&&range(W.al([o.x,o.y]),0)),ride=carpRiders(take.filter(isCarp),new Set(take.map(o=>o.id))),had=new Set(take.concat(ride).map(o=>o.id)),
    /* a door in the wall beside, on the line one of the corners slides along: [door, x, y, how far from this wall, how near this wall may come to its middle] */
    push=S.objs.filter(o=>o.t==='item'&&!had.has(o.id)&&!kit.has(o.id)&&isDoorish(o)&&visible(o)&&lies(o,n)&&cor.some(c=>c.z&&!c.o.nowall&&swFromLine(o,c)<=250)).map(o=>[o,o.x,o.y,W.off([o.x,o.y]),(+o.w||900)/2+half+20]);
  /* no further than leaves such a door room before the next corner */push.forEach(([o,,,f,h])=>cor.forEach(c=>{if(!c.z||c.o.nowall||swFromLine(o,c)>250)return;const z=W.off(c.z);if(z>0&&f>0&&f<z)hi=Math.min(hi,Math.max(0,z-2*h));else if(z<0&&f<0&&f>z)lo=Math.max(lo,Math.min(0,z+2*h))}));
  return{m:'swall',w0:w,W,cor,take:take.concat(ride).map(o=>[o,o.x,o.y]),push,conf,lo,hi,d:0,moved:false,sx:ev.clientX,sy:ev.clientY}}
/* the wall at d mm from where it stood */
function swPut(g,d){const put=d=>{g.cor.forEach(c=>{c.o.pts[c.j]=[Math.round(c.v[0]+c.k[0]*d),Math.round(c.v[1]+c.k[1]*d)]})},{n}=g.W;put(d);
  /* a fitted conference room carries its kit and says where it stops: then the wall stops there for both rooms */g.conf.forEach(c=>{const at=()=>{const q=g.cor.find(x=>x.o===c.room);return(q.o.pts[q.j][0]-q.v[0])*n[0]+(q.o.pts[q.j][1]-q.v[1])*n[1]};confRsDrag(c);const got=at();if(Math.abs(got-d)>1){d=Math.round(got);put(d);confRsDrag(c)}});
  g.take.forEach(([o,x,y])=>{o.x=Math.round(x+n[0]*d);o.y=Math.round(y+n[1]*d)});
  g.push.forEach(([o,x,y,f,h])=>{const go=f>0&&d>0?Math.max(0,d+h-f):f<0&&d<0?Math.min(0,d-h-f):0;o.x=Math.round(x+n[0]*go);o.y=Math.round(y+n[1]*go)});g.d=d;clashDirty=true}
function swMove(g,w,ev){const{n,u,p}=g.W;let d=(w[0]-g.w0[0])*n[0]+(w[1]-g.w0[1])*n[1];if(!g.moved&&Math.hypot(ev.clientX-g.sx,ev.clientY-g.sy)<4)return;
  guideSVG='';if(P.snap&&!ev.altKey)d=Math.round(d/P.snapSize)*P.snapSize;d=Math.round(d);
  /* in line with another wall or corner, as every other move */if(P.osnap&&!ev.altKey){const ax=Math.abs(n[0])>0.9999?0:Math.abs(n[1])>0.9999?1:-1;if(ax>=0){const mine=new Set(g.W.m.map(q=>q.o.id)),T=swLines(mine,ax),k=p[ax],sg=n[ax];let b=null;T.forEach(t=>{const e=(t-k)*sg,f=Math.abs(e-d);if(Math.abs(e)>1&&f<10/V.k&&(!b||f<b.f))b={f,e,t}});if(b){d=Math.round(b.e);guideSVG=ax?`<line class="guide" x1="${V.x}" y1="${b.t}" x2="${V.x+W/V.k}" y2="${b.t}"/>`:`<line class="guide" x1="${b.t}" y1="${V.y}" x2="${b.t}" y2="${V.y+H/V.k}"/>`}}}
  d=Math.max(Math.ceil(g.lo),Math.min(Math.floor(g.hi),d));if(!g.moved){if(!d)return;g.moved=true;pushPast(snapState());future=[]}
  swPut(g,d);const s0=Math.min(...g.W.m.map(q=>q.s)),e0=Math.max(...g.W.m.map(q=>q.e)),at=s=>[p[0]+u[0]*s+n[0]*g.d,p[1]+u[1]*s+n[1]*g.d],a=at(s0),b=at(e0),c=at((s0+e0)/2);
  guideSVG+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="var(--accent)" stroke-width="${fs(4)}" stroke-opacity=".75" style="pointer-events:none"/><text class="edge-lbl" font-size="${fs(12)}" text-anchor="middle" x="${c[0]+n[0]*fs(16)}" y="${c[1]+n[1]*fs(16)}">${fmt(Math.abs(g.d))}</text>`;render()}
/* the lines of the walls that stay, straight across (ax 1) or down (ax 0) */
function swLines(mine,ax){const out=new Set();S.objs.forEach(o=>{if(!isWallish(o)||o.site||!o.pts||!visible(o)||mine.has(o.id))return;o.pts.forEach(p=>out.add(p[ax]))});return out}
function swEnd(g){guideSVG='';if(!g.moved){render();return}markDirty();clashDirty=true;const cut=S.objs.filter(o=>isOpening(o)&&!isDoorish(o)&&visible(o)&&!g.take.some(t=>t[0]===o)&&Math.abs(Math.cos((o.r||0)*Math.PI/180)*g.W.n[0]+Math.sin((o.r||0)*Math.PI/180)*g.W.n[1])>0.95&&Math.abs(g.W.off([o.x,o.y])-g.d)<(+o.w||0)/2-20&&Math.abs(g.W.off([o.x,o.y]))>=(+o.w||0)/2-20&&g.cor.some(c=>segDist(o.x,o.y,c.o.pts[c.j],c.o.pts[c.j])<(+o.w||0)/2+50)).length;
  render();renderInspector();schedule3D();if(cut)toast(`The wall moved ${fmt(Math.abs(g.d))} mm. It now meets ${cut>1?cut+' windows or glass panels':'a window or a glass panel'}: move or resize ${cut>1?'them':'it'} if you do not want that`)}
/* Esc, while the wall is in hand: back where it was, with no step in Undo */
function swCancel(g){if(g.moved){swPut(g,0);g.conf.forEach(c=>c.items.forEach(i=>{i.o.x=i.x;i.o.y=i.y;i.o.w=i.w}));const s=past.pop();if(s)pastBytes-=s.length}drag=null;guideSVG='';clashDirty=true;render();renderInspector()}
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||!drag||drag.m!=='swall')return;e.preventDefault();e.stopImmediatePropagation();swCancel(drag)},true);
/* the pointer says beforehand that a press here takes the wall: an arrow across it */
{const st=document.createElement('style');st.textContent='#plan.sw-x,#plan.sw-x [data-id]{cursor:ew-resize!important}#plan.sw-y,#plan.sw-y [data-id]{cursor:ns-resize!important}';document.head.appendChild(st)}
function swHover(w,ev){let c='';if((tool==='select'||tool==='su-move')&&!drag&&!is3D&&!WALK.on&&ev.pointerType==='mouse'&&!ev.buttons&&!spaceDown){const el=ev.target.closest&&ev.target.closest('[data-id]'),o=el&&!ev.target.closest('[data-vh],[data-bh]')&&byId(el.dataset.id);if(o&&isWallish(o)&&!o.site&&(tool==='select'||swMoveOK(o))){const g=swGrab(w,o,ev);if(g)c=Math.abs(g.W.n[0])>=Math.abs(g.W.n[1])?'sw-x':'sw-y'}}
  for(const k of['sw-x','sw-y'])if(svg.classList.contains(k)!==(k===c))svg.classList.toggle(k,k===c)}
/* the Move tool: on the wall between two rooms, with nothing else picked */
const swMoveOK=o=>!SU.mv&&(!sel.size||sel.size===1&&sel.has(o.id));
