/* ================= how a door opens =================
   A door is an item of shape door (one leaf) or door2 (two), as it always was. Four more fields, each left out when it says nothing new, so an older plan is as it was
   and an older StoreyBook shows a sliding door as the swing door it knows:
     leaf    slide (one leaf along the face of the wall), slide2 (leaves in the opening, one behind the other), pocket (into the wall), fold (concertina), open (no door at all)
     leaves  how many leaves, for slide2 and fold; left out, it follows from the width
     glass   glass leaves
     full    the opening goes up to the ceiling of the room
     wide    a swing door of two leaves that are not alike: how wide the wide one is. It hangs on the hinge side, and flip puts it on the other
   A door has a hinge side (local -x; flip puts it on the other) and a side it opens to (local +y). On the doors that do not swing the hinge side is where the leaves go when the door is
   open. The drawing, the 3D and the commands are in 496-openings.js. The widths a door can have are STARTING VALUES for this app, not rules */
const DOOR_KIND={single:{n:'Single door',g:'Glass door',lo:400,hi:1600,w:900,c:'DR'},double:{n:'Double door',g:'Glass double door',lo:800,hi:4000,w:1800,c:'DR'},
  sliding:{leaf:'slide',n:'Sliding door',g:'Sliding glass door',lo:500,hi:3000,w:900,c:'SLD'},sliding_double:{leaf:'slide2',n:'Sliding doors',g:'Sliding glass doors',lo:1000,hi:12000,w:1800,c:'SLD'},
  pocket:{leaf:'pocket',n:'Pocket door',g:'Glass pocket door',lo:500,hi:2000,w:800,c:'PKD'},folding:{leaf:'fold',n:'Folding door',g:'Glass folding door',lo:500,hi:12000,w:800,c:'FLD'},opening:{leaf:'open',n:'Opening, no door',lo:300,hi:30000,w:900,c:'OPN'}};
