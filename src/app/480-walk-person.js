/* ================= the person in Walk, third person =================
   A man or a woman in office clothes (P.person, the Person buttons in Walk), made here from cross-sections joined into one skin over a skeleton: nothing is
   fetched, one mesh, one material, and only the one chosen is in memory. Each has its own body, clothes and hair; the way of walking is one, set out by leg length.
   wfigGet() makes the figure (it is kept until the other is chosen), wfigStep(dt) poses it. Millimetres, y up, facing -z, the soles at 0.
   How it walks: each foot is planted on a point of the floor and stays there, in plan coordinates, while the body passes over it; then it swings to
   where the next step falls. The stride turns with the distance covered, and the knees are worked out from hip and foot, so the feet do not slide.
   It stands quite still: a still view is not redrawn, and nothing moves by itself for someone who asked for less motion. */
/* joints: what each hangs from */
const WFIG_J=[['hip',-1],['spine',0],['chest',1],['neck',2],['head',3],['arm',2],['fore',5],['hand',6],['leg',0],['shin',8],['foot',9],['toe',10],['fing',7]];
/* the two bodies. J: where the joints are. Cross-sections: [height, middle x, middle z, half width, to the front, to the back]; the shoe's run from the heel:
   [z, middle x, middle y, half width, up, down]. head: how much smaller than the drawn head, and where its crown is; hand: the same, from the wrist */
const WFIG_F={
man:{J:[[0,935,0],[0,1050,4],[0,1215,6],[0,1475,12],[0,1545,2],[178,1422,6],[183,1122,6],[183,868,0],[88,920,0],[88,498,0],[88,78,0],[88,18,-132],[183,778,0]],
  head:[1,1732],hand:1,heel:62,tip:83,skin:'#d6a483',hair:'#35291f',top:'#7d9ab8',cloth:'#3b4350',shoe:'#43301f',
  shirt:[[984,0,0,140,86,88],[1000,0,0,155,98,98],[1030,0,0,154,101,95],[1085,0,0,149,99,90],[1145,0,0,152,102,90],[1220,0,2,160,109,98],[1300,0,3,168,115,108],[1360,0,5,171,111,113],[1400,0,8,174,99,110],[1428,0,10,171,86,101],[1446,0,12,155,75,91],[1462,0,13,126,65,80],[1476,0,13,94,59,71],[1486,0,12,72,55,64],[1495,0,11,56,50,56]],
  hips:[[1012,0,0,140,86,86],[1010,0,0,155,99,97],[980,0,0,160,102,106],[940,0,0,167,104,118],[900,0,0,172,102,121],[862,0,0,167,92,113],[828,0,2,140,72,92],[808,0,4,80,42,58],[800,0,4,4,4,4]],
  leg:[[965,84,6,58,62,72],[925,87,5,78,84,98],[875,88,3,84,94,101],[820,88,1,82,90,92],[740,88,0,77,82,80],[640,88,-1,69,74,67],[575,88,-3,64,69,59],[535,88,-4,61,66,55],[498,88,-4,59,63,54],[460,88,-1,58,60,58],[425,88,2,57,57,62],[350,88,6,55,53,65],[250,88,7,51,51,57],[150,88,6,49,53,53],[92,88,3,51,61,56],[84,88,3,49,58,54],[89,88,3,30,36,34],[90,88,3,3,3,3]],
  ankle:[[190,88,6,36,38,42],[110,88,3,35,38,42],[50,88,2,34,40,40]],
  arm:[[1435,146,10,4,4,4],[1433,148,10,14,24,26],[1425,154,9,25,38,42],[1410,161,8,33,48,52],[1388,168,7,39,52,54],[1355,176,6,43,51,51],[1290,181,6,41,48,48],[1210,183,6,38,45,45],[1155,183,6,36,42,43],[1122,183,6,35,41,42],[1088,183,5,35,41,41],[1050,183,4,35,41,40],[960,183,1,32,36,35],[893,183,0,29,33,32],[889,183,0,31,35,34],[866,183,0,30,34,33],[864,183,0,18,20,20]],
  neck:[[1440,0,14,64,58,62],[1475,0,11,58,54,59],[1510,0,5,55,51,57],[1545,0,2,54,49,60],[1595,0,8,42,30,52]],
  skull:[[1512,0,-50,3,3,3],[1514,0,-48,20,25,22],[1522,0,-37,36,46,34],[1540,0,-18,49,68,48],[1565,0,-8,59,83,62],[1595,0,-3,66,92,80],[1625,0,0,70,95,92],[1655,0,0,73,96,98],[1688,0,0,73,94,99],[1710,0,2,66,83,91],[1726,0,3,51,63,71],[1736,0,4,29,36,40],[1739,0,4,2,2,2]],
  shoes:[[72,88,30,3,3,3],[69,88,30,20,22,24],[58,88,30,30,42,40],[20,88,30,36,58,40],[-30,88,30,36,54,40],[-75,88,28,40,40,40],[-125,88,24,46,30,40],[-165,88,22,44,24,40],[-192,88,20,33,18,40],[-205,88,18,17,12,40],[-209,88,17,3,3,3]],
  sole:[[75,88,0,1,1,1],[74,88,0,3,17,9],[72,88,0,24,17,9],[58,88,0,34,17,9],[20,88,0,37,17,9],[-30,88,0,36,17,9],[-80,88,0,43,17,9],[-130,88,0,50,17,9],[-170,88,0,47,17,9],[-198,88,0,35,17,9],[-211,88,0,18,17,9],[-214,88,0,3,17,9],[-215,88,0,1,1,1]],
  /* short hair: the hairline by angle from the front, how thick it is, and it follows the head */
  line:d=>1701-6*wfigSm(d,0.2,0.75)-46*wfigSm(d,0.7,1.3)+16*wfigSm(d,1.4,1.62)-106*wfigSm(d,1.75,2.35),thick:(y,d)=>5+(11-5*Math.sin(d)**2*(1-wfigSm(y,1690,1728)))*wfigSm(y,1600,1715)+6*wfigSm(y,1685,1715)*(1-wfigSm(y,1715,1739))*(1-wfigSm(d,0.6,1.8)),
  eye:[1636,12.5,5],brow:[1657.5,15.5,2.5],nose:1,lip:[21,1,'#b97a68'],jaw:0},
/* 1.65 m; a plain knitted top worn over light trousers that stop at the ankle, flat shoes, hair to the neck */
woman:{J:[[0,877,0],[0,1000,3],[0,1150,4],[0,1390,12],[0,1455,3],[151,1338,7],[156,1050,7],[156,812,1],[82,862,0],[82,466,0],[82,72,0],[82,17,-120],[156,729,1]],
  head:[0.945,1636],hand:0.9,heel:55,tip:76,skin:'#dcae8e',hair:'#4a3022',top:'#4b6f66',cloth:'#a99c88',shoe:'#2f2a2b',
  shirt:[[852,0,0,150,86,100],[848,0,0,173,101,122],[856,0,0,175,103,125],[900,0,0,169,102,121],[950,0,0,150,96,101],[1000,0,1,134,90,86],[1040,0,2,130,89,82],[1085,0,3,135,95,84],[1140,0,3,142,105,91],[1190,0,4,146,109,96],[1240,0,5,146,102,99],[1290,0,7,148,89,97],[1322,0,9,155,77,91],[1344,0,11,142,68,84],[1362,0,12,113,60,75],[1376,0,12,88,55,67],[1384,0,12,74,52,63],[1388,0,12,70,49,60],[1366,0,12,46,38,44]],
  hips:[[960,0,0,128,84,88],[930,0,0,148,92,100],[890,0,0,160,95,112],[850,0,0,166,91,117],[815,0,0,161,82,110],[782,0,2,134,64,88],[760,0,4,76,38,54],[752,0,4,4,4,4]],
  leg:[[905,78,6,50,54,60],[868,82,5,77,90,90],[820,82,3,81,90,97],[770,82,1,78,84,89],[695,82,0,72,77,77],[600,82,-1,63,68,63],[540,82,-3,57,63,55],[500,82,-4,54,60,51],[466,82,-4,52,57,50],[432,82,-1,51,54,54],[398,82,2,50,51,59],[325,82,6,48,47,61],[235,82,6,44,44,52],[150,82,5,41,43,46],[126,82,4,41,44,46],[121,82,4,39,42,44],[125,82,4,26,28,30],[126,82,4,3,3,3]],
  ankle:[[200,82,6,33,34,38],[140,82,5,27,29,33],[95,82,3,27,30,32],[70,82,2,29,36,33],[45,82,2,29,40,34]],
  arm:[[1344,122,11,4,4,4],[1342,124,11,13,21,23],[1333,130,10,22,33,37],[1319,137,9,29,42,46],[1302,144,8,34,45,47],[1276,150,7,36,44,45],[1215,154,7,34,41,42],[1140,156,7,31,38,38],[1082,156,7,30,36,36],[1050,156,7,29,35,36],[1018,156,6,29,35,35],[980,156,5,29,34,34],[900,156,2,26,30,29],[836,156,1,24,27,27],[832,156,1,25,29,28],[815,156,1,24,28,27],[813,156,1,15,17,17]],
  neck:[[1318,0,14,96,64,70],[1345,0,13,84,57,66],[1368,0,12,64,49,60],[1390,0,10,49,45,52],[1420,0,5,45,43,49],[1455,0,2,44,41,52],[1500,0,8,36,26,46]],
  skull:[[1518,0,-52,3,3,3],[1520,0,-49,15,22,20],[1528,0,-37,30,45,34],[1545,0,-19,47,67,48],[1568,0,-8,60,83,63],[1596,0,-3,68,92,80],[1625,0,0,71,94,92],[1655,0,0,73,95,98],[1688,0,0,72,94,99],[1710,0,2,65,83,91],[1726,0,3,51,63,71],[1736,0,4,29,36,40],[1739,0,4,2,2,2]],
  shoes:[[66,82,26,3,3,3],[63,82,26,17,22,20],[52,82,26,26,34,30],[18,82,26,31,24,30],[-28,82,26,32,14,30],[-66,82,26,36,14,30],[-86,82,25,40,24,30],[-112,82,23,42,23,30],[-150,82,20,38,17,30],[-176,82,18,26,13,30],[-188,82,17,13,9,30],[-191,82,16,3,3,3]],
  foot:[[50,82,20,18,50,10],[10,82,20,28,56,10],[-30,82,20,29,47,10],[-70,82,20,33,29,10],[-100,82,20,36,16,10],[-110,82,20,3,3,3]],
  sole:[[68,82,0,1,1,1],[67,82,0,3,12,9],[65,82,0,20,12,9],[52,82,0,29,12,9],[18,82,0,32,12,9],[-28,82,0,32,12,9],[-72,82,0,38,12,9],[-116,82,0,44,12,9],[-152,82,0,40,12,9],[-180,82,0,27,12,9],[-192,82,0,14,12,9],[-195,82,0,3,12,9],[-196,82,0,1,1,1]],
  /* a bob: from the parting down behind the cheek, following the head and drawn in to the nape; its lower edge is rounded and a little uneven (low: its sections
     under the ears) */
  line:d=>1700-14*wfigSm(d,0.1,0.55)-20*wfigSm(d,0.5,0.9)-166*wfigSm(d,0.92,1.4)-16*wfigSm(d,1.9,3)+2.5*Math.sin(d*6)*wfigSm(d,1.2,1.6),thick:(y,d)=>8+8*wfigSm(y,1690,1730)+5*wfigSm(d,1.7,2.6)*wfigSm(y,1580,1640)*(1-wfigSm(y,1690,1735)),low:[[1470,0,14,54,56,68],[1500,0,14,64,60,78],[1545,0,10,75,66,95],[1600,0,3,81,78,105]],
  eye:[1636,13,5.7],brow:[1658,14.5,1.7],nose:0.72,lip:[19.5,1.12,'#bb7468'],jaw:1}};
