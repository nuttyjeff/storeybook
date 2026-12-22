/* ================= building styles: a named look put on a building of any size (22 Dec 2026) =================
   styleApply(name,{outline,floors,front}) gives back the app's own commands (the list aiRun takes): nothing is drawn here.
     outline  the ground the building may use, [[x,y],...] in mm on the plan (a plot less its setback, or a block's outline)
     floors   storeys above ground, 1 to 60
     front    'south' (the bottom of the plan, the default), 'north', 'east' or 'west': the side the entrance faces
   The building is laid out in the largest upright rectangle inside the outline, turned to one of the outline's own sides.
   Sizes are proportions of the look, not a rule and not a code. To add a style, add a row to BUILD_STYLES. */
const BUILD_STYLES={cmpb:{n:'Civic: fins, feature block and folded wings',say:'After the Central Manpower Base, Singapore (DP Architects, 2025): a long bar with tall slim fins, a sand-coloured block standing forward on the axis, low dark front wings and a wide planted stair between them',make:(F,o)=>styleCivic(F,o)}};
const styleList=()=>Object.keys(BUILD_STYLES).map(k=>({id:k,name:BUILD_STYLES[k].n,say:BUILD_STYLES[k].say}));
/* the largest rectangle inside an outline: {c:[x,y] its middle, w along its front, d back from it, u the way along, v the way to the front} */
function styleFrame(pts,front){const want={south:[0,1],north:[0,-1],east:[1,0],west:[-1,0]}[front]||[0,1];let best=null;const angs=new Set();
  pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(l<3000)return;let a=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI;a=((a%90)+90)%90;angs.add(Math.round(a*10)/10%90)});if(!angs.size)angs.add(0);
  [...angs].slice(0,12).forEach(deg=>{const t=deg*Math.PI/180,c=Math.cos(t),s=Math.sin(t),Q=pts.map(p=>[p[0]*c+p[1]*s,-p[0]*s+p[1]*c]),xs=[...new Set(Q.map(q=>Math.round(q[0])))],ys=[...new Set(Q.map(q=>Math.round(q[1])))],b=bboxPts(Q),fill=(A,lo,hi)=>{const o=A.slice();for(let i=0;i<=40;i++)o.push(lo+(hi-lo)*i/40);return[...new Set(o)].sort((p,q)=>p-q)},X=fill(xs,b.x0,b.x1),Y=fill(ys,b.y0,b.y1),nx=X.length-1,ny=Y.length-1,
      ok=Y.slice(0,ny).map((y,j)=>X.slice(0,nx).map((x,i)=>{const e=(X[i+1]-x)*0.02,f=(Y[j+1]-y)*0.02;return[[x+e,y+f],[X[i+1]-e,y+f],[X[i+1]-e,Y[j+1]-f],[x+e,Y[j+1]-f]].every(p=>pointInPoly(p[0],p[1],Q))}));
    /* rows of cells joined upwards: for each top row, the widest run that stays inside */
    for(let j0=0;j0<ny;j0++){const run=new Array(nx).fill(true);for(let j1=j0;j1<ny;j1++){let i0=-1;for(let i=0;i<=nx;i++){if(i<nx)run[i]=run[i]&&ok[j1][i];if(i<nx&&run[i]){if(i0<0)i0=i}else if(i0>=0){const w=X[i]-X[i0],h=Y[j1+1]-Y[j0],A=w*h;if(!best||A>best.A*1.001)best={A,x0:X[i0],x1:X[i],y0:Y[j0],y1:Y[j1+1],c,s};i0=-1}}}}});
  if(!best)return null;const{c,s}=best,ax=[[c,s],[-s,c],[-c,-s],[s,-c]],v=ax.slice().sort((a,b)=>(b[0]*want[0]+b[1]*want[1])-(a[0]*want[0]+a[1]*want[1]))[0],u=[v[1],-v[0]],mx=(best.x0+best.x1)/2,my=(best.y0+best.y1)/2,along=Math.abs(v[0]*c+v[1]*s)>0.5;
  const W=best.x1-best.x0,H=best.y1-best.y0;return{c:[mx*c-my*s,mx*s+my*c],w:along?H:W,d:along?W:H,u,v}}
