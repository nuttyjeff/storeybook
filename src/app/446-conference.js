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
  tables:['MT1680','MT1890','MT2412','MT3612','MT4812','MT4815'],runs:['MT3612','MT4815'],runMax:4,
  chair:'CH-MTG',sbar:'SBAR',cam:'CAM-C',proj:'PRJ-C',spk:'SPK',cmic:'MIC-C',tmic:'MIC-T',tbox:'TCB',tcp:'TCP',rbp:'RBP',wallPanel:'AWP1206',ceilPanel:'ACP1212',boards:['WBW2412','WBW1812'],
  /* ---- the U arrangement and the seven room sizes (owner, 17 Dec 2026: "24ppl and abv - we typically have a U shaped layout, with back benches";
     "the mouth U shape should always face the longer side of the room"; "target count includes backbenches"). Layout defaults, as above ---- */
  uFrom:24,        /* owner: a room fitted for this many or more gets the U (Arrangement = Auto) */
  uDepth:750,      /* layout default: depth of the U's tables */
  uTableH:730,     /* layout default: height of the U's tables, as the library meeting tables */
  uBox:2400,       /* layout default: one connection box for about this much of each table of the U */
  benchSeat:600,   /* layout default: bench length taken by one person; bench seats count in the seat total */
  uDoorEnd:1500,   /* layout default: with a door in the back wall at a corner, the U's bench stops this far short of that corner */
  /* the room sizes offered: [sqm, clear width, clear depth, people]. The people count includes the back bench */
  sizes:[[26,4000,6500,12],[40,5000,8000,16],[60,10000,6000,24],[70,10800,6500,28],[80,11400,7000,32],[90,12000,7500,36],[100,12500,8000,40]],
  /* ---- projector screens for the U. APPROVED BY THE OWNER as drafted (17 Dec 2026). Drafted from public sources: AVIXA's DISCAS calculator pages,
     and Draper and Epson guides. The paid AVIXA standard ANSI/INFOCOMM V202.01 was NOT read. Nothing checks a room against these ---- */
  scrN:3,          /* owner: "multiple projectors ... (ideally 3)". Two, then one, when three do not fit the wall */
  scrGap:300,      /* gap between screens side by side */
  scrBottom:1200,  /* bottom of the image above the floor */
  scrFar:6,        /* image height = farthest viewer distance / this. The farthest viewer is the back bench (room depth less half the bench depth) */
  scrSpare:1.02,   /* the smallest stock size whose height meets that with 2 percent to spare */
  scrNear:1.5,     /* the U's legs start no closer to the screen wall than this many image heights (a third-party rule of thumb), and never closer than front */
  scrStock:[[80,1723,1077],[90,1939,1212],[100,2154,1346],[110,2369,1481],[120,2585,1615]] /* 16:10 stock sizes: [inches, image width, image height] */};
const confLib=c=>LIB.find(l=>l.code===c&&l.shape!=='set');
function confP(q){q=q||{};const yn=(v,d)=>v==null||v===''?d:!(v===false||/^(no|false|0|off)$/i.test(String(v))),lim=(v,d)=>Math.max(2500,Math.min(40000,Math.round(num(v,d))));
  const sz=confSize(q.size);return{w:lim(q.w,sz?sz[1]:6000),h:lim(q.h,sz?sz[2]:4000),seats:Math.max(0,Math.min(CONF.seatsMax,Math.round(num(q.seats,q.seats==null&&sz?sz[3]:0)))),disp:/^proj/i.test(q.disp||'')?'projector':/^(disp|wall)/i.test(q.disp||'')?'display':'auto',front:/^[nsew]$/.test(q.front||'')?q.front:undefined,bench:yn(q.bench,!sz||sz[3]>=CONF.uFrom)?'yes':'no',acou:yn(q.acou,true)?'yes':'no',
    arr:/^u/i.test(q.arr||'')?'u':/^(t|one)/i.test(q.arr||'')?'table':'auto'}}
/* one of the seven room sizes, by its square metres ("60", 60, "60 sqm") */
const confSize=v=>CONF.sizes.find(s=>String(s[0])===String(v==null?'':v).replace(/\D/g,''));
/* the projector screen for a stock size: the library's, or the same thing made up when the library in use does not have it */
const confScr=s=>confLib('SCR'+s[0])||{code:'SCR'+s[0],name:`Projector screen ${s[0]} inch 16:10 (wall)`,cat:'Electrical',shape:'screen',w:s[1],d:120,h:s[2],a:0,seats:0,cf:0,cb:0,nests:false,rate:null,mount:'wall',mh:CONF.scrBottom};
/* a table of the U: an ordinary item like a library meeting table, made to the length the room gives */
const confUTable=w=>({code:'CT'+Math.round(w),name:`Conference table ${Math.round(w)} x ${CONF.uDepth}`,cat:'Meeting',shape:'rect',w:Math.round(w),d:CONF.uDepth,h:CONF.uTableH,a:0,seats:0,cf:0,cb:0,nests:false,rate:null});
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
/* which arrangement: the U when it is asked for, or (Auto) when the room is fitted for uFrom people or more: the number typed, or with seats on Auto
   what the U itself seats in this room, bench included. A U that does not fit falls back to one table */
/* A refit keeps the screen wall of the first fit-out (owner, 17 Dec 2026: "Keep the screens where they were"), so a door added by hand does not flip
   the room. p.front is that wall. When a door or window now stands where the screens go, so fewer fit there than on the wall the fit-out would
   choose afresh, the screens move and the summary says so */
