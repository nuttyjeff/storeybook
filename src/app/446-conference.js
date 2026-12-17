/* ================= conference room preset ================= */
/* Stage 3 of the conference room work (owner, 16 Dec 2026: "a fully kitted out conference room"). A room template, "Conference room", that fits out
   a rectangular room from its size and a seat count: meeting table and chairs, a display wall (wall display, or projector and screen), soundbar, camera,
   back bench, low cabinet, acoustic panels, ceiling speakers and microphone, table microphones and connection box, control and booking panels, whiteboard.
   It uses the room template mechanism (190-room-templates.js): the room carries tpl:{code:'CONF',p} and every placed thing carries tp:<room id>, so
   fitting out again replaces the last fit-out and never stacks. Everything placed is an ordinary library item or carpentry run.
   Nothing here checks a design. Every number in CONF is a layout default chosen for this preset, not a rule: change any of them here. They are listed
   in docs/geometry-schema.md. confMeasure only measures what is drawn: it gives no pass or fail and no recommended range. */
const CONF={
  walk:900,        /* layout default: clear walkway left behind the chairs before a back bench, low cabinet or whiteboard is added */
  sideMin:300,     /* layout default: least clear space behind the chairs (sides and far end) for a table to be used at all */
  front:1500,      /* layout default: space between the display wall and the table when the seat count is worked out from the room */
  frontMin:900,    /* layout default: least space between the display wall and the table (or the chair at its head) */
  chairPitch:650,  /* layout default: table length taken by one chair along a long side */
  chairOut:350,    /* layout default: a chair's centre stands this far out from the table edge */
  endMinW:900,     /* layout default: a table this wide or wider takes a chair at each end */
  benchMin:1200,   /* layout default: shortest back bench worth placing */
  credLen:2400,    /* layout default: length of the low cabinet (shorter when the wall is shorter) */
  credMin:1200,    /* layout default: shortest low cabinet worth placing */
  edge:150,        /* layout default: nothing on a wall starts closer than this to the room corner */
  gap:100,         /* layout default: gap kept between things on the same wall, and beside a door or window */
  doorClear:900,   /* layout default: depth kept clear inside a door (the door's own width when that is more) */
  panelGap:600,    /* layout default: gap between acoustic wall panels */
  spkSpacing:2400, /* layout default: one pair of ceiling speakers for about this much table length */
  spkOff:450,      /* layout default: the two rows of ceiling speakers are this far outside the table's long edges */
  projDist:1.5,    /* layout default: the ceiling projector hangs this many screen widths from the screen */
  rbpBeside:150,   /* layout default: the room booking panel, outside, starts this far past the gap beside the door */
  rbpSlide:600,    /* layout default: it may slide this far along the wall to find a clear place before the other side of the door is tried */
  seatsMax:60,     /* layout default: most seats one fit-out places */
  dispMinW:600,    /* measurements: a wall display narrower than this is a control panel, not the room's display */
  /* layout default: which display for which room length (mm, the room's longer inside size). A plain choice, not a viewing rule */
  display:[[5000,'DSP55'],[7000,'DSP65'],[9000,'DSP75'],[12000,'DSP86'],[1e9,'DSP98']],
  screen:[[7000,'SCRW24'],[10000,'SCRW30'],[1e9,'SCRW36']],
  /* the library codes the fit-out uses */
  tables:['MT1680','MT1890','MT2412','MT3612','MT4815'],runs:['MT3612','MT4815'],runMax:4,
  chair:'CH-MTG',sbar:'SBAR',cam:'CAM-C',proj:'PRJ-C',spk:'SPK',cmic:'MIC-C',tmic:'MIC-T',tbox:'TCB',tcp:'TCP',rbp:'RBP',wallPanel:'AWP1206',ceilPanel:'ACP1212',boards:['WBW2412','WBW1812']};
const confLib=c=>LIB.find(l=>l.code===c&&l.shape!=='set');
function confP(q){q=q||{};const yn=(v,d)=>v==null||v===''?d:!(v===false||/^(no|false|0|off)$/i.test(String(v))),lim=(v,d)=>Math.max(2500,Math.min(40000,Math.round(num(v,d))));
  return{w:lim(q.w,6000),h:lim(q.h,4000),seats:Math.max(0,Math.min(CONF.seatsMax,Math.round(num(q.seats,0)))),disp:/^proj/i.test(q.disp||'')?'projector':'display',bench:yn(q.bench,true)?'yes':'no',acou:yn(q.acou,true)?'yes':'no'}}