function styleApply(name,opts){const o=opts||{},st=Object.prototype.hasOwnProperty.call(BUILD_STYLES,name)?BUILD_STYLES[name]:null;if(!st)throw new Error('no building style called '+name+' (there is: '+Object.keys(BUILD_STYLES).join(', ')+')');
  const pts=aiPts(o.outline);if(pts.length<3)throw new Error('a building style needs an outline of 3 or more points');const n=Math.max(1,Math.min(60,Math.round(aiNum(o.floors,5)))),F=styleFrame(pts,o.front);
  if(!F||F.w<12000||F.d<8000)throw new Error('the outline is too small for this style: it needs about 12 m by 8 m');
  /* local places: x along the front from the middle, y from the back (0) to the front (d) */F.at=(x,y)=>[Math.round(F.c[0]+F.u[0]*x+F.v[0]*(y-F.d/2)),Math.round(F.c[1]+F.u[1]*x+F.v[1]*(y-F.d/2))];F.box=(x0,y0,x1,y1)=>[F.at(x0,y0),F.at(x1,y0),F.at(x1,y1),F.at(x0,y1)];
  F.r=Math.round((Math.atan2(F.u[1],F.u[0])*180/Math.PI+360)%360*10)/10;return st.make(F,{floors:n})}
/* the civic look. The bar is at the back, the feature block stands forward of it on the axis, and where there is depth for them two low wings come forward either side of a gap */
function styleCivic(F,o){const n=o.floors,W=F.w,D=F.d,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),deep=D>=34000&&W>=50000&&n>=3,pod=deep?(n>=5?2:1):0,barTop=n>=3?n-1:n,barD=deep?cl(D*0.38,12000,32000):D*0.86,fb=cl(W*0.16,9000,31000),fwd=deep?cl(D*0.15,3000,13000):D-barD,gap=cl(W*0.15,10000,28000),run=(a,b)=>'L'+a+'-L'+b;
  const C=[{do:'add_floor',total:n},{do:'building',facade:'glass',roof:'flat0',terrace:'none',terrace_top:'none'}],room=(nm,b,a,z,x)=>C.push(Object.assign({do:'room',name:nm,pts:F.box(...b),floors:run(a,z)},x||{}));
  room('Main bar left',[-W/2,0,-fb/2,barD],1,barTop,{facade:'fins'});room('Main bar right',[fb/2,0,W/2,barD],1,barTop,{facade:'fins'});room('Feature block',[-fb/2,0,fb/2,barD+fwd],1,n,{facade:'stone',facade_colour:3});
  if(pod){room('Front wing left',[-W/2,barD+Math.min(6000,D*0.08),-gap/2,D],1,pod,{facade:'glass'});room('Front wing right',[gap/2,barD+Math.min(6000,D*0.08),W/2,D],1,pod,{facade:'glass'})}
  C.push({do:'go_floor',floor:'L1'});return C}
/* the ground a style may use when none is given: the site boundary less its setback box, else what is drawn on the ground floor */
function styleOutline(){const b=siteBnd();if(b){const sb=+b.setback||0;return sb>0?polyOut(b.pts,-sb).map(p=>[p[0],p[1]]):b.pts.map(p=>[p[0],p[1]])}const r=S.objs.filter(o=>o.t==='room'&&o.pts);if(!r.length)return null;const q=bboxPts(r.flatMap(o=>o.pts));return rectP(q.x0,q.y0,q.x1,q.y1)}
/* the commands that take away the rooms and outside parts already there, floor by floor */
function styleClear(on){if(!on)return[];syncFloorOut(S);const C=[],nm=levelNames(S.bld);S.bld.levels.forEach((l,i)=>{if(l.kind==='B')return;const ids=bldObjs(l,S.objs).filter(o=>o.t==='room'||(isOut(o)&&i===groundI(S.bld))).map(o=>o.id);if(ids.length)C.push({do:'go_floor',floor:nm[l.id]},{do:'delete',ids})});C.push({do:'go_floor',floor:'L1'});return C}