function confLayout(env,q){const p=confP(q),B=confArr(env,p);
  if(p.front&&!B.tooBig&&B.front===p.front&&B.nDisp<(B.u?CONF.scrN:1)){const p2=Object.assign({},p,{front:undefined}),B2=confArr(env,p2);
    if(!B2.tooBig&&B2.u===B.u&&B2.front!==p.front&&B2.nDisp>B.nDisp){B2.notes.unshift(B.u?'The screens moved to the opposite wall: a door or window is now where they were.':'The display moved to the opposite wall: a door or window is now where it was.');return B2}}
  return B}
function confArr(env,p){const C=CONF;let pre='';
  if(p.arr==='u'||(p.arr==='auto'&&(!p.seats||p.seats>=C.uFrom))){const B=confLay(env,p,true);if(B&&(B.tooBig?p.arr==='u':p.arr==='u'||p.seats||B.seats>=C.uFrom))return B;if(p.arr==='u')pre='The U arrangement does not fit this room, so one table is used.'}
  return confLay(env,p,false,pre)}
/* U: the screen wall is a long wall and u runs across the room's short size; otherwise the display wall is a short wall and u runs along the room */
function confLay(env,p,U,pre){const C=CONF,horiz=env.iw>=env.ih,along=horiz!==U,L=along?env.iw:env.ih,Wd=along?env.ih:env.iw,notes=pre?[pre]:[],left=[],pieces=[],eff=p.disp==='auto'?(U?'projector':'display'):p.disp,dispU=U&&eff==='display';
  const m1=v=>(v/1000).toFixed(1),fail=why=>({p,name:'Conference room',iw:env.iw,ih:env.ih,items:[],tooBig:true,sum:[['Clear room size',`${m1(env.iw)} × ${m1(env.ih)} m`]],notes:[why]});
  /* the display goes on a short wall (the U's screens on a long wall): the one with fewer doors and windows, and when that is a tie the one further from the door */
  const ends=along?['w','e']:['n','s'],cnt=s=>env.ops.filter(o=>o.side===s).length,door0=env.ops.find(o=>o.door);let D=ends[0];
  if(ends.includes(p.front))D=p.front;else if(cnt(ends[0])!==cnt(ends[1]))D=cnt(ends[0])<cnt(ends[1])?ends[0]:ends[1];else if(door0&&(along?door0.cx:door0.cy)<L/2)D=ends[1];
  const inn=(x,y)=>D==='w'?[x,y]:D==='e'?[env.iw-x,y]:D==='n'?[y,x]:[env.ih-y,x],out=(u,v)=>D==='w'?[u,v]:D==='e'?[env.iw-u,v]:D==='n'?[v,u]:[v,env.ih-u],dirW=(fu,fv)=>D==='w'?[fu,fv]:D==='e'?[-fu,fv]:D==='n'?[fv,fu]:[fv,-fu];
  const LS={w:{w:'front',e:'back',n:'a',s:'b'},e:{e:'front',w:'back',n:'a',s:'b'},n:{n:'front',s:'back',w:'a',e:'b'},s:{s:'front',n:'back',w:'a',e:'b'}}[D];
  /* what is taken along each wall (and along the ceiling's centre line, c), and on the floor */
  const SIDE={front:{len:Wd,b:[]},back:{len:Wd,b:[]},a:{len:L,b:[]},b:{len:L,b:[]},c:{len:L,b:[]},out:{len:L,b:[]}},floor=[],opsL=[];
  const block=(s,a0,a1)=>SIDE[s].b.push([a0,a1]);
  const freeOf=(s,e)=>{e=e==null?C.edge:e;const sd=SIDE[s],free=[];let at=e;sd.b.slice().sort((x,y)=>x[0]-y[0]).forEach(([a0,a1])=>{if(a0>at)free.push([at,a0]);at=Math.max(at,a1)});if(sd.len-e>at)free.push([at,sd.len-e]);return free};
  /* a place w long on side s, as near pref as it can be; null when there is none */
  const alloc=(s,w,pref,pad)=>{pad=pad==null?C.gap:pad;let best=null;freeOf(s).forEach(([f0,f1])=>{if(f1-f0<w)return;const c=Math.max(f0+w/2,Math.min(f1-w/2,pref));if(best==null||Math.abs(c-pref)<Math.abs(best-pref))best=c});if(best!=null)block(s,best-w/2-pad,best+w/2+pad);return best};
  /* the longest free stretch of side s, up to wMax long and at least wMin: [centre,length] */
  const span=(s,pref,wMax,wMin,e)=>{let best=null;freeOf(s,e).forEach(([f0,f1])=>{const w=Math.min(wMax,f1-f0);if(w<wMin)return;const c=Math.max(f0+w/2,Math.min(f1-w/2,pref));if(!best||w>best[1]+1||(Math.abs(w-best[1])<=1&&Math.abs(c-pref)<Math.abs(best[0]-pref)))best=[c,w]});if(best)block(s,best[0]-best[1]/2-C.gap,best[0]+best[1]/2+C.gap);return best};
  const hit=r=>floor.some(f=>r[0]<f[2]-1&&r[2]>f[0]+1&&r[1]<f[3]-1&&r[3]>f[1]+1);
  /* whatever stands on the floor within depth of a wall takes that stretch of the wall */
  const shadow=(s,depth)=>floor.forEach(f=>{if(s==='back'&&f[2]>L-depth)block(s,f[1]-C.gap,f[3]+C.gap);else if(s==='front'&&f[0]<depth)block(s,f[1]-C.gap,f[3]+C.gap);else if(s==='a'&&f[1]<depth)block(s,f[0]-C.gap,f[2]+C.gap);else if(s==='b'&&f[3]>Wd-depth)block(s,f[0]-C.gap,f[2]+C.gap)});
  /* one piece: l is a library entry or a carpentry spec, (u,v) its centre, (fu,fv) the way its front faces. A floor piece that would overlap is left out */
  const add=(l,u,v,fu,fv,layer,extra)=>{const lu=fu?l.d:l.w,lv=fu?l.w:l.d,r=[u-lu/2,v-lv/2,u+lu/2,v+lv/2];if(layer!=='out'&&(r[0]<-1||r[1]<-1||r[2]>L+1||r[3]>Wd+1))return null;
    if(layer==='floor'){if(hit(r))return null;floor.push(r)}const c=out(u,v),f=dirW(fu,fv),it=Object.assign({l,x:c[0],y:c[1],r:((Math.round(Math.atan2(f[1],f[0])*180/Math.PI)-90)%360+360)%360,layer},extra||{});pieces.push(it);return it};
  const onWall=(s,l,c,extra,off,layer)=>{const d2=l.d/2+(off==null?5:off);layer=layer||'wall';return s==='front'?add(l,d2,c,1,0,layer,extra):s==='back'?add(l,L-d2,c,-1,0,layer,extra):s==='a'?add(l,c,d2,0,1,layer,extra):add(l,c,Wd-d2,0,-1,layer,extra)};
  /* doors and windows: nothing on the wall across them, and the floor inside a door stays clear */
  let doorAt=null;env.ops.forEach(o=>{const hz=o.side==='n'||o.side==='s',A=inn(hz?o.cx-o.hl:o.cx,hz?o.cy:o.cy-o.hl),B=inn(hz?o.cx+o.hl:o.cx,hz?o.cy:o.cy+o.hl),s=LS[o.side],k=s==='front'||s==='back'?1:0,a0=Math.min(A[k],B[k]),a1=Math.max(A[k],B[k]);
    block(s,a0-C.gap,a1+C.gap);opsL.push({s,a0,a1,door:o.door});if(!o.door)return;if(!doorAt)doorAt={s,a0,a1};const dc=Math.max(C.doorClear,o.hl*2);floor.push(s==='front'?[0,a0,dc,a1]:s==='back'?[L-dc,a0,L,a1]:s==='a'?[a0,0,a1,dc]:[a0,Wd-dc,a1,Wd])});
  env.obs.forEach(o=>{const A=inn(o[0],o[1]),B=inn(o[2],o[3]);floor.push([Math.min(A[0],B[0]),Math.min(A[1],B[1]),Math.max(A[0],B[0]),Math.max(A[1],B[1])])});
  /* the table: the smallest that seats the number asked for, or the largest that fits */
  const ch=confLib(C.chair),cd=C.chairOut+(ch?ch.d:600)/2,bsp=carpSpec('bench'),csp=carpSpec('low'),vc=Wd/2,cands=U?[]:confTables(),ceilR=[];
  let benchOn,placed=0,tLen,tu,t0,t1,G,T=null,disp=null,dc=vc,ut=null,scr=null,scrN=0,tableTxt='';
  /* a ceiling piece of the U, left out when it would overlap one already there */
  const addC=(l,u,v)=>{const r=[u-l.d/2-25,v-l.w/2-25,u+l.d/2+25,v+l.w/2+25];if(ceilR.some(f=>r[0]<f[2]&&r[2]>f[0]&&r[1]<f[3]&&r[3]>f[1]))return null;const it=add(l,u,v,-1,0,'ceil');if(it)ceilR.push(r);return it};
  if(U){/* ---- the U: its base parallel to the screen wall, two legs toward it, chairs on the outside only ---- */
    if(!ch)return null;const sd=C.uDepth,ux0=C.walk+cd,uw=Wd-2*ux0;let nb=Math.floor(uw/C.chairPitch);if(nb%2===0)nb--;if(nb<3)return null;
    /* the screen size comes from the farthest viewer (the back bench; with no bench, the chairs behind the base), and the legs start scrNear image heights back */
    /* what the wall carries: the 16:10 projector screens, or with Screen = Wall display (owner, 17 Dec 2026: "Let the user choose displays") the library's wall
       displays, sized by the same rule from each one's picture height (16:9, from its inches). h is the image or picture height the rule uses */
    const st=(dispU?C.display.map(r=>confLib(r[1])).filter(Boolean).map(l=>{const inch=+(/(\d+)/.exec(l.code)||[])[1]||Math.round(Math.hypot(l.w,l.h)/25.4);return{inch,h:Math.round(inch*25.4*9/Math.hypot(16,9)),l}}):C.scrStock.map(s=>({inch:s[0],h:s[2],l:confScr(s)}))).filter(s=>C.scrBottom+s.l.h<=env.ceil);
    const lay=b=>{const far=b?L-bsp.d/2:L-C.walk-ch.d/2,need=far/C.scrFar*C.scrSpare,s=st.find(s=>s.h>=need)||st[st.length-1]||null,FR=Math.max(C.front,s?Math.ceil(C.scrNear*s.h/50)*50:0),y1=L-(b?bsp.d:0)-C.walk-cd,leg=y1-FR;return leg>=sd+C.chairPitch?{s,FR,y1,leg,need}:null};
    ut=(p.bench==='yes'&&lay(true))||lay(false);if(!ut)return null;benchOn=p.bench==='yes'&&!!lay(true);if(p.bench==='yes'&&!benchOn)left.push(`back bench (the room is not deep enough to leave a ${fmt(C.walk)} mm walkway)`);
    const {FR,y1,leg}=ut,n=Math.floor(leg/C.chairPitch),base=confUTable(uw),legA=confUTable(leg-sd),legB=confUTable(leg-sd),lc=FR+(leg-sd)/2;
    if(!add(base,y1-sd/2,vc,-1,0,'floor')||!add(legA,lc,ux0+sd/2,0,1,'floor')||!add(legB,lc,Wd-ux0-sd/2,0,-1,'floor'))return fail('Furniture already in the room is where the tables would go. Move it or delete it, then fit out again.');
    for(let i=0;i<n;i++){const u=FR+(leg-n*C.chairPitch)/2+(i+.5)*C.chairPitch;if(add(ch,u,ux0-C.chairOut,0,1,'floor'))legA.seats++;if(add(ch,u,Wd-ux0+C.chairOut,0,-1,'floor'))legB.seats++}
    /* an odd number behind the base, so the chairman has the true middle seat */
    for(let i=0;i<nb;i++)if(add(ch,y1+C.chairOut,ux0+(uw-nb*C.chairPitch)/2+(i+.5)*C.chairPitch,-1,0,'floor',i===(nb-1)/2?{label:'Chairman'}:null))base.seats++;
    placed=base.seats+legA.seats+legB.seats;tLen=leg;tu=FR+leg/2;G=C.walk;ut.ux0=ux0;ut.uw=uw;ut.lc=lc;ut.sd=sd;tableTxt=`U of three tables ${fmt(sd)} deep: base ${fmt(uw)}, legs ${fmt(leg-sd)} mm; ${base.seats} behind the base, ${legA.seats} and ${legB.seats} outside the legs`;
    /* the screens: side by side on the wall the U faces, centred on the U, each with its own projector */
    const s=ut.s,pj=dispU?null:confLib(C.proj),nm=dispU?'wall displays':'projector screens';if(!s)left.push(nm+' (the ceiling is too low for the smallest)');else{const l=s.l;let c=null,k=C.scrN;for(;k>=1;k--){c=alloc('front',k*l.w+(k-1)*C.scrGap,vc,50);if(c!=null)break}
      if(c==null)left.push(nm+' (no clear stretch of wall for one)');else{scrN=k;scr=s;dc=c;for(let i=0;i<k;i++){const v=c+(i-(k-1)/2)*(l.w+C.scrGap);disp=onWall('front',l,v,{z:C.scrBottom});if(pj)addC(pj,Math.min(L-400,C.projDist*l.w),v)}
        if(s.h<ut.need)notes.push(dispU?`${s.inch} inch is the largest display in the library that fits under the ceiling; the rule asks for ${fmt(Math.ceil(ut.need))} mm of picture height, this gives ${fmt(s.h)} mm.`:`Screens: the room depth works out at an image ${fmt(Math.ceil(ut.need))} mm high; the ${s.inch} inch (${fmt(s.h)} mm) is the largest that is stocked and fits under the ceiling, so it is used.`)
        const sb=confLib(C.sbar),cam=confLib(C.cam);if(sb)onWall('front',sb,dc,{z:Math.min(+sb.mh||850,C.scrBottom-sb.h-40)});
        if(cam){const z=C.scrBottom+l.h+20,up=z+cam.h<=env.ceil-100;if(k===2||(k===3&&!up))onWall('front',cam,k===2?dc:dc+(l.w+C.scrGap)/2);else if(up)onWall('front',cam,dc,{z});else{const cc=alloc('front',cam.w,dc+l.w/2+300);if(cc!=null)onWall('front',cam,cc);else left.push('camera (no space beside the screen)')}}}}
  }else{
  if(!cands.length)return fail('The meeting tables this fit-out uses are not in the library. Reset the library, or add a meeting table.');
  const fit=(c,comfy)=>(comfy?C.front:C.frontMin)+c.len+(c.ends?cd:0)+(comfy?C.walk:C.sideMin)<=L&&c.tw+2*cd+2*(comfy?C.walk:C.sideMin)<=Wd,ok=cands.filter(c=>fit(c,false)),auto=cands.filter(c=>fit(c,true)).pop()||ok[ok.length-1];
  if(!auto){const s=cands[0];return fail(`The room is too small for a meeting table with chairs round it. The smallest needs ${m1(C.frontMin+s.len+C.sideMin)} × ${m1(s.tw+2*cd+2*C.sideMin)} m clear.`)}
  const want=p.seats||auto.cap;T=ok.find(c=>c.cap>=want)||ok[ok.length-1];let seats=Math.min(want,T.cap);
  const sideN=Math.min(seats,2*T.side),nA=Math.ceil(sideN/2),nB=sideN-nA,far=T.ends>0&&seats-sideN>=1;let head=T.ends>0&&seats-sideN>=2;
  let used=T.len+(far?cd:0)+(head?cd:0);
  /* the chair at the head goes when the table, centred, would leave it less than frontMin; with no bench asked for the table moves back instead */
  if(head&&(L-used)/2<C.frontMin&&!(p.bench==='no'&&L-used>=C.frontMin+C.sideMin)){head=false;used-=cd}
  benchOn=p.bench==='yes'&&(L-bsp.d-used)/2>=C.walk;const g=(L-(benchOn?bsp.d:0)-used)/2,front=benchOn?g:Math.max(g,Math.min(C.frontMin,L-used-C.sideMin));
  if(p.bench==='yes'&&!benchOn)left.push(`back bench (the room is not long enough to leave a ${fmt(C.walk)} mm walkway)`);
  t0=front+(head?cd:0);t1=t0+T.len;tu=(t0+t1)/2;tLen=T.len;G=vc-T.tw/2-cd;tableTxt=`${T.k>1?T.k+' × ':''}${T.l.name}`;
  for(let i=0;i<T.k;i++)if(!add(T.l,t0+T.l.w*(i+.5),vc,0,1,'floor'))return fail('Furniture already in the room is where the table would go. Move it or delete it, then fit out again.');
  if(ch){const va=vc-T.tw/2-C.chairOut,vb=vc+T.tw/2+C.chairOut;for(let i=0;i<nA;i++)if(add(ch,t0+(i+.5)*T.len/nA,va,0,1,'floor'))placed++;for(let i=0;i<nB;i++)if(add(ch,t0+(i+.5)*T.len/nB,vb,0,-1,'floor'))placed++;
    if(far&&add(ch,t1+C.chairOut,vc,-1,0,'floor'))placed++;if(head&&add(ch,t0-C.chairOut,vc,1,0,'floor'))placed++}else left.push('chairs (the meeting chair is not in the library)');
  /* the display wall */
  {const tab=eff==='projector'?C.screen:C.display,i=tab.findIndex(r=>L<=r[0]);for(const l of tab.slice(0,i+1).map(r=>confLib(r[1])).filter(Boolean).reverse()){if((+l.mh||0)+l.h>env.ceil)continue;const c=alloc('front',l.w,vc);if(c!=null){disp=onWall('front',l,c);dc=c;break}}}
  if(!disp)left.push(eff==='projector'?'projector screen (no clear stretch of wall for it)':'wall display (no clear stretch of wall for it)');
  if(disp){const dl=disp.l,sb=confLib(C.sbar),cam=confLib(C.cam),pj=confLib(C.proj),z0=+dl.mh||0;
    if(sb){const z=Math.min(+sb.mh||850,z0-sb.h-40);if(z>=300)onWall('front',sb,dc,{z});else left.push('soundbar (no space under the screen)')}
    if(cam){const z=z0+dl.h+20;if(z+cam.h<=env.ceil-100)onWall('front',cam,dc,{z});else{const c=alloc('front',cam.w,dc+dl.w/2+300);if(c!=null)onWall('front',cam,c);else left.push('camera (no space beside the screen)')}}
    if(eff==='projector'&&pj){const c=alloc('c',pj.d,Math.min(L-400,C.projDist*dl.w),50);if(c!=null)add(pj,c,dc,-1,0,'ceil')}}
  }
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
  /* bench seats count (owner, 17 Dec 2026). In the U the bench runs the whole clear back wall, and stops uDoorEnd short of a corner with a door in it */
  let benchSeats=0;
  if(benchOn){shadow('back',bsp.d);if(U)opsL.forEach(o=>{if(o.s!=='back'||!o.door)return;if(o.a1>Wd-C.uDoorEnd)block('back',Wd-C.uDoorEnd,Wd);if(o.a0<C.uDoorEnd)block('back',0,C.uDoorEnd)});const sp=span('back',vc,1e9,C.benchMin,U?0:null),b=sp&&onWall('back',{carp:'bench',name:'Bench seat',w:Math.round(sp[1]),d:bsp.d},sp[0],{back:true},0,'floor');if(b){benchSeats=Math.floor(b.l.w/C.benchSeat);block('a',L-bsp.d-C.gap,L);block('b',L-bsp.d-C.gap,L)}else left.push('back bench (a door, a window or furniture is in the way)')}
  const total=placed+benchSeats;if(p.seats&&total<p.seats)notes.push(`${total} of the ${p.seats} seats asked for fit.`);
  /* side walls: the low cabinet and the whiteboard on the side away from the door, acoustic panels on the other */
  const sA=doorAt&&doorAt.s==='a'?'b':'a',sB=sA==='a'?'b':'a';
  if(G>=csp.d+C.walk){shadow(sA,csp.d);const sp=span(sA,L*0.3,C.credLen,C.credMin);if(!(sp&&onWall(sA,{carp:'low',name:'Low cabinet',w:Math.round(sp[1]),d:csp.d},sp[0],null,0,'floor')))left.push('low cabinet (no clear stretch of side wall)')}else left.push(`low cabinet (it would leave less than a ${fmt(C.walk)} mm walkway)`);
  if(G>=C.walk){let done=false;for(const l of C.boards.map(confLib).filter(Boolean)){const c=alloc(sA,l.w,L*0.7);if(c!=null){onWall(sA,l,c);done=true;break}}if(!done)left.push('whiteboard (no clear stretch of side wall)')}else left.push(`whiteboard (less than ${fmt(C.walk)} mm to stand at it)`);
  if(p.acou==='yes'){const wp=confLib(C.wallPanel);if(wp){const pit=wp.w+C.panelGap,n=Math.max(1,Math.floor(tLen/pit));for(let i=0;i<n;i++){const c=alloc(sB,wp.w,tu+(i-(n-1)/2)*pit,C.panelGap/2);if(c!=null)onWall(sB,wp,c)}}}
  /* the ceiling over the table: microphone at the centre, acoustic panels along the centre line, a speaker row down each side */
  if(U){const {ux0,uw,y1,FR,leg,lc,sd}=ut,mc=confLib(C.cmic),cp=confLib(C.ceilPanel),sk=confLib(C.spk),tb=confLib(C.tbox),tm=confLib(C.tmic),bu=y1-sd/2,in0=ux0+sd+C.spkOff,inW=Wd-2*in0;
    /* a ceiling microphone over the middle of each table; a speaker row inside the U along each table; acoustic panels over the base where the ceiling is free */
    if(mc)[[bu,vc],[lc,ux0+sd/2],[lc,Wd-ux0-sd/2]].forEach(a=>addC(mc,a[0],a[1]));
    if(sk){const nB=Math.max(1,Math.round(inW/C.spkSpacing)),nL=Math.max(1,Math.round((leg-sd)/C.spkSpacing));/* a speaker that would hang where a projector is moves along its row */const spk=(u,v,du,dv)=>[0,-1,1,-2,2].some(k=>addC(sk,u+k*400*du,v+k*400*dv));
      for(let i=0;i<nB;i++)spk(y1-sd-C.spkOff,in0+(i+.5)*inW/nB,0,1);for(let i=0;i<nL;i++){const u=FR+(i+.5)*(leg-sd)/nL;spk(u,in0,1,0);spk(u,Wd-in0,1,0)}}
    if(p.acou==='yes'&&cp){const n=Math.max(1,Math.floor((uw+50)/(cp.w+50)));for(let i=0;i<n;i++)addC(cp,bu,vc+(i-(n-1)/2)*(cp.w+50))}
    /* on each table: a connection box for about every uBox of its length, a microphone beside each */
    const top=(len,at)=>{const n=Math.max(1,Math.round(len/C.uBox)),sg=len/n;for(let i=0;i<n;i++){const c=(i+.5)*sg-len/2;if(tb)at(tb,c);if(tm){at(tm,c+sg/4);if(sg>=2400)at(tm,c-sg/4)}}};
    top(uw,(l,c)=>add(l,bu,vc+c,-1,0,'top'));top(leg-sd,(l,c)=>add(l,lc+c,ux0+sd/2,0,1,'top'));top(leg-sd,(l,c)=>add(l,lc+c,Wd-ux0-sd/2,0,1,'top'))
  }else{block('c',-1e9,t0-400);block('c',t1+400,1e9);
  {const mc=confLib(C.cmic),cp=confLib(C.ceilPanel),sk=confLib(C.spk);if(mc){const c=alloc('c',mc.w,tu,50);if(c!=null)add(mc,c,vc,0,1,'ceil')}
    if(p.acou==='yes'&&cp){const n=Math.max(1,Math.floor((T.len+800)/(cp.w+50)));for(let i=0;i<n;i++){const c=alloc('c',cp.w,tu+(i-(n-1)/2)*(cp.w+50),25);if(c!=null)add(cp,c,vc,0,1,'ceil')}}
    if(sk){const n=Math.max(1,Math.round(T.len/C.spkSpacing));for(let i=0;i<n;i++)[-1,1].forEach(k=>add(sk,t0+(i+.5)*T.len/n,vc+k*(T.tw/2+C.spkOff),0,1,'ceil'))}}
  /* on the table: a connection box at the middle of each table, microphones either side of it */
  {const tb=confLib(C.tbox),tm=confLib(C.tmic);for(let i=0;i<T.k;i++){const uc=t0+T.l.w*(i+.5);if(tb)add(tb,uc,vc,0,1,'top');if(tm){add(tm,uc+T.l.w/4,vc,0,1,'top');if(T.l.w>=2400)add(tm,uc-T.l.w/4,vc,0,1,'top')}}}}
  const has=f=>pieces.some(f),yes=(b)=>b?'yes':'left out';
  const sum=[['Clear room size',`${m1(env.iw)} × ${m1(env.ih)} m`],['Arrangement',U?'U, its mouth to the long wall':'One table'],['Seats',`${total}${benchSeats?`: ${placed} at the table, ${benchSeats} on the back bench`:''}${p.seats?'':' (worked out from the room size)'}`],['Table',tableTxt],
    U?[dispU?'Wall displays':'Projector screens',scrN?`${scrN} × ${scr.inch} inch, each ${fmt(scr.l.w)} × ${fmt(scr.l.h)} mm${scrN<C.scrN?` (${C.scrN} do not fit the wall)`:''}`:'left out']:[eff==='projector'?'Projector screen':'Wall display',disp?disp.l.name:'left out'],
    ['Back bench',p.bench==='yes'?yes(has(x=>x.l.carp==='bench')):'not asked for'],['Low cabinet',yes(has(x=>x.l.carp==='low'))],['Whiteboard',yes(has(x=>x.l.shape==='wboard'))],['Acoustic panels',p.acou==='yes'?`${pieces.filter(x=>x.l.shape==='apan').length} on the wall, ${pieces.filter(x=>x.l.shape==='acp').length} on the ceiling`:'not asked for']];
  if(left.length)notes.push('Left out: '+left.join('; ')+'.');notes.push('Everything placed is an ordinary item or carpentry run: move, change or delete any of it afterwards.');
  return{p,name:'Conference room',iw:env.iw,ih:env.ih,items:pieces,seats:total,tableSeats:placed,benchSeats,u:!!U,front:D,nDisp:U?scrN:(disp?1:0),scr:scr?{n:scrN,inch:scr.inch,w:scr.l.w,h:scr.l.h,pic:scr.h,kind:dispU?'display':'projector'}:null,sum,notes}}
