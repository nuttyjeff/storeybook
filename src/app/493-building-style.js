/* ================= building styles: a named look put on a building of any size (22 Dec 2026) =================
   styleApply(name,{outline,floors,front}) gives back the app's own commands (the list aiRun takes): nothing is drawn here.
     outline  the ground the building may use, [[x,y],...] in mm on the plan (a plot less its setback, or a block's outline)
     ground   all the land it may use, when that is more than the outline: what is left round the look is built on and planted (493-civic-land.js). The outline when not given
     floors   storeys above ground, 1 to 60
     ftf      floor to floor in mm, 4500 when not given
     front    'south' (the bottom of the plan, the default), 'north', 'east' or 'west': the side the entrance faces
   The building is laid out in the largest upright rectangle inside the outline, turned to one of the outline's own sides.
   Sizes are proportions of the look, not a rule and not a code. To add a style, add a row to BUILD_STYLES. */
const BUILD_STYLES={cmpb:{n:'Civic: fins, feature block and folded wings',say:'A long bar with tall slim fins, a sand-coloured block standing forward on the axis, low dark front wings and a wide planted stair between them',make:(F,o)=>styleCivic(F,o)}};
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
  /* a plot: the land shapes the building (493-civic-form.js) */if(name==='cmpb'&&aiPts(o.ground).length>=3)return civicForm(aiPts(o.ground),o.front,{floors:Math.max(1,Math.min(60,Math.round(aiNum(o.floors,5)))),ftf:Math.max(2600,Math.min(12000,aiNum(o.ftf,4500))),deep:aiNum(o.deep,0)});
  const pts=aiPts(o.outline);if(pts.length<3)throw new Error('a building style needs an outline of 3 or more points');const n=Math.max(1,Math.min(60,Math.round(aiNum(o.floors,5)))),F=styleFrame(pts,o.front);
  if(!F||F.w<12000||F.d<8000)throw new Error('the outline is too small for this style: it needs about 12 m by 8 m');
  /* local places: x along the front from the middle, y from the back (0) to the front (d) */F.at=(x,y)=>[Math.round(F.c[0]+F.u[0]*x+F.v[0]*(y-F.d/2)),Math.round(F.c[1]+F.u[1]*x+F.v[1]*(y-F.d/2))];F.box=(x0,y0,x1,y1)=>[F.at(x0,y0),F.at(x1,y0),F.at(x1,y1),F.at(x0,y1)];
  F.r=Math.round((Math.atan2(F.u[1],F.u[0])*180/Math.PI+360)%360*10)/10;const g=aiPts(o.ground);return st.make(F,{floors:n,ftf:Math.max(2600,Math.min(12000,aiNum(o.ftf,4500))),deep:aiNum(o.deep,0),ground:g.length>=3?g:pts})}
/* the civic look. The bar is at the back behind its fins, the feature block stands forward of it on the axis, and where there is depth for them two low wings
   come forward either side of a planted stair, their ends folded. Everything stays inside the frame */