/* the tables a fit-out chooses from: each library table on its own, and the longer ones end to end. cap is how many chairs go round it */
function confTables(){const out=[];CONF.tables.map(confLib).filter(Boolean).forEach(l=>out.push({l,k:1}));CONF.runs.map(confLib).filter(Boolean).forEach(l=>{for(let k=2;k<=CONF.runMax;k++)out.push({l,k})});
  out.forEach(c=>{c.len=c.l.w*c.k;c.tw=c.l.d;c.side=Math.floor(c.len/CONF.chairPitch);c.ends=c.tw>=CONF.endMinW?2:0;c.cap=2*c.side+c.ends});return out.sort((a,b)=>a.cap-b.cap||a.len-b.len)}
/* what the fit-out has to work with: the room's clear inside size, its doors and windows, and what already stands in it.
   Inside coordinates start at the room's inside top-left corner. A room that is not a square-on rectangle is refused */
function confEnv(room){const b=bboxPts(room.pts),t=room.nowall?0:(+P.wall||150);
  if(!(room.pts.length===4&&room.pts.every(a=>(Math.abs(a[0]-b.x0)<1||Math.abs(a[0]-b.x1)<1)&&(Math.abs(a[1]-b.y0)<1||Math.abs(a[1]-b.y1)<1))))return{ok:false,why:'The conference room fit-out works on a rectangular room with square-on walls. This room has another shape.'};
  const x0=b.x0+t/2,y0=b.y0+t/2,iw=b.x1-b.x0-t,ih=b.y1-b.y0-t,ops=[],obs=[],outs=[],tol=t/2+100,X1=b.x1+t/2,Y1=b.y1+t/2,X0=b.x0-t/2,Y0=b.y0-t/2,band=300;
  S.objs.forEach(o=>{if(o.t!=='item'||!visible(o))return;
    if(isOpening(o)){const hl=(+o.w||900)/2,inX=o.x>b.x0-hl&&o.x<b.x1+hl,inY=o.y>b.y0-hl&&o.y<b.y1+hl,door=o.shape!=='window';let side='';
      if(inX&&Math.abs(o.y-b.y0)<tol)side='n';else if(inX&&Math.abs(o.y-b.y1)<tol)side='s';else if(inY&&Math.abs(o.x-b.x0)<tol)side='w';else if(inY&&Math.abs(o.x-b.x1)<tol)side='e';
      if(side)ops.push({side,door,hl,cx:side==='w'?0:side==='e'?iw:o.x-x0,cy:side==='n'?0:side==='s'?ih:o.y-y0});return}
    if(o.tp===room.id||isCeil(o)||o.nests)return;const q=objBox(o);if(pointInPoly(o.x,o.y,room.pts)){obs.push([q.x0-x0,q.y0-y0,q.x1-x0,q.y1-y0]);return}
    /* what stands against the outer face of a wall (another room's wall items, furniture in the corridor) takes that stretch of the outer face */
    const ox=q.x0<X1&&q.x1>X0,oy=q.y0<Y1&&q.y1>Y0;if(ox&&q.y1>Y0-band&&q.y0<Y0)outs.push({side:'n',a0:q.x0-x0,a1:q.x1-x0});if(ox&&q.y0<Y1+band&&q.y1>Y1)outs.push({side:'s',a0:q.x0-x0,a1:q.x1-x0});if(oy&&q.x1>X0-band&&q.x0<X0)outs.push({side:'w',a0:q.y0-y0,a1:q.y1-y0});if(oy&&q.x0<X1+band&&q.x1>X1)outs.push({side:'e',a0:q.y0-y0,a1:q.y1-y0})});
  return{ok:true,x0,y0,iw,ih,t,ops,obs,outs,ceil:carpCeil()}}
/* the layout itself. env is from confEnv (or made up for a room that is not drawn yet); q is the options. Returns the pieces in inside coordinates.
   It works in a frame of its own: u runs from the display wall to the back wall, v across the room; sides are front (display), back, a (v = 0) and b */