/* the template's build: for a room not drawn yet the size comes from the inputs; for a drawn room, from the room. A new room gets no door (owner,
   17 Dec 2026: "don't make a door - let the user choose where they want the door to be at by adding a door manually") */
const CONF_NODOOR='No door is placed. Add one with the Door item where you want it, then use Change conference room inputs to fit out again clear of it.';
/* the screen wall a refit keeps: the one stored at the last fit-out, or for a fit-out made before that was stored, the wall its screen or display is on now */
function confQ(room,q,env){q=Object.assign({},q||{});if(q.front!=null||!room.tpl||room.tpl.code!=='CONF')return q;let f=null,st=room.tpl.p&&room.tpl.p.front;
  /* where the screens stand now comes first (a room turned as a whole takes its screens with it); the stored wall when there are none */
  {const o=S.objs.find(o=>o.tp===room.id&&(o.shape==='screen'||(o.shape==='tv'&&o.w>=CONF.dispMinW)));if(o)f=[['w',o.x-env.x0],['e',env.x0+env.iw-o.x],['n',o.y-env.y0],['s',env.y0+env.ih-o.y]].sort((a,b)=>a[1]-b[1])[0][0]}
  f=f||st;if(f)q.front=f;return q}
function confBuild(q,room){if(room){const env=confEnv(room);if(!env.ok)return{p:confP(q),name:'Conference room',iw:0,ih:0,items:[],tooBig:true,sum:[],notes:[env.why]};const B=confLayout(env,confQ(room,q,env));B.items=B.items.filter(x=>x.layer!=='ceil'&&x.layer!=='top'&&x.layer!=='out');return B}
  const p=confP(q),B=confLayout({iw:p.w,ih:p.h,t:+P.wall||150,ops:[],obs:[],outs:[],ceil:carpCeil()},q);B.items=B.items.filter(x=>x.layer!=='ceil'&&x.layer!=='top'&&x.layer!=='out');if(!B.tooBig)B.notes.unshift(CONF_NODOOR);return B}