const wfigSm=(t,a=0,b=1)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)};
const wfigWho=()=>P.person==='woman'?'woman':'man';
/* the skin: positions, colours and which joints each point follows */
function wfigSkin(D){
  const pos=[],col=[],si=[],sw=[],ix=[],soft=[],C=c=>new T3.THREE.Color(c).convertSRGBToLinear().toArray(),J=D.J,[hs,hy]=D.head;
  const inHead=p=>[p[0]*hs,(p[1]-1739)*hs+hy,p[2]*hs],inHand=p=>[(p[0]-197)*D.hand+J[7][0],(p[1]-868)*D.hand+J[7][1],p[2]*D.hand+J[7][2]];
  /* the sections between the ones given, on a smooth curve */
  const fill=(rows,sub)=>{const R=[];rows.forEach((q,i)=>{if(!i)return R.push(q.slice());const a=rows[i-1],p=rows[i-2]||a,n=rows[i+1]||q;
      for(let k=1;k<=sub;k++){const t=k/sub,t2=t*t,t3=t2*t;R.push(q.map((v,j)=>0.5*(2*a[j]+(v-p[j])*t+(2*p[j]-5*a[j]+4*v-n[j])*t2+(3*a[j]-p[j]-3*v+n[j])*t3)))}});return R};
  const ring=(q,an,e=0.94)=>{const cs=Math.cos(an),sn=Math.sin(an),v=Math.sign(sn)*Math.abs(sn)**e;return[q[1]+q[3]*Math.sign(cs)*Math.abs(cs)**e,q[2],(v>0?q[4]:q[5])*v]};
  /* one part. W: joints from the top down, with the height of the joint between two and how far it is shared: [joint, height, reach, joint, ...] */
  const loft=(rows,N,sub,c,W,o={})=>{/* phones: about half the triangles */if(LITE3D){N=Math.max(6,Math.round(N*0.31)*2);sub=Math.min(sub,o.fine?2:1)}soft.push([pos.length/3,o.soft||0]);const c0=C(c),b0=pos.length/3,R=fill(rows,sub),m=o.side||1,dn=(rows[rows.length-1][0]<rows[0][0])!==(m<0);
    for(const q of [R[0],R[R.length-1]])if(q[3]<6)q[3]=q[4]=q[5]=0;/* closed ends */
    R.forEach((q,r)=>{for(let i=0;i<N;i++){let an=i/N*Math.PI*2;if(o.dense)an+=o.dense*Math.cos(an);/* more points round the face than behind */const[u,mid,v]=ring(q,an,o.e);
        let p=o.z?[u,Math.max(o.lo||0,mid+v),q[0]]:[u,q[0],mid-v];if(o.f)p=o.f(p,an)||p;const k=o.c?o.c(p):1;if(o.t)p=o.t(p);
        pos.push(p[0]*m,p[1],p[2]);col.push(c0[0]*k,c0[1]*k,c0[2]*k);
        const at=o.z?p[2]:p[1];let A=W[0],B=0,w=0;for(let j=1;j<W.length;j+=3){const t=wfigSm(W[j]+W[j+1]-at,0,2*W[j+1]);if(t<=0)break;B=A;A=W[j+2];w=1-t;if(t<1)break}
        if(o.w){const q=o.w(p);if(q){[A,B,w]=q}}
        si.push(A,B,0,0);sw.push(1-w,w,0,0);
        if(r){const j=(i+1)%N,a=b0+(r-1)*N+i,b=b0+(r-1)*N+j,d=b0+r*N+i,g=b0+r*N+j;dn?ix.push(a,d,b,b,d,g):ix.push(a,b,d,b,g,d)}}})};
  const ball=(x,y,z,rx,ry,rz,c,f,N=8)=>loft([-1,-0.8,-0.3,0.3,0.8,1].map(t=>{const k=Math.sqrt(Math.max(0,1-t*t))+0.01;return[y-t*ry,x,z,rx*k,rz*k,rz*k]}),N,1,c,[4],{f,e:1,t:inHead});
  const find=(R,y)=>{for(let i=1;i<R.length;i++){const a=R[i-1],b=R[i];if(y>=a[0]&&y<=b[0]){const t=(y-a[0])/(b[0]-a[0]||1);return a.map((v,j)=>v+(b[j]-v)*t)}}return null},flat=(q,an,s=1)=>{const r=ring(q,an);return[r[0]*s,(r[1]-r[2])*s]};
  const T=[4,J[4][1],14,3,J[3][1]-5,14,2,J[2][1],60,1,J[1][1]-5,45,0],her=!!D.low,lit='#8ba6c2';
  /* her top hangs over the hips: its edge, and the hips under it, go along with a lifted thigh just as the trouser leg does */
  const hem=her?p=>p[1]<J[8][1]+35?[0,p[0]>0?8:16,Math.min(0.6,wfigSm(J[8][1]+35-p[1],0,100))*Math.min(1,Math.abs(p[0])/40)]:null:null;
  /* his shirt is open at the throat */const vee=p=>[p[0],p[1]-(p[2]<0?46*wfigSm(p[1],1425,1486)*(1-wfigSm(Math.abs(p[0]),2,40))+16*wfigSm(p[1],1466,1490):0),p[2]];
  loft(D.shirt,26,2,D.top,T,{soft:1,w:hem,f:her?(p,a)=>{const d=Math.abs(a-Math.PI/2),x=(Math.abs(p[0])-58)/42;return[p[0],p[1]-(p[1]>1340?24*wfigSm(p[1],1340,1384)*(1-wfigSm(d,0.1,1.3)):0),p[2]-(p[2]<0?10*Math.exp(-x*x-(((p[1]-1172)/54)**2)):0)]}:vee});
  loft(D.hips,26,1,D.cloth,[0],{soft:2,w:hem});
  if(!her){loft([[985,0,0,150,92,94],[987,0,0,161,104,105],[1013,0,0,158,102,101],[1015,0,0,148,92,90]],28,1,D.shoe,[0]);
    /* the strip the buttons are on, up to the open collar, and the buttons */const sh=fill(D.shirt,4),front=y=>{const q=find(sh,y);return q[2]-q[4]};
    loft([[1000],...D.shirt.slice(2,15)].map(([y])=>[y,0,front(y)+3,15,7,3]),8,1,lit,T,{f:p=>{const q=vee(p);q[1]+=7*wfigSm(p[1],1435,1462);return q}});
    [1040,1130,1220,1310,1395].forEach(y=>loft([[y-6,0,front(y),1,1,1],[y-4,0,front(y),5,7,1],[y+4,0,front(y),5,7,1],[y+6,0,front(y),1,1,1]],6,1,'#e9edf1',T,{e:1}));
    /* the collar: a leaf on each side, folded over at the neck and lying on the shirt, from behind to a point in front of the open throat. [how far round] */
    for(const m of [1,-1])loft([0,0.15,0.3,0.45,0.6,0.72,0.8,0.87,0.94,1].map(t=>[t,0,0,9,9,9]),8,1,lit,[3,1500,40,2],{side:m,e:1,f:(p,an)=>{const t=p[1],u=0.5-0.5*Math.cos(an),x=Math.max(0,(t-0.72)/0.28),d=Math.PI-(Math.PI-0.24)*t,at=(d,q)=>flat(q,Math.PI/2-d),y0=1512-30*wfigSm(t,0.45,0.95),y1=y0-25-36*x**1.4,
      a=at(d,[0,0,10,61,56,61]),b=at(d+0.06*x,find(sh,y1)),k=(Math.hypot(...b)+5)/Math.hypot(...b),o=3*Math.sin(an);return[(a[0]+(b[0]*k-a[0])*u)*(1+o/70),y0+(y1-y0)*u+4*Math.sin(Math.PI*u),(a[1]+(b[1]*k-a[1])*u)*(1+o/70)]}})}
  loft(D.neck,18,1,D.skin,her?[4,J[4][1],24,3,J[3][1]-14,22,2]:[4,J[4][1],24,3]);
  /* the head: eye sockets, brow, cheekbones, the hollow under the lip, the chin; hers is softer in brow and jaw */
  const g=(p,x,y,a,b)=>Math.exp(-(((Math.abs(p[0])-x)/a)**2)-(((p[1]-y)/b)**2)),so=1-0.45*D.jaw;
  const face=p=>p[2]<-20?[p[0],p[1],p[2]+7*g(p,30,1636,17,11)-3*so*g(p,24,1658,24,8)-5*g(p,40,1603,17,15)-4*g(p,0,1564,25,13)-4*so*g(p,0,1530,18,10)+3*g(p,0,1546,20,5)+1.5*g(p,27,1580,7,14)]:p;
  loft(D.skull,28,3,D.skin,[4],{f:face,fine:1,dense:0.42,t:inHead,soft:3});
  const n=D.nose;loft([[1656,0,-88,6,5,4],[1636,0,-88,7.5,12*n**0.5,4],[1616,0,-88,10.5,21*n**0.6,4],[1604,0,-88,14.5,26.5*n,4],[1595,0,-87,14.5,24.5*n,4],[1589,0,-86,8,12,3],[1588,0,-86,1,1,1]],12,1,D.skin,[4],{e:1,t:inHead,soft:3,f:p=>[p[0]*(0.6+0.4*n),p[1],p[2]]});
  /* hair: its lower edge follows the hairline, so the line is clean; the first ring lies on the skin and closes the edge */
  const sk=fill(D.skull,4),nk=fill(D.neck,4);
  const skin=(y,an)=>{const a=find(sk,y),b=find(nk,(y-1739)*hs+hy),p=a&&flat(a,an),q=b&&flat(b,an,1/hs);return!q||(p&&Math.hypot(...p)>Math.hypot(...q))?p:q};
  const hang=her?fill([...D.low,find(sk,1650),find(sk,1665)],6):0;
  loft([0,0.001,0.03,0.08,0.16,0.26,0.37,0.48,0.58,0.67,0.75,0.82,0.88,0.93,0.97,1].map(t=>[t,0,0,9,9,9]),her?44:38,1,D.hair,[4],{fine:1,dense:her?0.3:0.12,t:inHead,/* locks a little lighter and darker, and the light on the crown */c:p=>{const a=Math.atan2(p[0],-p[2]);return 1+(her?0.17:0.1)*Math.sin(a*9+1)+(her?0.13:0.08)*Math.sin(a*17+p[1]*0.02)+(her?0.32:0.15)*Math.exp(-(((p[1]-1698)/20)**2))-(her?0.22*wfigSm(1560-p[1],0,70)+/* the parting */0.75*Math.exp(-(((a-0.17)/0.06)**2))*wfigSm(p[1],1680,1700):0)},f:(p,an)=>{const t=p[1],d=Math.abs(((an-Math.PI/2+Math.PI*3)%(Math.PI*2))-Math.PI),L=D.line(d),y=L+(1739-L)*Math.sin(t*Math.PI/2);
    let q=skin(Math.min(y,1738.9),an);const k=t?D.thick(y,d)*Math.min(1,her?0.45+t*6:0.2+t*3.4):-3;
    if(her&&t&&y<1650)q=flat(find(hang,y),an);
    const h=Math.hypot(...q)||1,up=wfigSm(y,1690,1739);return t>0.999?[0,y+k*0.85,4]:[q[0]*(1+k/h*(1-up*0.6)),y+(k>0?k*up*0.85:0),q[1]*(1+k/h*(1-up*0.6))]}});
  for(const m of [1,-1]){const L=m>0?0:8,o={side:m},b=n=>n+L,[ey,ew,eh]=D.eye,[by,bw,bh]=D.brow,hand={side:m,t:inHand};/* the right side has joints 5 to 12, the left 13 to 20 */
    ball(m*30,ey,-85,ew,eh,5,'#e6ddd3');ball(m*29.5,ey+0.3,-88.3,5.2,eh+0.3,2.6,'#3a2a20');
    /* the upper lid's line */ball(m*30,ey+eh-0.6,-87,ew+1.5,her?1.9:1.5,4.5,'#3a2a22',p=>[p[0],p[1]-((Math.abs(p[0])-30)/ew)**2*eh*0.75,p[2]]);
    ball(m*31,by,-92,bw,bh,4.5,D.hair,p=>{const x=(Math.abs(p[0])-31)/bw;return[p[0],p[1]-2.6*(x-0.05)**2,p[2]+(x+1)*4.2-3.5]});
    if(!her)ball(m*72,1624,10,7,29,16,'#cc9776',p=>[p[0]+m*(p[2]-10)*0.3,p[1],p[2]+(p[1]-1624)*0.15]);
    loft(D.leg,18,1,D.cloth,[0,J[8][1]-15,50,b(8),J[9][1],48,b(9)],{side:m,soft:2});
    loft(D.ankle,10,1,her?D.skin:'#23262c',[b(9),J[10][1]+6,24,b(10)],o);
    loft(D.arm,16,1,D.top,[2,J[5][1]+4,30,b(5),J[6][1],38,b(6)],{side:m,soft:1});
    loft([[884,197,-1,19,26,26],[858,197,-1,19,27,27],[832,196,0,18,35,33],[802,195,1,17,42,39],[780,194,1,15,42,40],[771,193,1,11,38,36],[767,193,1,2,4,4]],12,1,D.skin,[b(6),J[7][1],10,b(7)],hand);
    /* four fingers side by side, a little curled, and a thumb */
    [[-31,60,9.6],[-11,67,10.2],[9,63,9.8],[27.5,49,8.8]].forEach(([z,l,r])=>loft([[788,194,z,r,r+1,r+1],[770,193,z,r,r+1,r+1],[770-l*0.42,186,z*0.93,r-0.4,r,r],[770-l*0.72,172,z*0.88,r-0.8,r-0.8,r-0.8],[770-l*0.85,160,z*0.85,r-2,r-2,r-2],[770-l*0.88,154,z*0.85,0.5,0.5,0.5]],7,1,D.skin,[b(7),J[12][1],8*D.hand,b(12)],hand));
    loft([[852,195,-18,11,12,12],[832,189,-31,11,13,13],[809,180,-40,10,11,11],[788,172,-43,9,9,9],[776,168,-42,6,6,6],[772,167,-42,0.5,0.5,0.5]],8,1,D.skin,[b(7)],hand);
    if(her)loft(D.foot,12,1,D.skin,[b(10),J[11][2],20,b(11)],{side:m,z:1,lo:10});
    loft(D.shoes,16,1,D.shoe,[b(10),J[11][2],22,b(11)],{side:m,z:1,lo:4});loft(D.sole,16,1,'#1d1a18',[b(10),J[11][2],22,b(11)],{side:m,z:1,e:0.5});
  }
  /* the mouth: closed, its corners a little up */
  const[lw,lh,lc]=D.lip;loft([[6,0,0,3,3,1],[4,0,0,lw*0.68,5,1],[0.8,0,0,lw*0.97,5,1],[0,0,0,lw*1.03,3.4,1],[-0.8,0,0,lw*0.95,5.4,1],[-5,0,0,lw*0.66,5.4,1],[-7.5,0,0,3,3,1]],14,1,lc,[4],{e:1,t:inHead,c:p=>Math.abs(p[1]-1561-3.4*(p[0]/lw)**2)<0.5?0.45:p[1]>1561?0.86:1,
    /* it lies on the face */f:p=>{const y=1561+p[1]*lh+3.4*(p[0]/lw)**2,q=find(sk,y);return[p[0],y,face([p[0],y,q[2]-q[4]*Math.sqrt(1-(p[0]/q[3])**2)])[2]+p[2]*0.8+1]}});
  return{pos,col,si,sw,ix,soft}}