function confLayout(env,q){const p=confP(q),C=CONF,horiz=env.iw>=env.ih,L=horiz?env.iw:env.ih,Wd=horiz?env.ih:env.iw,notes=[],left=[],pieces=[];
  const m1=v=>(v/1000).toFixed(1),fail=why=>({p,name:'Conference room',iw:env.iw,ih:env.ih,items:[],tooBig:true,sum:[['Clear room size',`${m1(env.iw)} × ${m1(env.ih)} m`]],notes:[why]});
  /* the display goes on a short wall: the one with fewer doors and windows, and when that is a tie the one further from the door */
  const ends=horiz?['w','e']:['n','s'],cnt=s=>env.ops.filter(o=>o.side===s).length,door0=env.ops.find(o=>o.door);let D=ends[0];
  if(cnt(ends[0])!==cnt(ends[1]))D=cnt(ends[0])<cnt(ends[1])?ends[0]:ends[1];else if(door0&&(horiz?door0.cx:door0.cy)<L/2)D=ends[1];
  const inn=(x,y)=>D==='w'?[x,y]:D==='e'?[env.iw-x,y]:D==='n'?[y,x]:[env.ih-y,x],out=(u,v)=>D==='w'?[u,v]:D==='e'?[env.iw-u,v]:D==='n'?[v,u]:[v,env.ih-u],dirW=(fu,fv)=>D==='w'?[fu,fv]:D==='e'?[-fu,fv]:D==='n'?[fv,fu]:[fv,-fu];
  const LS={w:{w:'front',e:'back',n:'a',s:'b'},e:{e:'front',w:'back',n:'a',s:'b'},n:{n:'front',s:'back',w:'a',e:'b'},s:{s:'front',n:'back',w:'a',e:'b'}}[D];
  /* what is taken along each wall (and along the ceiling's centre line, c), and on the floor */
  const SIDE={front:{len:Wd,b:[]},back:{len:Wd,b:[]},a:{len:L,b:[]},b:{len:L,b:[]},c:{len:L,b:[]},out:{len:L,b:[]}},floor=[],opsL=[];
  const block=(s,a0,a1)=>SIDE[s].b.push([a0,a1]);
  const freeOf=s=>{const sd=SIDE[s],free=[];let at=C.edge;sd.b.slice().sort((x,y)=>x[0]-y[0]).forEach(([a0,a1])=>{if(a0>at)free.push([at,a0]);at=Math.max(at,a1)});if(sd.len-C.edge>at)free.push([at,sd.len-C.edge]);return free};
  /* a place w long on side s, as near pref as it can be; null when there is none */
  const alloc=(s,w,pref,pad)=>{pad=pad==null?C.gap:pad;let best=null;freeOf(s).forEach(([f0,f1])=>{if(f1-f0<w)return;const c=Math.max(f0+w/2,Math.min(f1-w/2,pref));if(best==null||Math.abs(c-pref)<Math.abs(best-pref))best=c});if(best!=null)block(s,best-w/2-pad,best+w/2+pad);return best};
  /* the longest free stretch of side s, up to wMax long and at least wMin: [centre,length] */
  const span=(s,pref,wMax,wMin)=>{let best=null;freeOf(s).forEach(([f0,f1])=>{const w=Math.min(wMax,f1-f0);if(w<wMin)return;const c=Math.max(f0+w/2,Math.min(f1-w/2,pref));if(!best||w>best[1]+1||(Math.abs(w-best[1])<=1&&Math.abs(c-pref)<Math.abs(best[0]-pref)))best=[c,w]});if(best)block(s,best[0]-best[1]/2-C.gap,best[0]+best[1]/2+C.gap);return best};
  const hit=r=>floor.some(f=>r[0]<f[2]-1&&r[2]>f[0]+1&&r[1]<f[3]-1&&r[3]>f[1]+1);
  /* whatever stands on the floor within depth of a wall takes that stretch of the wall */
  const shadow=(s,depth)=>floor.forEach(f=>{if(s==='back'&&f[2]>L-depth)block(s,f[1]-C.gap,f[3]+C.gap);else if(s==='front'&&f[0]<depth)block(s,f[1]-C.gap,f[3]+C.gap);else if(s==='a'&&f[1]<depth)block(s,f[0]-C.gap,f[2]+C.gap);else if(s==='b'&&f[3]>Wd-depth)block(s,f[0]-C.gap,f[2]+C.gap)});
  /* one piece: l is a library entry or a carpentry spec, (u,v) its centre, (fu,fv) the way its front faces. A floor piece that would overlap is left out */
  const add=(l,u,v,fu,fv,layer,extra)=>{const lu=fu?l.d:l.w,lv=fu?l.w:l.d,r=[u-lu/2,v-lv/2,u+lu/2,v+lv/2];if(layer!=='out'&&(r[0]<-1||r[1]<-1||r[2]>L+1||r[3]>Wd+1))return null;
    if(layer==='floor'){if(hit(r))return null;floor.push(r)}const c=out(u,v),f=dirW(fu,fv),it=Object.assign({l,x:c[0],y:c[1],r:((Math.round(Math.atan2(f[1],f[0])*180/Math.PI)-90)%360+360)%360,layer},extra||{});pieces.push(it);return it};
  const onWall=(s,l,c,extra,off,layer)=>{const d2=l.d/2+(off==null?5:off);layer=layer||'wall';return s==='front'?add(l,d2,c,1,0,layer,extra):s==='back'?add(l,L-d2,c,-1,0,layer,extra):s==='a'?add(l,c,d2,0,1,layer,extra):add(l,c,Wd-d2,0,-1,layer,extra)};
  /* doors and windows: nothing on the wall across them, and the floor inside a door stays clear */
  let doorAt=null;env.ops.forEach(o=>{const hz=o.side==='n'||o.side==='s',A=inn(hz?o.cx-o.hl:o.cx,hz?o.cy:o.cy-o.hl),B=inn(hz?o.cx+o.hl:o.cx,hz?o.cy:o.cy+o.hl),s=LS[o.side],k=s==='front'||s==='back'?1:0,a0=Math.min(A[k],B[k]),a1=Math.max(A[k],B[k]);
    block(s,a0-C.gap,a1+C.gap);opsL.push({s,a0,a1});if(!o.door)return;if(!doorAt)doorAt={s,a0,a1};const dc=Math.max(C.doorClear,o.hl*2);floor.push(s==='front'?[0,a0,dc,a1]:s==='back'?[L-dc,a0,L,a1]:s==='a'?[a0,0,a1,dc]:[a0,Wd-dc,a1,Wd])});
  env.obs.forEach(o=>{const A=inn(o[0],o[1]),B=inn(o[2],o[3]);floor.push([Math.min(A[0],B[0]),Math.min(A[1],B[1]),Math.max(A[0],B[0]),Math.max(A[1],B[1])])});
  /* the table: the smallest that seats the number asked for, or the largest that fits */
  const ch=confLib(C.chair),cd=C.chairOut+(ch?ch.d:600)/2,cands=confTables();if(!cands.length)return fail('The meeting tables this fit-out uses are not in the library. Reset the library, or add a meeting table.');
  const fit=(c,comfy)=>(comfy?C.front:C.frontMin)+c.len+(c.ends?cd:0)+(comfy?C.walk:C.sideMin)<=L&&c.tw+2*cd+2*(comfy?C.walk:C.sideMin)<=Wd,ok=cands.filter(c=>fit(c,false)),auto=cands.filter(c=>fit(c,true)).pop()||ok[ok.length-1];
  if(!auto){const s=cands[0];return fail(`The room is too small for a meeting table with chairs round it. The smallest needs ${m1(C.frontMin+s.len+C.sideMin)} × ${m1(s.tw+2*cd+2*C.sideMin)} m clear.`)}
  const want=p.seats||auto.cap,T=ok.find(c=>c.cap>=want)||ok[ok.length-1];let seats=Math.min(want,T.cap);
  const sideN=Math.min(seats,2*T.side),nA=Math.ceil(sideN/2),nB=sideN-nA,far=T.ends>0&&seats-sideN>=1;let head=T.ends>0&&seats-sideN>=2;
  const bsp=carpSpec('bench'),csp=carpSpec('low');let used=T.len+(far?cd:0)+(head?cd:0);
  if(head&&(L-used)/2<C.frontMin){head=false;used-=cd}
  const benchOn=p.bench==='yes'&&(L-bsp.d-used)/2>=C.walk,g=(L-(benchOn?bsp.d:0)-used)/2,front=benchOn?g:Math.max(g,Math.min(C.frontMin,L-used-C.sideMin));
  if(p.bench==='yes'&&!benchOn)left.push(`back bench (the room is not long enough to leave a ${fmt(C.walk)} mm walkway)`);
  const t0=front+(head?cd:0),t1=t0+T.len,tu=(t0+t1)/2,vc=Wd/2;
  for(let i=0;i<T.k;i++)if(!add(T.l,t0+T.l.w*(i+.5),vc,0,1,'floor'))return fail('Furniture already in the room is where the table would go. Move it or delete it, then fit out again.');
  let placed=0;if(ch){const va=vc-T.tw/2-C.chairOut,vb=vc+T.tw/2+C.chairOut;for(let i=0;i<nA;i++)if(add(ch,t0+(i+.5)*T.len/nA,va,0,1,'floor'))placed++;for(let i=0;i<nB;i++)if(add(ch,t0+(i+.5)*T.len/nB,vb,0,-1,'floor'))placed++;
    if(far&&add(ch,t1+C.chairOut,vc,-1,0,'floor'))placed++;if(head&&add(ch,t0-C.chairOut,vc,1,0,'floor'))placed++}else left.push('chairs (the meeting chair is not in the library)');
  if(p.seats&&placed<p.seats)notes.push(`${placed} of the ${p.seats} seats asked for fit.`);
  /* the display wall */
  let disp=null,dc=vc;{const tab=p.disp==='projector'?C.screen:C.display,i=tab.findIndex(r=>L<=r[0]);for(const l of tab.slice(0,i+1).map(r=>confLib(r[1])).filter(Boolean).reverse()){if((+l.mh||0)+l.h>env.ceil)continue;const c=alloc('front',l.w,vc);if(c!=null){disp=onWall('front',l,c);dc=c;break}}}
  if(!disp)left.push(p.disp==='projector'?'projector screen (no clear stretch of wall for it)':'wall display (no clear stretch of wall for it)');
  if(disp){const dl=disp.l,sb=confLib(C.sbar),cam=confLib(C.cam),pj=confLib(C.proj),z0=+dl.mh||0;
    if(sb){const z=Math.min(+sb.mh||850,z0-sb.h-40);if(z>=300)onWall('front',sb,dc,{z});else left.push('soundbar (no space under the screen)')}
    if(cam){const z=z0+dl.h+20;if(z+cam.h<=env.ceil-100)onWall('front',cam,dc,{z});else{const c=alloc('front',cam.w,dc+dl.w/2+300);if(c!=null)onWall('front',cam,c);else left.push('camera (no space beside the screen)')}}
    if(p.disp==='projector'&&pj){const c=alloc('c',pj.d,Math.min(L-400,C.projDist*dl.w),50);if(c!=null)add(pj,c,dc,-1,0,'ceil')}}
  /* touch control panel: inside, beside the door, or with no door on a side wall at the display end */
  {const s=doorAt?doorAt.s:'b',pref=doorAt?doorAt.a1+C.gap+300:500,tp=confLib(C.tcp);if(tp){const c=alloc(s,tp.w,pref,50);if(c!=null)onWall(s,tp,c)}}
  /* room booking panel: outside, on the corridor face of the wall beside the door (owner, 17 Dec 2026). The side of the door the control panel is on
     first, then the other side; never across the door or a window, nor where something already stands against that face. No door, no booking panel */
  {const rb=confLib(C.rbp);if(rb&&!doorAt)left.push('room booking panel (the room has no door to put it beside)');else if(rb){const s=doorAt.s,so=SIDE.out;so.len=SIDE[s].len+C.edge;/* the outer face runs on to the corner */
    opsL.forEach(o=>{if(o.s===s)so.b.push([o.a0-C.gap,o.a1+C.gap])});(env.outs||[]).forEach(o=>{if(LS[o.side]!==s)return;const hz=o.side==='n'||o.side==='s',A=inn(hz?o.a0:0,hz?0:o.a0),B=inn(hz?o.a1:0,hz?0:o.a1),k=s==='front'||s==='back'?1:0;so.b.push([Math.min(A[k],B[k])-C.gap,Math.max(A[k],B[k])+C.gap])});
    const off=C.gap+C.rbpBeside+rb.w/2,near=pref=>{let best=null;freeOf('out').forEach(([f0,f1])=>{if(f1-f0<rb.w)return;const c=Math.max(f0+rb.w/2,Math.min(f1-rb.w/2,pref));if(Math.abs(c-pref)<=C.rbpSlide&&(best==null||Math.abs(c-pref)<Math.abs(best-pref)))best=c});return best};
    let c=near(doorAt.a1+off);if(c==null)c=near(doorAt.a0-off);
    if(c==null)left.push('room booking panel (no clear stretch of wall outside, beside the door)');else{const d2=(env.t||0)+rb.d/2+5;if(s==='front')add(rb,-d2,c,-1,0,'out');else if(s==='back')add(rb,L+d2,c,1,0,'out');else if(s==='a')add(rb,c,-d2,0,-1,'out');else add(rb,c,Wd+d2,0,1,'out')}}}
  /* back bench: the longest clear stretch of the back wall */
  if(benchOn){shadow('back',bsp.d);const sp=span('back',vc,1e9,C.benchMin),b=sp&&onWall('back',{carp:'bench',name:'Bench seat',w:Math.round(sp[1]),d:bsp.d},sp[0],{back:true},0,'floor');if(b){block('a',L-bsp.d-C.gap,L);block('b',L-bsp.d-C.gap,L)}else left.push('back bench (a door, a window or furniture is in the way)')}
  /* side walls: the low cabinet and the whiteboard on the side away from the door, acoustic panels on the other */
  const sA=doorAt&&doorAt.s==='a'?'b':'a',sB=sA==='a'?'b':'a',G=vc-T.tw/2-cd;
  if(G>=csp.d+C.walk){shadow(sA,csp.d);const sp=span(sA,L*0.3,C.credLen,C.credMin);if(!(sp&&onWall(sA,{carp:'low',name:'Low cabinet',w:Math.round(sp[1]),d:csp.d},sp[0],null,0,'floor')))left.push('low cabinet (no clear stretch of side wall)')}else left.push(`low cabinet (it would leave less than a ${fmt(C.walk)} mm walkway)`);
  if(G>=C.walk){let done=false;for(const l of C.boards.map(confLib).filter(Boolean)){const c=alloc(sA,l.w,L*0.7);if(c!=null){onWall(sA,l,c);done=true;break}}if(!done)left.push('whiteboard (no clear stretch of side wall)')}else left.push(`whiteboard (less than ${fmt(C.walk)} mm to stand at it)`);
  if(p.acou==='yes'){const wp=confLib(C.wallPanel);if(wp){const pit=wp.w+C.panelGap,n=Math.max(1,Math.floor(T.len/pit));for(let i=0;i<n;i++){const c=alloc(sB,wp.w,tu+(i-(n-1)/2)*pit,C.panelGap/2);if(c!=null)onWall(sB,wp,c)}}}
  /* the ceiling over the table: microphone at the centre, acoustic panels along the centre line, a speaker row down each side */
  block('c',-1e9,t0-400);block('c',t1+400,1e9);
  {const mc=confLib(C.cmic),cp=confLib(C.ceilPanel),sk=confLib(C.spk);if(mc){const c=alloc('c',mc.w,tu,50);if(c!=null)add(mc,c,vc,0,1,'ceil')}
    if(p.acou==='yes'&&cp){const n=Math.max(1,Math.floor((T.len+800)/(cp.w+50)));for(let i=0;i<n;i++){const c=alloc('c',cp.w,tu+(i-(n-1)/2)*(cp.w+50),25);if(c!=null)add(cp,c,vc,0,1,'ceil')}}
    if(sk){const n=Math.max(1,Math.round(T.len/C.spkSpacing));for(let i=0;i<n;i++)[-1,1].forEach(k=>add(sk,t0+(i+.5)*T.len/n,vc+k*(T.tw/2+C.spkOff),0,1,'ceil'))}}
  /* on the table: a connection box at the middle of each table, microphones either side of it */
  {const tb=confLib(C.tbox),tm=confLib(C.tmic);for(let i=0;i<T.k;i++){const uc=t0+T.l.w*(i+.5);if(tb)add(tb,uc,vc,0,1,'top');if(tm){add(tm,uc+T.l.w/4,vc,0,1,'top');if(T.l.w>=2400)add(tm,uc-T.l.w/4,vc,0,1,'top')}}}
  const has=f=>pieces.some(f),yes=(b)=>b?'yes':'left out';
  const sum=[['Clear room size',`${m1(env.iw)} × ${m1(env.ih)} m`],['Seats',p.seats?String(placed):`${placed} (worked out from the room size)`],['Table',`${T.k>1?T.k+' × ':''}${T.l.name}`],[p.disp==='projector'?'Projector screen':'Wall display',disp?disp.l.name:'left out'],
    ['Back bench',p.bench==='yes'?yes(has(x=>x.l.carp==='bench')):'not asked for'],['Low cabinet',yes(has(x=>x.l.carp==='low'))],['Whiteboard',yes(has(x=>x.l.shape==='wboard'))],['Acoustic panels',p.acou==='yes'?`${pieces.filter(x=>x.l.shape==='apan').length} on the wall, ${pieces.filter(x=>x.l.shape==='acp').length} on the ceiling`:'not asked for']];
  if(left.length)notes.push('Left out: '+left.join('; ')+'.');notes.push('Everything placed is an ordinary item or carpentry run: move, change or delete any of it afterwards.');
  return{p,name:'Conference room',iw:env.iw,ih:env.ih,items:pieces,seats:placed,sum,notes}}