const isDoorItem=o=>!!o&&o.t==='item'&&/^door/.test(o.shape||''),doorLeaf=o=>o&&o.leaf||'',doorKind=o=>{const l=doorLeaf(o);return l?Object.keys(DOOR_KIND).find(k=>DOOR_KIND[k].leaf===l):o.shape==='door2'?'double':'single'};
/* the shape under it: what an older version of the app takes it for */
const doorBase=(leaf,w)=>leaf==='slide'||leaf==='pocket'?'door':leaf==='slide2'?'door2':w>=1600?'door2':'door';
/* the shapes of the library rows: door-slide2g is a pair of sliding glass doors */
function doorOf(l){const m=/^door-(slide2|slide|pocket|fold|open)(g?)$/.exec(l&&l.shape||'');return m?{leaf:m[1],glass:!!m[2],shape:doorBase(m[1],l.w)}:null}
const doorLibShape=o=>doorLeaf(o)?'door-'+o.leaf+(o.glass&&o.leaf!=='open'?'g':''):o.shape;
/* can it be turned to have its hinge, or its leaves, on the other side? A double door and a plain opening are the same both ways */
/* a wide and a narrow leaf: the wide one is more than half, and the narrow one has 150 mm at least. [the leaf on the hinge side, the other] */
const doorWideOk=(v,w)=>typeof v==='number'&&isFinite(v)&&v>w/2+9&&w-v>=150,doorParts=o=>o.wide&&doorWideOk(o.wide,o.w)?[o.wide,o.w-o.wide]:[o.w/2,o.w/2];
function doorWide(o,v){if(v){o.wide=Math.round(v);o.cf=o.wide}else{delete o.wide;delete o.flip;o.cf=o.w/2}return o}
const canFlip=o=>!!o&&!!(o.wide&&!doorLeaf(o))||!!o&&(doorLeaf(o)?o.leaf!=='open':o.shape==='door'||!!doorOf(o)&&doorOf(o).leaf!=='open');
const doorLeaves=o=>{const n=Math.round(+o.leaves);if(n>=2&&n<=12)return n;return o.leaf==='slide2'?Math.max(2,Math.round(o.w/1500)):o.leaf==='fold'?Math.max(2,2*Math.round(o.w/1200)):o.shape==='door2'?2:1};
/* the height of the opening, up to a ceiling at cap */
const doorH=(o,cap)=>o.full?cap:Math.min(cap,Math.max(600,num(o.h,2100)||2100));
/* the openings of a floor for its facade: one that goes up to the ceiling has the height of it */
const doorOps=(L,top)=>L.map(o=>o.full&&!isWin(o)?Object.assign({},o,{full:undefined,h:typeof top==='function'?top(o):top}):o);
/* the thickness of the wall it stands in, or its own depth if that is more: the leaf of a sliding door hangs on the face of the wall. The walls are worked out once for one drawing */
let doorRuns=null;function doorWalls(){if(!doorRuns||doorRuns.s!==S.objs||doorRuns.n!==S.objs.length){doorRuns={s:S.objs,n:S.objs.length,r:wallRuns(),c:null};queueMicrotask(()=>{doorRuns=null})}return doorRuns.r}
const doorOn=(o,r)=>{/* most walls of a floor are nowhere near this door */if(o.x<Math.min(r.a[0],r.b[0])-61||o.x>Math.max(r.a[0],r.b[0])+61||o.y<Math.min(r.a[1],r.b[1])-61||o.y>Math.max(r.a[1],r.b[1])+61)return false;const vx=(r.b[0]-r.a[0])/r.L,vy=(r.b[1]-r.a[1])/r.L,g=(o.r||0)*Math.PI/180;return Math.abs(Math.cos(g)*vy-Math.sin(g)*vx)<0.05&&segDist(o.x,o.y,r.a,r.b)<=60};
/* the walls in the square of 4 m a door stands in, once a drawing has many */
function doorNear(o){const R=doorWalls();if(R.length<60)return R;const D=doorRuns;if(!D.c){D.c=new Map();R.forEach(r=>{if(r.curve)return;const x1=Math.floor((Math.max(r.a[0],r.b[0])+61)/4000),y1=Math.floor((Math.max(r.a[1],r.b[1])+61)/4000);for(let x=Math.floor((Math.min(r.a[0],r.b[0])-61)/4000);x<=x1;x++)for(let y=Math.floor((Math.min(r.a[1],r.b[1])-61)/4000);y<=y1;y++){const k=x+','+y,L=D.c.get(k);if(L)L.push(r);else D.c.set(k,[r])}})}return D.c.get(Math.floor(o.x/4000)+','+Math.floor(o.y/4000))||[]}
const doorT=o=>!doorLeaf(o)&&!doorOf(o)||!isFinite(o.x)?o.d:doorNear(o).reduce((m,r)=>!r.curve&&doorOn(o,r)?Math.max(m,r.t):m,o.d);
/* how much wall there is beside the opening for the leaf: up to the end of its wall, or the first wall that meets it on the side the leaf is on. [the side it goes to now, the other side] */
function doorBeside(o){const D=doorDir(o),R=doorWalls(),l=doorLeaf(o),half=doorT(o)/2;return[1,-1].map(k=>{const u=[D.hinge[0]*k,D.hinge[1]*k];let far=0;R.forEach(r=>{if(!r.curve&&doorOn(o,r))[r.a,r.b].forEach(p=>{far=Math.max(far,(p[0]-o.x)*u[0]+(p[1]-o.y)*u[1])})});
  if(l==='slide'){const p=[o.x+D.into[0]*(half+45),o.y+D.into[1]*(half+45)];R.forEach(r=>{if(r.curve)return;const e=[r.b[0]-r.a[0],r.b[1]-r.a[1]],q=u[0]*e[1]-u[1]*e[0];if(Math.abs(q)<1e-6*r.L)return;const dx=r.a[0]-p[0],dy=r.a[1]-p[1],t=(dx*e[1]-dy*e[0])/q,s=(dx*u[1]-dy*u[0])/q;if(t>0&&s>=0&&s<=1)far=Math.min(far,t-r.t/2)})}return Math.round(Math.max(0,far-o.w/2))})}