/* where a sleeve meets the shirt, a leg the hips, or the nose the face, the light runs on across the join: each point's normal is shared with its neighbours of the other part */
function wfigSoft(K,n,sh,hi){const P=K.pos,N=P.length/3,g=new Uint8Array(N),out=n.slice();K.soft.forEach(([a,k])=>g.fill(k,a));
  const L=[];for(let i=0;i<N;i++)if(g[i]&&(g[i]===1?P[i*3+1]>sh:g[i]===2?P[i*3+1]>hi:P[i*3+2]<-60))L.push(i);
  for(const i of L){const e=i*3,R=g[i]===3?11:50;let x=0,y=0,z=0;for(const j of L){if(g[i]!==g[j])continue;const q=j*3,d=Math.hypot(P[e]-P[q],P[e+1]-P[q+1],P[e+2]-P[q+2]);if(d>R||n[e]*n[q]+n[e+1]*n[q+1]+n[e+2]*n[q+2]<0)continue;const w=(1-d/R)**2;x+=n[q]*w;y+=n[q+1]*w;z+=n[q+2]*w}
    const l=Math.hypot(x,y,z)||1;out[e]=x/l;out[e+1]=y/l;out[e+2]=z/l}
  n.set(out)}
/* the figure: a group that stands on the floor, its skeleton, and the skin bound to it. Choosing the other person takes the first one's memory back */
function wfigGet(){
  const who=wfigWho();let A=T3.avatar;if(A&&A.userData.who===who)return A;const T=T3.THREE,s=0.001,D=WFIG_F[who],K=wfigSkin(D),G=new T.BufferGeometry(),F=(a,n,U)=>new T.BufferAttribute(new (U||Float32Array)(a),n);
  G.setAttribute('position',F(K.pos.map(v=>v*s),3));G.setAttribute('color',F(K.col,3));G.setAttribute('skinIndex',F(K.si,4,Uint8Array));G.setAttribute('skinWeight',F(K.sw,4));G.setIndex(F(K.ix,1,Uint16Array));G.computeVertexNormals();wfigSoft(K,G.attributes.normal.array,D.J[5][1]-130,D.J[8][1]-215);
  const at=[],B=[],add=(n,p,[x,y,z])=>{const b=new T.Bone(),q=at[p]||[0,0,0];b.name=n;b.position.set((x-q[0])*s,(y-q[1])*s,(z-q[2])*s);at.push([x,y,z]);if(p>=0)B[p].add(b);B.push(b)};
  WFIG_J.forEach(([n,p],i)=>add(n+(i>4?'R':''),p,D.J[i]));WFIG_J.slice(5).forEach(([n,p],i)=>{const[x,y,z]=D.J[i+5];add(n+'L',p>4?p+8:p,[-x,y,z])});
  if(!A){A=T3.avatar=new T.Group();A.visible=false;/* where the view keeps its shadows as they are to save time (T3.slow), a soft spot under the feet stands in for the shadow */
    const spot=new T.Mesh(new T.CircleGeometry(0.36,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}));spot.geometry.setAttribute('color',F([0,0,0,0.4].concat(...Array.from({length:25},()=>[0,0,0,0])),4));spot.visible=false;spot.raycast=()=>{};spot.renderOrder=2;A.add(spot);A.userData={noExport:true,person:true,spot};T3.scene.add(A)}
  const old=A.userData.mesh,m=new T.SkinnedMesh(G,old?old.material:stdMat({vertexColors:true,roughness:0.82})),y0=A.position.clone(),r0=A.rotation.y;
  if(old){A.remove(old);old.geometry.dispose();old.skeleton.dispose()}
  A.position.set(0,0,0);A.rotation.y=0;m.add(B[0]);A.add(m);A.updateMatrixWorld(true);m.bind(new T.Skeleton(B));A.position.copy(y0);A.rotation.y=r0;
  m.castShadow=old?old.castShadow:true;m.receiveShadow=true;m.frustumCulled=false;m.raycast=()=>{};
  Object.assign(A.userData,{B,mesh:m,who});WFIG.anew=true;WFIG.D=D;return A}