/* the template's build: for a room not drawn yet the size comes from the inputs and a door is assumed where tplPlace puts it; for a drawn room, from the room */
const confDoorX=iw=>Math.max(600,iw-700);
function confBuild(q,room){if(room){const env=confEnv(room);if(!env.ok)return{p:confP(q),name:'Conference room',iw:0,ih:0,items:[],tooBig:true,sum:[],notes:[env.why]};const B=confLayout(env,q);B.items=B.items.filter(x=>x.layer!=='ceil'&&x.layer!=='top'&&x.layer!=='out');return B}
  const p=confP(q),B=confLayout({iw:p.w,ih:p.h,t:+P.wall||150,ops:[{side:'s',door:true,hl:450,cx:confDoorX(p.w),cy:p.h}],obs:[],outs:[],ceil:carpCeil()},q);B.items=B.items.filter(x=>x.layer!=='ceil'&&x.layer!=='top'&&x.layer!=='out');B.door={x:confDoorX(p.w)};return B}
/* the layout's pieces as real objects, the room's inside corner at (x0,y0) */
function confObjs(B,x0,y0,roomId){return B.items.map(it=>{const x=Math.round(x0+it.x),y=Math.round(y0+it.y);let o;if(it.l.carp){o=carpItem(it.l.carp,it.l.w,x,y,it.r);if(it.back)o.back=true}else{o=itemFromLib(it.l,x,y,it.r);if(it.z!=null)o.z=Math.round(it.z)}o.tp=roomId;return o})}
/* fit out a drawn room. The last fit-out of the same room is replaced, so doing it twice does not stack. opt.quiet: no undo step, no redraw (the AI command) */
function confFit(room,q,opt){opt=opt||{};const env=confEnv(room);if(!env.ok){if(!opt.quiet)toast(env.why);return{err:env.why}}const B=confLayout(env,q);if(B.tooBig){if(!opt.quiet)toast(B.notes[0]);return{err:B.notes[0]}}
  if(!opt.quiet)checkpoint();S.objs=S.objs.filter(o=>o.tp!==room.id);const objs=confObjs(B,env.x0,env.y0,room.id);objs.forEach(o=>S.objs.push(o));const p=Object.assign({},B.p);delete p.w;delete p.h;room.tpl={code:'CONF',p};clashDirty=true;
  if(!opt.quiet){sel=new Set([room.id]);markDirty();render();renderInspector();schedule3D();toast(`Conference room fitted out: ${B.seats} seats, ${objs.length} items. Undo takes it all out in one step.`)}return{B,objs}}