function styleCivic(F,o){const n=o.floors,W=F.w,D=F.d,FT=o.ftf||4500,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),deep=D>=44000&&W>=56000&&n>=3,pod=deep?(n>=5?2:1):0,barTop=n>=3?n-1:n,fin=1500,barD=deep?cl(D*0.36,12000,32000):D*0.86-fin,fb=cl(W*0.16,9000,31000),fwd=deep?cl(D*0.14,4000,14000):D-barD-600,gap=cl(W*0.15,19000,28000),run=(a,b)=>'L'+a+'-L'+b;
  const SAND='#dbbd98',PALE='#efe0c4',DARK='#6d757c',CHAR='#33393e',C=[{do:'add_floor',total:n},{do:'building',facade:'glass',roof:'flat0',terrace:'none',terrace_top:'none',facade_options:{glass:{gt:1,clear:10,pw:1800,fb:1}}}],room=(nm,b,a,z,x)=>{if(z>=a)C.push(Object.assign({do:'room',name:nm,pts:F.box(...b),floors:run(a,z)},x||{}))},metal={facade:'metal',facade_colour:11},
    /* an outside part by its edges in the frame, its height and its height above the ground; turn is 0, 90 or -90 from the frame */
    part=(p,x0,y0,x1,y1,h,z,q,turn)=>{const a=F.at((x0+x1)/2,(y0+y1)/2),w=Math.round(x1-x0),d=Math.round(y1-y0);C.push(Object.assign({do:'outside',part:p,x:a[0],y:a[1],w:turn?d:w,d:turn?w:d,h:Math.round(h),rotation:(F.r+(turn||0)+360)%360},z?{z:Math.round(z)}:{},q))};
  for(let i=1;i<=n;i++)C.push({do:'floor',floor:'L'+i,floor_to_floor:FT});
  const barH=barTop*FT,wingH=pod*FT,land=deep?Math.min(FT,5300):0,yb=barD,yf=barD+fwd,open=deep?Math.min(barTop,pod+1):0;
  room('Main bar left',[-W/2+fin,0,-fb/2,yb],1,barTop);room('Main bar right',[fb/2,0,W/2-fin,yb],1,barTop);
  /* the block stands on the ground on a small site; over the open landing on a deep one */if(open)room('Entrance recess',[-fb/2,0,fb/2,yb],1,open,metal);room('Feature block',[-fb/2,0,fb/2,yf],open+1,n);
  C.push({do:'go_floor',floor:'L1'});
  part('roof_plate',-W/2,0,W/2,yb+fin,900,barH-450,{name:'Main roof',color:DARK,options:{lip:450,cut:1000}});
  const fw=W/2-fin-fb/2-600,nf=Math.max(3,Math.round(fw/2450));[-1,1].forEach(s=>{const x0=fb/2+400,x1=W/2-fin;part('tall_fins',s<0?-x1:x0,yb+100,s<0?-x0:x1,yb+fin,barH-450,0,{name:'Tall fins',options:{n:nf,th:350,var:4,a0:s<0?80:-5,a1:s<0?5:-80}})});
  const z0=open*FT;part('patterned_screen',-fb/2-100,yf,fb/2+100,yf+500,n*FT-z0+300,z0,{name:'Patterned front',color:SAND,options:{mid:46,cell:500}});
  if(pod){const y0=yf+Math.min(4000,D*0.05),g=gap/2,x=g+3600,H=wingH+900,L=D-y0,stY=yb+300,st1=D-1200;
    [-1,1].forEach(s=>{const b=(p,xa,ya,xb,yb2,h,z,q,t)=>part(p,Math.min(s*xa,s*xb),ya,Math.max(s*xa,s*xb),yb2,h,z,q,t);
      room(s<0?'Front wing left':'Front wing right',[Math.min(s*(x+700),s*(W/2-1200)),y0,Math.max(s*(x+700),s*(W/2-1200)),D-1500],pod,pod);if(pod>1)room(s<0?'Front wing left base':'Front wing right base',[Math.min(s*(x+3500),s*(W/2-3000)),y0,Math.max(s*(x+3500),s*(W/2-3000)),D-5500],1,1);
      b('roof_plate',x-100,y0,W/2,D,850,wingH+50,{name:'Wing roof',color:DARK,options:{lip:500,cut:1000,trim:1}});b('tall_fins',x+700,D-1500,W/2-1200,D-900,(pod>1?FT:wingH)-100,pod>1?FT:0,{name:'Uprights',color:CHAR,options:{n:Math.max(2,Math.round((W/2-x)/2000)),th:160}});
      b('folded_wall',g,y0,x,D,H,0,{name:'Folded wall',color:PALE,options:{prow:0,knee:40,hand:s<0?1:0,bev:500}},s<0?-90:90);
      /* half the gap: main stair, planting, side stair */const m=g*0.34,q=g*0.8;b('planted_terraces',m*0.5,stY+(st1-stY)*0.45,q,st1,land,0,{name:'Planted terraces',options:{n:5,tw:71,hand:s<0?0:1,hedge:400}});b('grand_stair',q,stY+(st1-stY)*0.45,g,st1,land,0,{name:'Side stair',color:'#747273',options:{land:2,rail:1}});
      b('leafy_tree',q-2900,st1-(st1-stY)*0.34-1500,q+100,st1-(st1-stY)*0.34+1500,land+3500,0,{name:'Tree',color:'#6c9a24',options:{form:1,stem:30}})});
    const m=g*0.34,ys=stY+(st1-stY)*0.45;part('paving',-g,yb,g,ys,land,0,{name:'Landing',color:'#77777a'});part('grand_stair',-m,ys,m,st1,land,0,{name:'Grand stair',color:'#747273',options:{bw:46,land:2}});
    part('roof_plate',-g,yb,g,Math.min(ys+2500,yf+6000),700,z0-750,{name:'Entrance canopy',color:'#3a3f44',options:{lip:350,cut:150,glz:3000,rib:12}});part('bollards',-g,D-600,g,D-400,950,0,{name:'Bollards',options:{n:Math.round(gap/1650)}})}
  /* a plot that is not a rectangle: the rest of the land */civicLand(F,C,{n,FT,yb,fin,barTop,pod,gap,fb,deep:o.deep,y0:yf+Math.min(4000,D*0.05),DARK,CHAR},o.ground);C.land=F.land;C.face=F.v;return C}