/* the floor as it is drawn under a point: the walker's own ground, but on a stair the tread and not the slope through the steps. A foot reaches the stair, or the
   floor at its top, before the walker does: so the flight down to the floor below counts too, and what counts is what lies nearest the walker's own height.
   t: on a flight, how far along it, the tread and the riser, which way is up and how the stair is turned */
function wfigFloor(x,y,F){const p=[x,y],gz=WALK.gz||0;let best={h:walkGround(p),t:null},e=1000;
  if(F)F.stairs.forEach(c=>{const q=stairLocal(c,p);(WALK.roof?[[F.i,F.ftf,-F.ftf]]:[[F.i,F.ftf,0],[F.i-1,F.ftfB,-F.ftfB]]).forEach(([i,ftf,o])=>{if(i<0||!ftf||!coreUp(F.b,c,i))return;const G=stairGeo(c,ftf),top=q[0]>0&&q[0]<G.hw&&q[1]>G.hd&&q[1]<G.hd+1500,v=top?ftf:stairH(c,q,ftf);if(v<=0)return;
    const l=top||q[1]<=G.Ld-G.hd,h=(l?v:Math.ceil(v/G.ri-0.02)*G.ri)+o,d=Math.abs(h-gz);if(d>=e)return;e=d;
    best={h,t:l?null:{q:q[1]-(G.Ld-G.hd),g:q[0]<0?G.R/G.n1:G.R/G.n2,R:G.R,ri:G.ri,up:q[0]<0?-1:1,r:(c.r||0)*Math.PI/180}}})});
  return best}