/* the layout's pieces as real objects, the room's inside corner at (x0,y0) */
function confObjs(B,x0,y0,roomId){return B.items.map(it=>{const x=Math.round(x0+it.x),y=Math.round(y0+it.y);let o;if(it.l.carp){o=carpItem(it.l.carp,it.l.w,x,y,it.r);if(it.back)o.back=true}else{o=itemFromLib(it.l,x,y,it.r);if(it.z!=null)o.z=Math.round(it.z);if(it.label)o.label=it.label}/* the layout is worked out for the floor's ceiling height. In a room whose ceiling is higher (open to the soffit), what is on the ceiling is hung down to that height, so the projector still faces its screen and the speakers, microphone and panels are where the layout put them */if(isCeil(o)){const ex=Math.round(roomCeil(byId(roomId)).h-carpCeil());if(ex>0)o.drop=(+o.drop||0)+ex}o.tp=roomId;return o})}
/* fit out a drawn room. The last fit-out of the same room is replaced, so doing it twice does not stack. opt.quiet: no undo step, no redraw (the AI command) */
function confFit(room,q,opt){opt=opt||{};const env=confEnv(room);if(!env.ok){if(!opt.quiet)toast(env.why);return{err:env.why}}const B=confLayout(env,confQ(room,q,env));if(B.tooBig){if(!opt.quiet)toast(B.notes[0]);return{err:B.notes[0]}}
  if(!opt.quiet)checkpoint();S.objs=S.objs.filter(o=>o.tp!==room.id);const objs=confObjs(B,env.x0,env.y0,room.id);objs.forEach(o=>S.objs.push(o));const p=Object.assign({},B.p);delete p.w;delete p.h;p.front=B.front;room.tpl={code:'CONF',p};clashDirty=true;
  if(!opt.quiet){sel=new Set([room.id]);markDirty();render();renderInspector();schedule3D();toast(`Conference room fitted out: ${B.seats} seats${B.benchSeats?` (${B.tableSeats} at the table, ${B.benchSeats} on the back bench)`:''}, ${objs.length} items. Undo takes it all out in one step.`)}return{B,objs}}