/* a new conference room, placed the way every room template is: to the right of the plan, with a door */
function confPlace(q,x0,y0){const p=confP(q),wt=+P.wall||150,id=uid(),room={id,t:'room',name:'Conference room',pts:rectP(Math.round(x0),Math.round(y0),Math.round(x0+p.w+wt),Math.round(y0+p.h+wt)),gid:null,tpl:{code:'CONF',p:{}}},objs=[room];
  const dr=LIB.find(l=>l.code==='DR900')||LIB.find(l=>l.shape==='door');if(dr)placeObjs(dr,Math.round(x0+wt/2+confDoorX(p.w)),Math.round(y0+p.h+wt),0).forEach(o=>objs.push(o));
  checkpoint();objs.forEach(o=>S.objs.push(o));const r=confFit(room,q,{quiet:true});sel=new Set([id]);clashDirty=true;markDirty();return r.err?null:room}
TPL.CONF={code:'CONF',name:'Conference room',disc:'Architecture',sub:'fitted out from the room size and a seat count',what:'conference room',fields:[
  {k:'w',l:'Room width, clear inside (mm)',d:6000,min:2500,max:40000,step:100,newOnly:1},{k:'h',l:'Room depth, clear inside (mm)',d:4000,min:2500,max:40000,step:100,newOnly:1},
  {k:'seats',l:'Seats',d:0,min:0,max:CONF.seatsMax,int:1,auto:1,note:'Auto = worked out from the room size. Or type a number'},
  {k:'disp',l:'Screen',d:'display',opts:[['display','Wall display'],['projector','Projector and screen']]},
  {k:'bench',l:'Back bench',d:'yes',opts:[['yes','With a back bench'],['no','No back bench']]},
  {k:'acou',l:'Acoustic panels',d:'yes',opts:[['yes','With acoustic panels'],['no','No acoustic panels']]}],build:confBuild,fit:(room,q)=>!confFit(room,q).err,place:confPlace,
  /* asked before a room that already has a fit-out is fitted out again (owner, 17 Dec 2026) */
  warn:room=>confHas(room)?'This room already has a conference room fit-out. Fitting it out again replaces that fit-out: pieces you have moved or edited since go back to where the fit-out puts them, and pieces you deleted come back. Undo brings back what is there now.':''};