/* the flight a walker is on, or is about to step onto: half a metre before it the steps shorten and slow down, as anybody's do */
function wfigFlight(x,y,dx,dy,F){let t=wfigFloor(x,y,F).t;if(!t){t=wfigFloor(x+dx*500,y+dy*500,F).t;if(t)t.q-=500*(dy*Math.cos(t.r)-dx*Math.sin(t.r))}return t}
/* walking speed, mm/s, going the way dx, dy. On a stair it is about two treads a second, five when running: at the speed of the flat floor every step would be a leap or a scurry */
function walkPace(run,dx,dy){const t=wfigFlight(WALK.pos[0],WALK.pos[1],dx,dy,walkFloorInfo());return t?Math.min(run?1600:700,(run?5:2.3)*t.g):run?3200:1400}
const WFIG={D:null,anew:false,vx:0,vy:0,idle:1,k:1,ph:0,rel:0,dx:0,dy:-1,run:0,st:0,up:0,air:0,dip:0,off:0,miss:0,py:920,lean:0,arm:0,elb:0.2,pitch:0,go:false,last:null,feet:[1,-1].map(m=>({m,x:0,y:0,h:0,to:[0,0],yaw:0,p:0,on:true,t:0,sl:0,from:null,tuck:0}))};
const wfigTurn=a=>Math.atan2(Math.sin(a),Math.cos(a));
/* poses the figure for this frame; true while it is still moving, so that the view is drawn again */
function wfigStep(dt){
  const A=wfigGet(),B=A.userData.B,W=WFIG,D=W.D,[,H0]=D.J[0],[hx,hipY]=D.J[8],an=D.J[10][1],bl=-D.J[11][2],L1=hipY-D.J[9][1]+2.2,L2=D.J[9][1]-an+0.1,/* leg length against the man's */k=(L1+L2)/844.3,T=T3.THREE,s=0.001,px=WALK.pos[0],py=WALK.pos[1],gz=WALK.gz||0,z=WALK.z||0,yaw=WALK.yaw,F=walkFloorInfo(),ease=q=>1-Math.exp(-q*dt),was=W.last||[px,py,gz];
  const mx=px-was[0],my=py-was[1];let d=Math.hypot(mx,my);const lift=gz-was[2],fresh=!W.last||d>900||!A.visible;A.visible=true;W.last=[px,py,gz];
  const home=(f,a,w)=>[px+f.m*w*Math.cos(a),py-f.m*w*Math.sin(a)];
  if(fresh){d=0;Object.assign(W,{vx:0,vy:0,idle:1,rel:0,run:0,st:0,up:0,air:0,dip:0,off:0,miss:0,k:0.6,py:hipY,lean:0,arm:0,elb:0.2,go:false});W.feet.forEach(f=>{[f.x,f.y]=home(f,yaw,hx);f.h=wfigFloor(f.x,f.y,F).h;f.yaw=yaw;f.p=0;f.on=true;f.tuck=0})}
  else if(Math.abs(lift)>600){/* another floor, the same step */const h=F?lift>0?F.ftf:-W.ftf:lift;W.feet.forEach(f=>{f.h+=h;if(f.from)f.from.h+=h})}
  W.ftf=F?F.ftf:0;
  /* speed and heading from the smoothed movement, not from one frame's: pushed about in a corner between two desks a person stands, and does not run */
  const kv=ease(14);W.vx+=((dt>0?mx/dt:0)-W.vx)*kv;W.vy+=((dt>0?my/dt:0)-W.vy)*kv;const v=Math.min(3300,Math.hypot(W.vx,W.vy)),air=z>0;W.idle=d>0.2&&v>60?0:W.idle+dt;const go=W.idle<0.05&&!fresh;let flip=false;
  if(v>60&&d>0.2){const l=Math.hypot(W.vx,W.vy),x=W.vx/l,y=W.vy/l;flip=x*W.dx+y*W.dy<-0.3;W.dx=x;W.dy=y;d=Math.max(0,mx*x+my*y)}else d=0;
  /* the body turns the way it walks, and backwards it keeps facing the view; the head goes on looking where you look */
  let rel=0,back=1;if(go){rel=wfigTurn(Math.atan2(-W.dx,-W.dy)-yaw);if(Math.abs(rel)>1.75){rel=wfigTurn(rel+Math.PI);back=-1}}
  const r0=W.rel;W.rel+=(rel-W.rel)*ease(9);const by=yaw+W.rel;
  const here=wfigFloor(px,py,F);W.run+=(Math.max(0,Math.min(1,(v-1800)/900))-W.run)*ease(9);W.st+=((here.t?1:0)-W.st)*ease(8);W.up+=((here.t&&lift>0?1:0)-W.up)*ease(8);
  /* one full stride (two steps), millimetres; on a stair whole treads */
  let C=1400*k*Math.max(0.55,Math.min(1.55,Math.sqrt(v/1400)));W.k=go&&W.go?Math.min(1,W.k+dt*1.1):0.6;C*=W.k*(back>0?1:0.78);/* the first step is a short one, and so are steps backwards */
  /* up or down a stair: a tread for each step, two when running. al: how much of the way walked is along the flight, and which way */
  const S1=wfigFlight(px,py,W.dx,W.dy,F),al=S1?W.dy*Math.cos(S1.r)-W.dx*Math.sin(S1.r):0,climb=S1&&Math.abs(al)>0.5,nt=climb&&v>3*S1.g&&(W.st>0.7||W.run>0.5)?2:1,dn=W.st*(1-W.up);if(climb){C=2*S1.g*nt/Math.abs(al);W.k=0.6}
  const st=0.62-0.25*W.run-0.1*W.st*(1-W.run),lead=((back>0?0.42:0.53)+0.15*W.up)*st*C,w=k*(hx-42*Math.min(1,v/1400)-16*W.run);
  if(go&&!W.go){/* the foot that is further back goes first */const q=W.feet.map(f=>(f.x-px)*W.dx+(f.y-py)*W.dy);W.ph=st+(q[0]<=q[1]?0:0.5)}
  /* turned straight back: what was behind is now in front, so the step runs the other way */if(flip&&go&&W.go){W.ph=(st-W.ph+1)%1;W.feet.forEach(f=>{f.go=f.on;f.key=0})}
  /* the shoe reaches from 75 behind the ankle to 215 before it: its middle, along the flight */
  const toe=t=>{const fw=Math.sin(by)*Math.sin(t.r)-Math.cos(by)*Math.cos(t.r);return Math.abs(fw)>0.5?65*Math.sign(fw):0};
  if(go){let a=d/C;/* the stride falls in with the treads, so that every climb looks the same: slower while the feet are ahead of the body, faster while they are behind */if(climb){const c=W.miss/(al*C),b=Math.max(a*0.85,Math.min(a*1.8,a-c*ease(9)));W.miss-=(a-b)*al*C;a=b}else W.miss=0;W.ph=(W.ph+a)%1}
  const lands=(f,x,y)=>{const g=wfigFloor(x,y,F),t=g.t;if(!t)return[x,y,g.h,0];/* the middle of the shoe over the middle of the tread */const n=-Math.sin(t.r),m=Math.cos(t.r),q=t.q+toe(t);let j=Math.floor(q/t.g);
    /* never the tread the other foot is on, nor past the next; chosen once for each step */const a=W.dx*n+W.dy*m;if(go&&Math.abs(a)>0.5){const sa=Math.sign(a),key=t.up*sa+t.ri;
      if(f.key!==key){const o=W.feet[f.m>0?1:0],p=o.on?[o.x,o.y]:o.to,N=Math.round(t.R/t.g),i=Math.floor((q+(p[0]-x)*n+(p[1]-y)*m)/t.g),/* a foot still on the floor before the flight counts as before its first tread (going down, that is the one level with the floor), even with the toes over it */out=!wfigFloor(p[0],p[1],F).t,l=Math.max(-1,Math.min(N,out?sa>0?Math.min(i,t.up>0?-1:0):Math.max(i,t.up>0?N-1:N):i)),e=(j-l)*sa;f.key=key;f.j=j+sa*(Math.max(1,Math.min(nt,e))-e)}j=f.j}
    const c=(j+0.5)*t.g-q;W.miss=c;x+=n*c;y+=m*c;return[x,y,wfigFloor(x,y,F).h,1]};
  let busy=go||air;
  W.feet.forEach((f,i)=>{
    if(air){const[x,y]=home(f,by,hx-8),k=ease(12);f.x+=mx;f.y+=my;f.x+=(x-f.x)*k;f.y+=(y-f.y)*k;f.on=false;f.from=null;f.tuck+=(Math.min(f.m>0?170:120,z*0.45)-f.tuck)*ease(20);f.h=gz+z+f.tuck;f.p+=(-0.45*Math.min(1,z/250)-f.p)*k;f.yaw+=wfigTurn(by-f.yaw)*k;return}
    if(f.tuck){f.tuck=0;f.on=true;f.h=wfigFloor(f.x,f.y,F).h;f.p=0;W.dip=1}
    const u=(W.ph+i*0.5)%1,far=Math.hypot(f.x-px,f.y-py);
    const swing=(t,x,y,h,o)=>{const a=f.from,up=h-a.h,e=wfigSm(t,o.step?0.1:0,1);f.x=a.x+(x-a.x)*e;f.y=a.y+(y-a.y)*e;f.yaw=a.yaw+wfigTurn(by-a.yaw)*e;
      f.h=a.h+up*(up>0?wfigSm(t*2.8):wfigSm(t*2-1))+Math.sin(Math.PI*Math.min(1,t))*o.lift;f.p+=(o.p-f.p)*ease(45)};
    const leave=u=>{f.on=false;f.key=0;f.u=u;f.from={x:f.x,y:f.y,h:f.h,yaw:f.yaw,p:f.p};f.t=0};
    if(go){
      if(u<st&&(f.on?far<640||!W.feet[1-i].on:f.go&&u<f.u)){if(!f.on){f.on=true;f.h=wfigFloor(f.x,f.y,F).h}f.go=true;const q=u/st;/* heel down first, then flat, then up on the ball of the foot; the other way round when walking backwards */
          const up=(0.62+0.3*W.run)*(1-0.4*W.st),hl=(0.3-0.24*W.run)*(1-W.st)-0.3*dn;const pp=(back>0?hl*(1-wfigSm(q,0,0.2))-up*wfigSm(q,0.55,1.05):-0.3*(1-wfigSm(q,0,0.25))+0.2*wfigSm(q,0.7,1))*Math.min(1,v/900);f.p+=(pp-f.p)*ease(45);return}
      if(f.on||!f.go){leave(u);f.go=true}
      const t=Math.max(0,Math.min(1,(u-f.u)/(1-f.u)));f.t=t;const ah=(1-u)*C+lead,L=lands(f,px+W.dx*ah+f.m*w*Math.cos(by),py+W.dy*ah-f.m*w*Math.sin(by));f.to=L;
      const p1=back>0?(0.3-0.24*W.run)*(1-W.st)-0.3*dn:-0.3,mid=back>0?-0.25-1.0*W.run:0.05;swing(t,L[0],L[1],L[2],{step:L[3],lift:(back>0?42:55)+W.run*120*(1-0.4*t)+(L[2]>f.from.h?0:14)*W.st,p:t<0.35?f.from.p+(mid-f.from.p)*wfigSm(t,0,0.35):mid+(p1-mid)*wfigSm(t,0.35,0.95)})}
    else{f.go=false;/* where the foot would be put down: on a stair that is the middle of a tread */const at=f=>lands(f,...home(f,by,hx)),H=at(f),o=W.feet[1-i];let e=Math.hypot(H[0]-f.x,H[1]-f.y);const ty=Math.abs(wfigTurn(by-f.yaw));
      if(f.on){f.p*=1-ease(12);if(Math.abs(f.p)>0.004)busy=true;const O=at(o),eo=Math.hypot(O[0]-o.x,O[1]-o.y);if((e>45||ty>0.35)&&o.on&&(e+ty*150>=eo+Math.abs(wfigTurn(by-o.yaw))*150||eo<=45)){leave(0);busy=true}else if(e>45||ty>0.35)busy=true}
      if(!f.on){busy=true;if(!f.from)leave(0);if(f.u)leave(0);f.t+=dt/0.27;const t=Math.min(1,f.t),L=H;swing(t,L[0],L[1],L[2],{step:0,lift:22+0.05*Math.hypot(H[0]-f.from.x,H[1]-f.from.y),p:f.from.p*(1-wfigSm(t,0,0.7))});if(t>=1){f.on=true;f.h=L[2];f.p=0}}}
  });
  W.go=go;
  /* the body over the feet */
  const base=gz+z,cb=Math.cos(by),sb=Math.sin(by),mv=Math.min(1,v/1200),near=(k,v1,r)=>{const o=W[k];W[k]+=(v1-o)*ease(r);if(Math.abs(W[k]-o)>1e-4*(Math.abs(o)>5?1000:1))busy=true};
  const roll=f=>f.on?1:air?0.4:1-0.6*wfigSm(f.t,0,0.3);/* how far the toes stay flat while the heel is up */
  const loc=W.feet.map(f=>{const x=f.x-px,y=f.y-py;/* the ankle: some 75 over the sole, which rolls on the heel or on the ball of the foot */const pz=f.p>0?D.heel:-bl,c=Math.cos(f.p),n=Math.sin(f.p),a=f.yaw-by,az=pz+an*n-pz*c,ay=an*c+pz*n;
    return{x:x*cb-y*sb+az*Math.sin(a),z:x*sb+y*cb+az*Math.cos(a),y:f.h-base+ay+(1-roll(f))*(D.tip-6)*Math.max(0,-n),yaw:a}});
  const sg=(loc[1].z-loc[0].z)/1400;/* the right foot in front: more than 0 */
  near('arm',Math.max(-0.5,Math.min(0.5,sg)),16);near('air',air?1:0,14);near('dip',0,7);near('lean',(0.03*mv+0.13*W.run+0.1*W.st)*back,8);near('elb',0.2+0.16*mv+1.32*W.run+0.5*W.air,9);near('pitch',Math.max(-0.45,Math.min(0.4,WALK.pitch*0.5)),12);
  const p0=W.py,hp=B[0],tw=0.24*W.arm*back,ph=W.ph-st/2;let y=H0+1-12*mv-26*W.run-55*W.dip*(1-W.air)-30*W.air-mv*W.run*24*Math.cos(4*Math.PI*ph)-(go?mv*(1-W.run)*(1-W.st)*27*(1+Math.cos(4*Math.PI*(W.ph-(st-0.5)/2))):0);
  const hipAt=(f,Y)=>[f.m*hx*Math.cos(tw)+hp.position.x*1000,Y-15,-f.m*hx*Math.sin(tw)+hp.position.z*1000];
  hp.position.x=(go?9*Math.cos(2*Math.PI*ph)*mv*(1-W.run*0.5):0)*s;/* standing on a stair the body is over its feet, not over the slope */near('off',go||air?0:W.st*Math.max(-180,Math.min(180,(loc[0].z+loc[1].z)/2)),7);hp.position.z=W.off*s;
  if(!go&&!air)y+=Math.min(loc[0].y,loc[1].y)-an;
  /* climbing, the hips keep one height over the slope: what the leg behind allows going up, and the leg in front going down */else if(climb){const a=W.up>0.5?st*C-lead:lead,g=S1.ri/S1.g,rise=S1.ri/2+(65-a)*g+(W.up>0.5?60:25-130*g);y+=W.st*(Math.min(H0+55,an+15+rise+Math.sqrt(Math.max(1e5,(L1+L2)**2-a*a)))-H0-14*mv*Math.cos(4*Math.PI*W.ph))}
  let top=1e4;W.feet.forEach((f,i)=>{const h=hipAt(f,0),l=loc[i],r=(L1+L2-1)**2-(l.x-h[0])**2-(l.z-h[2])**2,m=dt*1600,slack=f.sl=f.on?0:air?400:f.sl+Math.max(-m,Math.min(m,Math.min(f.t/0.2,(1-f.t)/0.45,1)*220-f.sl));top=Math.min(top,l.y+15+Math.sqrt(Math.max(300**2,r))+slack)});
  /* never higher than both legs reach; eased towards what they can reach, so that it comes to rest */top=Math.max((790-110*W.st)*k,top);W.py=y=Math.min(top,W.py+(Math.min(top,y)-W.py)*ease(16-8*W.st));if(Math.abs(y-p0)>0.1)busy=true;A.position.set(px*s,base*s,py*s);A.rotation.y=by;hp.position.y=y*s;hp.rotation.set(-W.lean*0.35,tw,0,'YXZ');
  B[1].rotation.set(-W.lean*0.35,-tw*0.6,0);B[2].rotation.set(-W.lean*0.4,-tw*1.1-W.rel*0.18,0);B[3].rotation.set(W.lean*0.4+W.pitch*0.3,-W.rel*0.3+tw*0.3,0);B[4].rotation.set(W.lean*0.5+W.pitch*0.7,-W.rel*0.42+tw*0.4,0);
  const q=new T.Quaternion(),q2=new T.Quaternion(),E=new T.Euler();
  W.feet.forEach((f,i)=>{const o=i?13:5,l=loc[i],h=hipAt(f,y);
    /* hip and knee from where the ankle must be, in the frame of the hips */
    const V=new T.Vector3(l.x-h[0],l.y-h[1],l.z-h[2]).applyQuaternion(q.setFromEuler(hp.rotation).invert()),len=Math.max(260,Math.min(L1+L2-0.6,V.length())),side=Math.atan2(V.x,-V.y),fw=Math.atan2(-V.z,Math.hypot(V.x,V.y));
    const th=Math.acos(Math.max(-1,Math.min(1,(L1*L1+len*len-L2*L2)/(2*L1*len)))),kn=Math.PI-Math.acos(Math.max(-1,Math.min(1,(L1*L1+L2*L2-len*len)/(2*L1*L2))));
    const leg=B[o+3],shin=B[o+4],foot=B[o+5];leg.rotation.set(fw+th,0,side,'ZXY');shin.rotation.set(-kn,0,0);
    q.setFromEuler(hp.rotation).multiply(leg.quaternion).multiply(shin.quaternion).invert();foot.quaternion.copy(q.multiply(q2.setFromEuler(E.set(f.p,l.yaw-f.m*0.09,0,'YXZ'))));
    B[o+6].rotation.x=Math.max(0,-f.p)*roll(f);
    /* the arm swings against the leg of its side */
    const sw=-f.m*W.arm*(0.62+0.4*W.run)*back,am=B[o];am.rotation.set(sw+0.03+W.air*0.25-0.2*W.run,f.m*W.run*(0.1+0.25*sw),f.m*(0.075+(0.1+0.3*Math.max(0,-sw))*W.run+0.3*W.air));B[o+1].rotation.set(W.elb+sw*(sw>0?0.7:0.5*W.run),0,-f.m*0.1*W.run);B[o+2].rotation.set(0.08,0,-f.m*0.05);/* the hand closes loosely when running */B[o+7].rotation.z=-f.m*(0.12+0.95*W.run)});
  const u=A.userData,soft=!!T3.slow;u.spot.visible=soft&&!here.t;u.spot.position.y=(here.h-base)*s+0.008;if(u.mesh.castShadow===soft){u.mesh.castShadow=!soft;T3.shSig='';busy=true}
  if(W.anew){W.anew=false;busy=true}
  return busy||Math.abs(W.rel-r0)>1e-3}