/* a new conference room, placed the way every room template is, to the right of the plan, but with no door (see confBuild) */
function confPlace(q,x0,y0){const p=confP(q),wt=+P.wall||150,id=uid(),room={id,t:'room',name:'Conference room',pts:rectP(Math.round(x0),Math.round(y0),Math.round(x0+p.w+wt),Math.round(y0+p.h+wt)),gid:null,tpl:{code:'CONF',p:{}}},objs=[wtNew(room)];
  checkpoint();objs.forEach(o=>S.objs.push(o));const r=confFit(room,q,{quiet:true});sel=new Set([id]);clashDirty=true;markDirty();return r.err?null:room}
TPL.CONF={code:'CONF',name:'Conference room',disc:'Architecture',sub:'fitted out from the room size and a seat count',what:'conference room',fields:[
  {k:'size',l:'Size',d:'',opts:[['','Your own size']].concat(CONF.sizes.map(s=>[String(s[0]),`${s[0]} sqm for ${s[3]}`])),newOnly:1,note:'Fills in the width, depth and seats below'},
  {k:'w',l:'Room width, clear inside (mm)',d:6000,min:2500,max:40000,step:100,newOnly:1},{k:'h',l:'Room depth, clear inside (mm)',d:4000,min:2500,max:40000,step:100,newOnly:1},
  {k:'seats',l:'Seats',d:0,min:0,max:CONF.seatsMax,int:1,auto:1,note:'Auto = worked out from the room size. Or type a number'},
  {k:'arr',l:'Arrangement',d:'auto',opts:[['auto','Auto'],['table','One table'],['u','U shape']],note:`Auto = U shape for ${CONF.uFrom} people or more`},
  {k:'disp',l:'Screen',d:'auto',opts:[['auto','Auto'],['display','Wall display'],['projector','Projector and screen']],note:'Auto = a wall display for one table, projector screens for a U shape'},
  {k:'bench',l:'Back bench',d:'yes',opts:[['yes','With a back bench'],['no','No back bench']]},
  {k:'acou',l:'Acoustic panels',d:'yes',opts:[['yes','With acoustic panels'],['no','No acoustic panels']]}],build:confBuild,fit:(room,q)=>!confFit(room,q).err,place:confPlace,
  /* the dialog: choosing a Size fills in the room and the seats; typing a width or depth goes back to Your own size */
  pick:(k,v)=>{const s=k==='size'&&confSize(v);return s?{w:s[1],h:s[2],seats:s[3],bench:s[3]>=CONF.uFrom?'yes':'no',disp:s[3]>=CONF.uFrom?'projector':'display'}:k==='w'||k==='h'?{size:''}:null},
  /* asked before a room that already has a fit-out is fitted out again (owner, 17 Dec 2026) */
  warn:room=>confHas(room)?'This room already has a conference room fit-out. Fitting it out again replaces that fit-out: pieces you have moved or edited since go back to where the fit-out puts them, and pieces you deleted come back. Undo brings back what is there now.':''};