const doorSlides=o=>/^(slide|pocket)$/.test(doorLeaf(o));
/* its leaf goes to the side with room for it, when nobody has said which */
function doorFit(o){if(!doorSlides(o))return o;const b=doorBeside(o);if(b[0]<o.w-60&&b[1]>b[0]){if(o.flip)delete o.flip;else o.flip=true}return o}
const doorNoRoom=o=>{if(!doorSlides(o))return'';const b=doorBeside(o)[0];return b>0&&b<o.w-60?`its leaf is ${fmt(o.w)} wide and there is ${fmt(b)} of wall beside the opening for it`:''};
/* the room it takes to stand in front of it is only what swings or folds out; a leaf on the face of the wall keeps the wall beside it free */
function doorZone(o){const w=o.w,d=doorT(o),k=o.flip?-1:1,z=[],l=doorLeaf(o);if(l==='slide')z.push(rectP(k>0?-w*1.5:-w/2,d/2,k>0?w/2:w*1.5,d/2+60));if(l==='fold')z.push(rectP(-w/2,d/2,w/2,d/2+w/doorLeaves(o)));if(l&&o.cf>0)z.push(rectP(-w/2,d/2,w/2,d/2+o.cf));return z}
/* a sliding door stands shut, as its symbol shows it; a swing door stands open, as its symbol does */
const doorStart=o=>doorLeaf(o)?{open:false,a:0}:{open:true,a:Math.PI/2};
/* its library name and code once it is not the size, or the kind, of its library item */
const doorName=(k,w,glass)=>`${glass&&DOOR_KIND[k].g||DOOR_KIND[k].n} ${Math.round(w)}`,doorCode=(k,w,glass)=>(glass?k==='single'||k==='double'?'DG':DOOR_KIND[k].c==='SLD'?'SLG':DOOR_KIND[k].c+'G':DOOR_KIND[k].c)+Math.round(w);
/* a name the app gave it, and not one a person typed */
const doorOwnName=o=>new RegExp('^('+Object.values(DOOR_KIND).flatMap(k=>[k.n,k.g]).filter(Boolean).concat('Sliding doors, two leaves','Sliding glass doors, two leaves','Folding doors').join('|')+') \\d+$','i').test(o.name||'');
/* another kind or another size: the code, the name and the room it swings in follow */
function doorMake(o,k,w,glass){const K=DOOR_KIND[k],own=!o.name||doorOwnName(o),l=K.leaf;o.w=w;o.shape=k==='double'?'door2':l?doorBase(l,w):'door';if(l)o.leaf=l;else delete o.leaf;if(glass&&l!=='open')o.glass=true;else delete o.glass;if(!l||!/^(slide2|fold)$/.test(l))delete o.leaves;if(o.wide!=null&&(k!=='double'||!doorWideOk(o.wide,w)))delete o.wide;
  if(!canFlip(o))delete o.flip;o.cf=l?0:k==='double'?o.wide||w/2:w;o.cb=0;const L=LIB.find(q=>q.w===w&&q.cat==='Door'&&(l?q.shape===doorLibShape(o):q.shape===o.shape&&/^DG\d/.test(q.code)===!!o.glass));if(own)o.name=L?L.name:doorName(k,w,o.glass);if(!o.code||/^(DR|DG|SLD|SLG|PKDG?|FLDG?|OPN)\d+$/.test(o.code))o.code=L?L.code:doorCode(k,w,o.glass);return o}
/* where it opens to and where its hinge is, as directions on the plan */
const doorDir=o=>{const g=(o.r||0)*Math.PI/180,c=Math.cos(g),s=Math.sin(g),k=o.flip?1:-1;return{into:[-s,c],hinge:[c*k,s*k],along:[c,s]}};
const DOOR_COMPASS={north:[0,-1],south:[0,1],east:[1,0],west:[-1,0],top:[0,-1],bottom:[0,1],right:[1,0],left:[-1,0],n:[0,-1],s:[0,1],e:[1,0],w:[-1,0]},doorWay=v=>{const a=(Math.atan2(v[0],-v[1])*180/Math.PI+360)%360;return['north','north-east','east','south-east','south','south-west','west','north-west'][Math.round(a/45)%8]};
/* turn it so that it opens to the side n and has its hinge towards h; either may be left out */
function doorTurn(o,n,h){const D=doorDir(o);if(n&&n[0]*D.into[0]+n[1]*D.into[1]<0){o.r=(((o.r||0)+180)%360+360)%360;if(canFlip(o)){if(o.flip)delete o.flip;else o.flip=true}}
  if(h&&canFlip(o)){const q=doorDir(o).hinge;if(h[0]*q[0]+h[1]*q[1]<0){if(o.flip)delete o.flip;else o.flip=true}}return o}