/* the ground a style may use when none is given: the site boundary less its setback box, else what is drawn on the ground floor */
function styleOutline(){const b=siteBnd();if(b){const sb=+b.setback||0;return sb>0?(plotInset(b.pts,sb)||polyOut(b.pts,-sb)).map(p=>[p[0],p[1]]):b.pts.map(p=>[p[0],p[1]])}const r=S.objs.filter(o=>o.t==='room'&&o.pts);if(!r.length)return null;const q=bboxPts(r.flatMap(o=>o.pts));return rectP(q.x0,q.y0,q.x1,q.y1)}
/* the commands that take away the rooms and outside parts already there, floor by floor */
function styleClear(on){if(!on)return[];syncFloorOut(S);const C=[],nm=levelNames(S.bld),/* what floors share is taken away once; a floor with a layout of its own holds things of its own, under the ids they had on the shared one */was=new Set();S.bld.levels.forEach((l,i)=>{if(l.kind==='B')return;const own=o=>l.unique&&!isBldObj(o),ids=bldObjs(l,S.objs).filter(o=>(o.t==='room'||isOut(o))&&(own(o)||!was.has(o.id))).map(o=>{if(!own(o))was.add(o.id);return o.id});if(ids.length)C.push({do:'go_floor',floor:nm[l.id]},{do:'delete',ids})});C.push({do:'go_floor',floor:'L1'});return C}
/* the picker in the Floors panel's Exterior section. Changing it draws the look on the site boundary (or round the rooms drawn) in place of the rooms there: one undo step */
function stylePick(){return`<div class="fld"><label class="full" title="${esc(BUILD_STYLES.cmpb.say)}">Building style<select id="bld-style"><option value="">Choose a look to draw</option>${styleList().map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></label></div>`}
document.addEventListener('change',e=>{const t=e.target;if(!t||t.id!=='bld-style'||!t.value)return;const name=t.value;t.value='';if(roofMode)return toast('Open a floor first');if(!styleOutline())return toast('Draw a site boundary, or a room for the building\'s outline, first');
  partRun('plan',()=>{/* on a one-storey plan the look needs more than one floor to be itself: six to start from */const up=S.bld.levels.filter(l=>l.kind!=='B').length,had=S.bld.levels.some(l=>bldObjs(l,S.objs).some(o=>o.t==='room'));checkpoint();const r=aiRun([{do:'style',name,floors:up>1?up:6}]);if(r.err.length){undo();toast(r.err[0].replace(/^#1 style: /,''));return}setSel([]);render();renderBldPanel();schedule3D();toast(`${BUILD_STYLES[name].n} drawn${had?' in place of the rooms that were there':''}. Undo takes it back`)})});