function confHas(room){return!!(room&&room.tpl&&room.tpl.code==='CONF'&&S.objs.some(o=>o.tp===room.id))}
/* ---- measurements: plain numbers taken from what is drawn in the room. No pass or fail, no ranges ---- */
function confMeasure(room){const its=S.objs.filter(o=>o.t==='item'&&visible(o)&&pointInPoly(o.x,o.y,room.pts)),scrs=its.filter(o=>o.shape==='screen').sort((a,b)=>a.x-b.x||a.y-b.y);let disp=its.filter(o=>o.shape==='screen'||(o.shape==='tv'&&o.w>=CONF.dispMinW)).sort((a,b)=>b.w-a.w)[0];if(!disp)return null;
  /* several projector screens: the middle one is the one measured to */
  const tvs=its.filter(o=>o.shape==='tv'&&o.w>=CONF.dispMinW).sort((a,b)=>a.x-b.x||a.y-b.y),grp=scrs.length>1?scrs:!scrs.length&&tvs.length>1?tvs:null;if(grp)disp=grp[Math.floor((grp.length-1)/2)];const list=grp||[disp],chm=its.find(o=>o.shape==='chair'&&o.label==='Chairman'),chD=chm?Math.hypot(chm.x-disp.x,chm.y-disp.y):null,benchSeats=its.filter(o=>o.carp==='bench').reduce((a,o)=>a+Math.floor(o.w/CONF.benchSeat),0);
  const chairs=its.filter(o=>o.shape==='chair'),dist=chairs.map(o=>Math.hypot(o.x-disp.x,o.y-disp.y)),spk=its.filter(o=>o.shape==='spk'||o.shape==='spkbox'),cs=spk.filter(isCeil);
  const nn=cs.length>1?cs.map(a=>Math.min(...cs.filter(b=>b!==a).map(b=>Math.hypot(a.x-b.x,a.y-b.y)))):[],sum=(l,f)=>l.reduce((a,o)=>a+f(o),0);
  const wallP=sum(its.filter(o=>o.shape==='apan'&&!isCeil(o)),o=>o.w*(+o.h||0))/1e6,ceilP=sum(its.filter(o=>o.shape==='acp'&&isCeil(o)),o=>o.w*o.d)/1e6;
  let per=0;room.pts.forEach((a,i)=>{const b=room.pts[(i+1)%room.pts.length];per+=Math.hypot(b[0]-a[0],b[1]-a[1])});const ceilH=carpCeil(),wallA=per*ceilH/1e6,ceilA=Math.abs(polyArea(room.pts))/1e6;
  return{name:disp.name,w:disp.w,h:+disp.h||0,diag:Math.hypot(disp.w,+disp.h||0),seats:chairs.length,benchSeats,seatsAll:chairs.length+benchSeats,screens:list.map(o=>({w:o.w,h:+o.h||0,z:+o.z||0})),chairman:chD,chairmanH:chD!=null&&disp.h>0?chD/disp.h:null,near:dist.length?Math.min(...dist):null,far:dist.length?Math.max(...dist):null,ratio:dist.length&&disp.h>0?Math.max(...dist)/disp.h:null,
    speakers:spk.length,ceilSpeakers:cs.length,spMin:nn.length?Math.min(...nn):null,spMax:nn.length?Math.max(...nn):null,wallP,ceilP,wallA,ceilA,wallShare:wallA>0?wallP/wallA*100:0,ceilShare:ceilA>0?ceilP/ceilA*100:0}}