function confHas(room){return!!(room&&room.tpl&&room.tpl.code==='CONF'&&S.objs.some(o=>o.tp===room.id))}
/* ---- measurements: plain numbers taken from what is drawn in the room. No pass or fail, no ranges ---- */
function confMeasure(room){const its=S.objs.filter(o=>o.t==='item'&&visible(o)&&pointInPoly(o.x,o.y,room.pts)),disp=its.filter(o=>o.shape==='screen'||(o.shape==='tv'&&o.w>=CONF.dispMinW)).sort((a,b)=>b.w-a.w)[0];if(!disp)return null;
  const chairs=its.filter(o=>o.shape==='chair'),dist=chairs.map(o=>Math.hypot(o.x-disp.x,o.y-disp.y)),spk=its.filter(o=>o.shape==='spk'||o.shape==='spkbox'),cs=spk.filter(isCeil);
  const nn=cs.length>1?cs.map(a=>Math.min(...cs.filter(b=>b!==a).map(b=>Math.hypot(a.x-b.x,a.y-b.y)))):[],sum=(l,f)=>l.reduce((a,o)=>a+f(o),0);
  const wallP=sum(its.filter(o=>o.shape==='apan'&&!isCeil(o)),o=>o.w*(+o.h||0))/1e6,ceilP=sum(its.filter(o=>o.shape==='acp'&&isCeil(o)),o=>o.w*o.d)/1e6;
  let per=0;room.pts.forEach((a,i)=>{const b=room.pts[(i+1)%room.pts.length];per+=Math.hypot(b[0]-a[0],b[1]-a[1])});const ceilH=carpCeil(),wallA=per*ceilH/1e6,ceilA=Math.abs(polyArea(room.pts))/1e6;
  return{name:disp.name,w:disp.w,h:+disp.h||0,diag:Math.hypot(disp.w,+disp.h||0),seats:chairs.length,near:dist.length?Math.min(...dist):null,far:dist.length?Math.max(...dist):null,ratio:dist.length&&disp.h>0?Math.max(...dist)/disp.h:null,
    speakers:spk.length,ceilSpeakers:cs.length,spMin:nn.length?Math.min(...nn):null,spMax:nn.length?Math.max(...nn):null,wallP,ceilP,wallA,ceilA,wallShare:wallA>0?wallP/wallA*100:0,ceilShare:ceilA>0?ceilP/ceilA*100:0}}