/* ---- which person: two buttons beside "1st person", in third person only. The choice is kept in this browser with the other preferences (P.person), not in the
   plan. They stand in the 3D bar while the whole of the bar still fits with them; when it does not (a phone, an iPad, a narrow window), in a line of their own
   just under it, so Exit walk stays where it is ---- */
function walkWho(){const v=$('#v3'),bar=$('#v3 .v3bar'),pov=$('#v3-pov');let el=$('#walk-who');const want=WALK.on&&WALK.third;$('#main').classList.toggle('walk-third',want);if(!bar||(!el&&!want))return;
  if(!el){el=document.createElement('span');el.id='walk-who';el.hidden=true;el.setAttribute('role','group');el.setAttribute('aria-labelledby','walk-who-t');el.innerHTML='<span id="walk-who-t">Person</span><button class="btn sm" type="button" data-who="man">Man</button><button class="btn sm" type="button" data-who="woman">Woman</button>';pov.after(el);
    el.addEventListener('click',e=>{const b=e.target.closest('[data-who]');if(!b)return;if(b.dataset.who==='woman')P.person='woman';else delete P.person;savePrefs();walkWho();/* after a press with the mouse or a finger, Space is the jump again */if(e.detail)b.blur()});
    el.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')e.stopPropagation()});['pointerdown','wheel'].forEach(t=>el.addEventListener(t,e=>e.stopPropagation(),{passive:true}))}
  const was=el.parentNode,h0=el.hidden;let moved=false;const end=()=>{/* the Show box keeps clear of it */if(moved||el.hidden!==h0||el.parentNode!==was)discPick()};
  if(el.hidden===want)el.hidden=!want;if(!want)return end();
  el.querySelectorAll('[data-who]').forEach(b=>{const on=b.dataset.who===wfigWho();b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});
  const R=e=>e&&!e.hidden&&e.getClientRects().length?e.getBoundingClientRect():null,move=f=>{const a=document.activeElement;f();if(a&&el.contains(a))a.focus()},inBar=()=>el.parentNode===bar,cs=getComputedStyle(bar),room=v.clientWidth-parseFloat(cs.left)-parseFloat(cs.right);
  if(inBar()?bar.scrollWidth>bar.clientWidth+1:!PHONE()&&bar.scrollWidth+el.offsetWidth+16<=room)move(()=>inBar()?v.appendChild(el):pov.after(el));
  if(inBar()){el.style.left=el.style.top='';return end()}
  const m=v.getBoundingClientRect(),b=R(bar),s=R($('#sun-bar')),p=R($('#walk-map')),h=el.offsetHeight,w=el.offsetWidth,top=(s||b).bottom+6;let x=Math.max(b.left,Math.min(pov.getBoundingClientRect().left-6,b.right-w));
  if(p&&p.top<top+h&&p.bottom>top)x=Math.max(b.left,Math.min(x,p.left-8-w));
  const set=(k,n)=>{n=Math.round(n)+'px';if(el.style[k]!==n){el.style[k]=n;moved=true}};set('left',x-m.left);set('top',top-m.top);end()}
{const st=document.createElement('style');st.textContent=`#walk-who{display:inline-flex;align-items:center;gap:4px;flex:none;font-size:12.5px;color:var(--muted);white-space:nowrap}#walk-who[hidden]{display:none}/* the aiming dot would lie on the person's head */#main.walk-third .walk-dot{display:none!important}.v3bar>#walk-who{margin-inline:4px 10px}#walk-who .btn.on{background:var(--accent-soft);color:var(--ink);border-color:var(--accent);font-weight:600}
#v3>#walk-who{position:absolute;z-index:6;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:3px 4px 3px 10px;box-shadow:var(--shadow)}html.touch #walk-who .btn{min-height:40px!important;min-width:44px}/* the smallest phones: the word gives its room to the map; a screen reader still says it */@media (max-width:360px){#walk-who-t{display:none}#v3>#walk-who{padding-left:4px}}`;document.head.appendChild(st)}
setTimeout(()=>{let q=0;const go=()=>{if(!q)q=requestAnimationFrame(()=>{q=0;try{walkWho()}catch(e){console.error(e)}})};const mo=new MutationObserver(go);['#main','#v3','#sun-bar','#walk-map','#d-insp','#d-lib'].forEach(s=>{const e=$(s);if(e)mo.observe(e,{attributes:true,attributeFilter:['class','hidden','style']})});
  if(window.ResizeObserver){const ro=new ResizeObserver(go);ro.observe($('#v3 .v3bar'));ro.observe($('#main'))}addEventListener('resize',go)},0);