function confMeasureHTML(room){const m=confMeasure(room);if(!m)return'';const mm=v=>fmt(v)+' mm',R=[['Display width',mm(m.w)],['Display height',mm(m.h)],['Display diagonal',`${mm(m.diag)} (${(m.diag/25.4).toFixed(0)} in)`],['Seats at the table',String(m.seats)],['Seats on the back bench',String(m.benchSeats)],['Seats in all',String(m.seatsAll)]];
  {const k=m.screens,same=k.every(a=>a.w===k[0].w&&a.h===k[0].h),sz=a=>`${fmt(a.w)} × ${fmt(a.h)} mm (${(Math.hypot(a.w,a.h)/25.4).toFixed(0)} in)`;R.unshift(['Screens',String(k.length)],[k.length>1&&same?'Each screen':'Screen size',same?sz(k[0]):k.map(sz).join(', ')]);
    if(m.chairman!=null)R.push(['Chairman to the centre screen',mm(m.chairman)],['Chairman distance ÷ screen height',m.chairmanH.toFixed(1)])}
  if(m.near!=null)R.push(['Display to nearest seat',mm(m.near)],['Display to farthest seat',mm(m.far)]);if(m.ratio!=null)R.push(['Farthest seat distance ÷ display height',m.ratio.toFixed(1)]);
  R.push(['Speakers',`${m.speakers}${m.ceilSpeakers?` (${m.ceilSpeakers} in the ceiling)`:''}`]);if(m.spMin!=null)R.push(['Ceiling speaker spacing',Math.abs(m.spMax-m.spMin)<1?mm(m.spMin):`${fmt(m.spMin)} to ${fmt(m.spMax)} mm`]);
  R.push(['Acoustic wall panels',`${m.wallP.toFixed(2)} m² (${m.wallShare.toFixed(1)} % of ${m.wallA.toFixed(1)} m² of wall)`],['Acoustic ceiling panels',`${m.ceilP.toFixed(2)} m² (${m.ceilShare.toFixed(1)} % of ${m.ceilA.toFixed(1)} m² of ceiling)`]);
  return`<div class="sec">Conference room measurements</div><p class="muted" id="conf-disp" style="margin:2px 0 6px">${esc(m.name)}</p><dl class="kv kv-fit" id="conf-meas">${R.map(r=>`<div><dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd></div>`).join('')}</dl><p class="muted">Measured from the plan as drawn, to the centre of each chair. A bench seats one person for each ${fmt(CONF.benchSeat)} mm of its length. With several screens or displays the distances are to the middle one. Sizes are the items' outside sizes; wall area is the room's perimeter times the ceiling height, doors and windows not taken out. These are measurements only.</p>`}