function confMeasureHTML(room){const m=confMeasure(room);if(!m)return'';const mm=v=>fmt(v)+' mm',R=[['Display width',mm(m.w)],['Display height',mm(m.h)],['Display diagonal',`${mm(m.diag)} (${(m.diag/25.4).toFixed(0)} in)`],['Seats (chairs)',String(m.seats)]];
  if(m.near!=null)R.push(['Display to nearest seat',mm(m.near)],['Display to farthest seat',mm(m.far)]);if(m.ratio!=null)R.push(['Farthest seat distance ÷ display height',m.ratio.toFixed(1)]);
  R.push(['Speakers',`${m.speakers}${m.ceilSpeakers?` (${m.ceilSpeakers} in the ceiling)`:''}`]);if(m.spMin!=null)R.push(['Ceiling speaker spacing',Math.abs(m.spMax-m.spMin)<1?mm(m.spMin):`${fmt(m.spMin)} to ${fmt(m.spMax)} mm`]);
  R.push(['Acoustic wall panels',`${m.wallP.toFixed(2)} m² (${m.wallShare.toFixed(1)} % of ${m.wallA.toFixed(1)} m² of wall)`],['Acoustic ceiling panels',`${m.ceilP.toFixed(2)} m² (${m.ceilShare.toFixed(1)} % of ${m.ceilA.toFixed(1)} m² of ceiling)`]);
  return`<div class="sec">Conference room measurements</div><p class="muted" id="conf-disp" style="margin:2px 0 6px">${esc(m.name)}</p><dl class="kv" id="conf-meas">${R.map(r=>`<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('')}</dl><p class="muted">Measured from the plan as drawn, to the centre of each chair. Sizes are the items' outside sizes; wall area is the room's perimeter times the ceiling height, doors and windows not taken out. These are measurements only.</p>`}
