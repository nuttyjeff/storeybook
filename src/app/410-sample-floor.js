/* ================= sample floor ================= */
/* One office floor of an invented company round a planted courtyard (22 Dec 2026, owner: the last sample was "not realistic"; the arrangement follows a picture the
   owner likes, the plan is our own): 45.0 x 25.2 m, a courtyard open to the sky in the middle, a walkway 2,700 wide all round it, team rooms, offices and a meeting room on the
   outside wall, one open bank of desks beside the courtyard. The lifts and stair 1 open to reception; stair 2 is in the north row, 21 m from it, so neither stands in the walkway.
   docs/demo/sample-office-2026.cjs saves it as docs/demo/sample-office-2026.storeybook. Sizes are drawing choices; where one follows an approved rule in
   docs/rules/architecture.md it is named. Not a real company's plan. "See an example" on the start card opens a building made of it (493-example.js); the menu entry for
   the one floor is in the dev build only. In millimetres, y down the page. */
const SO_ENTRY=[40000,25200];/* where the example's ground floor has its way in from the street */
function sampleOffice(){
  const objs=[],L=c=>LIB.find(l=>l.code===c)||defLib().find(l=>l.code===c)||LIB[0],add=o=>(objs.push(o),o);
  const C={carpet:'#5b6d87',path:'#d8d7d0',wet:'#d3dcc9',core:'#c3c7c9',white:'#f3f3f0',navy:'#2c4568',blue:'#7fa6c4',green:'#86a644',yellow:'#e6c51f',pale:'#e4e5e2',oak:'#d2ab7c'};
  /* rooms: open ones have no walls of their own */
  /* each room's floor finish, chosen for this sample by what the room is */const FIN=[['conc',/stair|riser|shaft|electrical|switch|comms|server(?!y)|plant|\bahu\b|store|cleaner|refuse|car ?park|\bbin\b/i],['tile',/toilet|wash ?room|\bwc\b|rest ?room|bath|shower|pantry|kitchen/i],['grass',/garden|courtyard|lawn/i],['stone',/corridor|lobby|reception|hall|walk|gallery|foyer|passage|atrium|caf[eé]|dining|canteen|terrace|circulation/i],
  ['carpet',/office|meeting|board|conference|team|huddle|focus|training|library|desk|collab|booth|lounge|project|director|manager/i]];
  const finFor=n=>{const k=FIN.find(q=>q[1].test(n));return k?{fin:k[0]}:{}};
  const poly=(name,pts,col,x)=>add(Object.assign({id:uid(),t:'room',name,pts,gid:null,floorCol:col},finFor(name),x)),room=(n,x0,y0,x1,y1,col,x)=>poly(n,rectP(x0,y0,x1,y1),col,x),open=(n,x0,y0,x1,y1,col,x)=>room(n,x0,y0,x1,y1,col,Object.assign({nowall:true},x));
  const wall=(pts,col)=>add(Object.assign({id:uid(),t:'wall',pts,th:150,closed:false,gid:null},col?{col}:{}));
  const put=(code,x,y,r,x2)=>add(Object.assign(itemFromLib(L(code),x,y,r||0),x2));
  /* glazing on a wall line, floor to ceiling: one pane, or a run of panes no wider than 4,000 with a gap for the frame between them */
  const pane=(x0,y0,x1,y1,name)=>{const v=x0===x1;put('FG3000',(x0+x1)/2,(y0+y1)/2,v?90:0,{w:Math.round(v?y1-y0:x1-x0),name:name||'Glass partition'})};
  const win=(x0,y0,x1,y1)=>{const v=x0===x1,a=v?y0:x0,b=v?y1:x1,n=Math.ceil((b-a)/4000),g=200,w=(b-a-g*(n-1))/n;for(let i=0;i<n;i++){const p=a+i*(w+g);v?pane(x0,p,x0,p+w,'Window, full height'):pane(p,y0,p+w,y0,'Window, full height')}};
  /* a glass front along y (or x) from a to b with a door in it at d */
  const front=(axis,line,a,b,d,code,r,flip)=>{const w=L(code).w/2+50,p=(s,e)=>{if(e-s>=300)axis==='x'?pane(s,line,e,line):pane(line,s,line,e)};p(a+250,d-w);p(d+w,b-250);axis==='x'?put(code,d,line,r,flip?{flip:true}:null):put(code,line,d,r,flip?{flip:true}:null)};
  const carp=(type,w,x,y,r,x2)=>add(Object.assign(carpItem(type,w,x,y,r),x2));
  /* things set out round a point: [code, along, out, turn], turned together by r and grouped */
  const set=(x,y,r,list)=>{const g=uid();list.forEach(([c,u,v,t,x2])=>{const p=rotPt(u,v,0,0,r),o=put(c,Math.round(x+p[0]),Math.round(y+p[1]),(t+r+360)%360,x2);o.gid=g})};
  const around=(n,r,f)=>Array.from({length:n},(_,i)=>{const a=i*360/n+(f||0),q=a*Math.PI/180;return[Math.cos(q)*r,Math.sin(q)*r,(a+90)%360]});
  /* a star desk with a chair in each hollow and a monitor in front of it */
  const star=(x,y,r,cs)=>{const o=L('STAR3'),G=starGeo(o);set(x,y,r,[['STAR3',0,0,0,{col:C.white}]].concat(...G.M.map((t,i)=>{const c=G.at(t,1130,0),m=G.at(t,300,0);return[['CH-TASK',c[0],c[1],(t+90)%360,{col:cs[i%cs.length]}],['MN27',m[0],m[1],(t+270)%360]]})))};
  const lounge=(x,y,r,col,n)=>set(x,y,r,[['MT-R900',0,0,0,{w:600,d:600,h:480,cf:0,col:C.white,name:'Side table'}]].concat((n===3?around(3,900,-150):[[-850,0,270],[850,0,90]]).map(q=>['CH-LNG',q[0],q[1],q[2],{col}])));
  const plant=(x,y,h)=>put('PLBOX12',x,y,0,{w:420,d:420,h:h||1250,name:'Planter with a leafy plant'}),box=(x,y,r,w)=>put('PLBOX12',x,y,r,w?{w}:null),table=(code,x,y,r,us,out,end,ch,cc,tc)=>set(x,y,r,[[code,0,0,0,tc?{col:tc}:null]].concat(...us.map(u=>[[ch,u,out,180,{col:cc}],[ch,u,-out,0,{col:cc}]]),end?[[ch,end,0,90,{col:cc}],[ch,-end,0,270,{col:cc}]]:[]));

  /* ---- the building's edge where the rooms beside it are open, and its columns: on the outside wall and on the courtyard's own glass line ---- */
  wall([[0,14100],[0,25200],[7800,25200]]);wall([[33500,25200],[45000,25200],[45000,18900]]);
  const cx=[330,8700,15700,22700,29700,36000,44670];cx.forEach(x=>put('C400',x,330,0));[330,8700,15260,22500,27950,33760,36000,44670].forEach(x=>put('C400',x,24870,0));[9000,16200].forEach(y=>cx.forEach(x=>put('C400',x,y,0)));

  /* ---- the way round: 2,700 on every side of the courtyard, 3,000 on the east (ARC-13 asks for 1,500 clear, ARC-43 for 1,200) ---- */
  open('Corridor north',6000,6300,39000,9000,C.path);open('Corridor south',6000,16200,39000,18900,C.path);open('Corridor west',6000,9000,8700,16200,C.path);open('Corridor east',36000,9000,39000,16200,C.path);
  open('Open desks',29700,9000,36000,16200,C.path,{fin:'stone'});
  [10750,14450].forEach(y=>set(32850,y,0,[['BN4214',0,0,0,{col:C.white}]].concat(...[-1400,0,1400].map(u=>[['CH-TASK',u,1130,180,{col:C.navy}],['CH-TASK',u,-1130,0,{col:C.navy}],['MN27',u,250,0],['MN27',u,-250,180]]))));[10600,12600,14600].forEach(y=>box(35650,y,90,1600));

  /* ---- the courtyard, open to the sky: grass, two patios, a path from each door, stepping stones between, earth and shrubs along the glass ---- */
  room('Courtyard',8700,9000,29700,16200,'#86b651',{court:true});
  front('x',9000,8700,15700,12200,'DG1800',0);pane(15950,9000,22450,9000);pane(22950,9000,29450,9000);pane(8950,16200,15450,16200);pane(15950,16200,22450,16200);front('x',16200,22700,29700,26200,'DG1800',180);[[8700],[29700]].forEach(([x])=>pane(x,9250,x,15950));
  const og=(code,x,y,r,w,d,x2)=>put(code,x,y,r,Object.assign({w,d},x2));
  og('OUTPAVE',12200,10150,0,1900,2100,{h:24,col:'#cfc4ae',op:{joint:450}});og('OUTPAVE',26200,15350,0,1900,1600,{h:24,col:'#cfc4ae',op:{joint:450}});
  og('OUTPATIO',12700,12950,0,5600,3700,{h:28,col:'#858b92'});og('OUTPATIO',25300,12750,0,6100,4000,{h:28,col:'#858b92',op:{form:1}});
  og('OUTSTEP',18900,12700,356,6400,900,{col:'#a3a7aa',op:{n:11}});og('OUTSTEP',20100,14300,344,5200,800,{col:'#a3a7aa',op:{n:9}});
  [[11500,12600,20],[14000,13300,70],[24000,12100,40],[26500,13300,0],[26900,11500,80]].forEach(([x,y,r],i)=>og('OUTCAFE',x,y,r,i===4?1800:2050,i===4?1800:2050,{op:{n:i===4?2:3}}));
  [[9900,9500,1900,800,3],[16900,9550,6800,900,8],[25600,9500,6600,800,7],[13000,15700,8200,800,9],[20600,15700,5200,800,5],[28600,15650,1800,900,2]].forEach(([x,y,w,d,n])=>og('OUTBED',x,y,0,w,d,{h:1000,op:{n:Math.round(n*1.5)}}));og('OUTBED',9250,12500,90,4600,800,{h:1000,op:{n:7}});og('OUTBED',29150,12500,90,4400,800,{h:1000,op:{n:7}});
  [[15900,11100,2100],[17300,14300,2300],[19600,10900,1900],[21600,13500,2100],[15900,14500,1700],[21600,11000,1800],[22900,14800,2000],[10300,14800,1900],[10200,10700,1700],[14600,10500,1900],[18000,11300,1600],[16800,10800,1500],[20500,11700,1400],[18700,14700,1700],[23200,10700,1700],[28500,14400,1700],[28500,10800,1600],[24400,15200,1500]].forEach(([x,y,w],i)=>og('OUTFERN',x,y,i*47%360,w,w,{h:900+(i%3)*250,op:{n:34}}));
  /* armchairs in pairs along the walkway, backs to the glass */
  [[19200,8450,0],[26200,8450,0],[12200,16750,180],[19200,16750,180]].forEach(([x,y,r],i)=>set(x,y,r,[-520,520].map(u=>['CH-LNG',u,0,180,{col:i%3?C.blue:C.green}])));set(8150,12600,270,[-520,520].map(u=>['CH-LNG',u,0,180,{col:C.blue}]));

  /* ---- north row, west to east ---- */
  room('Team room 1',0,0,10800,6300,C.carpet);win(400,0,10500,0);win(0,400,0,6000);front('x',6300,0,10800,9900,'DG900',180);star(4900,3000,0,[C.navy,C.green,C.navy]);star(8700,3000,0,[C.green,C.navy,C.navy]);lounge(1500,1500,45,C.yellow);plant(450,3600);box(1700,5950,180,2400);put('LC9045',5200,5950,180);put('LC9045',6100,5950,180);
  room('Stair 2',10800,0,13600,6300,C.core);put('ST2654',12200,2500,0,{w:2500,d:4700});put('DR1000',12200,6300,180,{exit:true});
  room('Office 1',13600,0,17200,6300,C.path);win(13900,0,16900,0);front('x',6300,13600,17200,14350,'DG900',180);const desk=(x,y,r)=>set(x,y,r,[['EX1890',0,0,0,{col:C.white}],['CH-EXEC',0,900,180,{col:C.navy}],['CH-VIS',-450,-900,0,{col:C.green}],['CH-VIS',450,-900,0,{col:C.green}],['MN27',-400,-80,0]]);
  put('RUGR24',15400,4450,0,{w:2200,d:2200,col:'#9db39a'});desk(15400,2150,180);lounge(15400,4450,0,C.yellow);put('LC9045',16900,3000,90);plant(13950,700);
  room('Meeting room',17200,0,24400,6300,C.path);win(17500,0,24100,0);front('x',6300,17200,24400,23500,'DG900',180,true);put('RUGP3020',20800,3100,0,{w:6000,d:3500,col:'#86a3bb'});table('MT4812',20800,3100,0,[-2000,-1200,-400,400,1200,2000],930,2750,'CH-CAF',C.pale,C.white);[-1400,0,1400].forEach(u=>put('PDG45',20800+u,3100,0,{drop:650}));put('DSP98',17295,3100,270);put('CR1645',20800,5950,180,{col:C.oak});plant(17650,550);plant(23950,550);
  room('Huddle',24400,0,27600,6300,C.path);win(24700,0,27300,0);front('x',6300,24400,27600,25150,'DG900',180);put('RUGR24',26000,2500,0,{col:C.blue});set(26000,2500,0,[['MT-R900',0,0,0,{w:700,d:700,h:480,col:C.oak,cf:0,name:'Side table'}]].concat(around(4,1000,45).map((q,i)=>['CH-LNG',...q,{col:i%2?C.green:C.navy}])));put('DSP55',24495,2500,270);plant(27250,4700);
  room('Team room 2',27600,0,45000,6300,C.carpet);win(27900,0,44700,0);win(45000,400,45000,6000);front('x',6300,27600,36000,28500,'DG900',180);front('x',6300,36000,45000,37200,'DG900',180);star(32100,3000,0,[C.navy,C.green,C.navy]);star(36100,3000,0,[C.green,C.navy,C.navy]);star(40100,3000,0,[C.navy,C.navy,C.green]);lounge(29000,2900,90,C.yellow);lounge(43500,1500,315,C.yellow);
  [30600,31500].forEach(x=>put('BS9035',x,6070,180,{col:C.oak}));plant(44550,3400);plant(28000,500);box(41200,5950,180,2400);
  /* ---- west and east ---- */
  room('Team room 3',0,6300,6000,14100,C.carpet);win(0,6700,0,13700);front('y',6000,6300,14100,13200,'DG900',90,true);star(2700,8300,0,[C.navy,C.green,C.navy]);star(2700,11900,0,[C.green,C.navy,C.navy]);plant(400,13650);lounge(5150,10100,90,C.yellow);
  open('Print and phone corner',0,14100,6000,18900,C.path,{fin:'stone'});win(0,14500,0,18700);[1100,2300].forEach(x=>put('POD1',x,14750,0,{faces:Object.fromEntries([1,2,3,4].map(k=>[k,C.navy]))}));[3500,4300].forEach(x=>put('MFD',x,14600,0));put('BIN3',5300,14450,0);box(3000,18550,0,3600);
  [['Office 2',6300,9600,C.green],['Office 3',9600,12900,C.yellow]].forEach(([n,a,b,c])=>{room(n,39000,a,45000,b,C.path);win(45000,a+300,45000,b-300);front('y',39000,a,b,b-800,'DG900',270,true);const y=(a+b)/2;put('RUGR24',40900,y-250,0,{w:2000,d:2000,col:'#9db39a'});set(40900,y-250,0,[['MT-R900',0,0,0,{w:500,d:500,h:480,col:C.white,cf:0,name:'Side table'}],['CH-LNG',-150,-820,0,{col:c}],['CH-LNG',700,-420,60,{col:c}]]);desk(43350,y-200,270)});
  room('Team room 4',39000,12900,45000,18900,C.carpet);win(45000,13200,45000,18600);front('y',39000,12900,18900,17900,'DG900',270,true);star(42600,14700,0,[C.navy,C.green,C.navy]);table('MT1890',42900,17700,0,[-450,450],700,0,'CH-CAF',C.yellow,C.white);plant(44550,18400);plant(39500,13400);

  /* ---- south row: cafe lounge, dining, kitchen, toilets, services, stair 1, lifts, reception ---- */
  open('Cafe lounge',0,18900,7800,25200,C.path);win(0,19200,0,24800);win(400,25200,7500,25200);
  [[1700,20700,C.blue],[1700,23600,C.green]].forEach(([x,y,c],i)=>{put('RUGR24',x,y,0,{col:i?'#9db39a':'#8fa9b5'});set(x,y,0,[['MT-R900',0,0,0,{w:700,d:700,h:480,col:C.oak,cf:0,name:'Side table'}]].concat(around(4,1000,45).map((q,k)=>['CH-LNG',...q,{col:k%2?c:C.navy}])))});
  [4600,6500].forEach(x=>set(x,22300,90,[['HT1860',0,0,0,{w:2600,d:700,col:C.oak}]].concat(...[-850,0,850].map(u=>[['CH-STW',u,620,180,{col:C.yellow}],['CH-STW',u,-620,0,{col:C.yellow}]]))));[4600,6500].forEach(x=>[-700,700].forEach(u=>put('PDG45',x,22300+u,0,{drop:600,col:'#d9b23a'})));plant(400,22150);plant(7350,24750);plant(7350,19350);
  room('Pantry and dining',7800,18900,13200,25200,C.path);win(8100,25200,12900,25200);front('x',18900,7800,13200,10500,'DG1800',0);[9250,11750].forEach(x=>[21400,23700].forEach(y=>table('MT1890',x,y,90,[-450,450],700,0,'CH-CAF',C.green,C.oak)));[21400,23700].forEach(y=>[9250,11750].forEach(x=>put('PDG45',x,y,0,{drop:650,col:C.white})));plant(12800,19400);
  room('Kitchen',13200,18900,15600,25200,C.wet);win(13500,25200,15100,25200);put('DR900',14000,18900,0);put('DR900',13200,20600,270);put('FR7070',13600,21600,270);put('PS9060',13550,22400,270);put('PC2460',13550,23900,270,{w:2100});put('PC1260',15250,22300,90);
  room('Female toilet',15600,18900,18900,25200,C.wet);put('DR900',16300,18900,0);[21000,21900,22800,23700,24600].forEach(y=>put('WCC0915',18090,y,90));[20900,21800,22700].forEach(y=>put('WB6045',15880,y,270));
  poly('Male toilet',[[18900,18900],[22200,18900],[22200,21500],[24300,21500],[24300,25200],[18900,25200]],C.wet);put('DR900',21500,18900,0,{flip:true});[22800,23700,24600].forEach(y=>put('WCC0915',19710,y,270));[23700,24600].forEach(y=>put('WCC0915',23490,y,90));[22750,23450].forEach(x=>put('UR4035',x,21730,0));[20000,20900,21800].forEach(y=>put('WB6045',19180,y,270));
  [[17200,1500],[21300,1500]].forEach(([x,w])=>put('FG3000',x,25200,0,{w,h:600,sill:1900,name:'Window, high level'}));
  room('Accessible washroom',22200,18900,24300,21500,C.wet);put('DR1000',22900,18900,180);put('WC4070',22650,21100,180);put('WB6045',24010,20300,90);
  room('Electrical room',24300,18900,26100,25200,C.core);put('DR1000',25100,18900,0);put('SWB',25640,23900,90);put('DB',24460,20900,270);
  room('Comms room',26100,18900,28200,25200,C.core);put('DR1000',27000,18900,0);[26650,27450].forEach(x=>put('RK8010',x,21800,0));
  room('Stair 1',28200,18900,31000,25200,C.core);put('ST2654',29550,22700,180,{w:2500,d:4700});put('DR1000',29600,18900,0,{exit:true});
  open('Lift shaft',31000,18900,33500,23700,C.core);[20100,22500].forEach(y=>put('LF2425',32250,y,270));wall([[31000,18900],[33500,18900]]);
  room('Services riser',31000,23700,33500,25200,C.core);put('DR900',33500,24350,90);put('SH2010',31750,24600,90,{w:900,d:1200,label:'Air, water and pantry riser'});
  /* reception: the first thing seen from the lifts and from the street door */
  open('Reception and lift lobby',33500,18900,45000,25200,C.path);win(34100,25200,38700,25200);pane(SO_ENTRY[0]-1100,25200,SO_ENTRY[0]+1100,25200,'Window, full height');win(41300,25200,44600,25200);win(45000,19300,45000,24700);
  carp('panel',4200,42300,19030,0,{col:C.oak});carp('low',3400,42300,21750,0,{d:350,h:1100,col:'#f1f1ee'});carp('table',3200,42300,21230,0,{h:740,d:700,col:C.oak});[41600,43000].forEach(x=>{put('CH-TASK',x,20500,0,{col:C.navy});put('MN27',x,21330,180,{z:740})});
  [41500,42300,43100].forEach(x=>put('CH-STW',x,22250,180,{h:650,col:C.yellow}));box(44550,22000,90,2400);plant(39650,19500);
  put('RUGR24',36600,22900,0,{w:2800,d:2800,col:'#9aa7ad'});set(36600,22900,0,[['MT-R900',0,0,0,{h:450,col:C.oak,cf:0,name:'Side table'}]].concat(around(4,1150,45).map((q,i)=>['CH-LNG',...q,{col:i%2?C.blue:C.green}])));plant(34300,24800);plant(38500,24750);

  /* ---- way out, as the app's own electrical step sets it: exit signs, two emergency lights to a space (ELE-09, ELE-30), here on the walls, and a contact at each exit (SEC-11) ---- */
  put('EXIT',29600,18780,0);put('EXIT',12200,6420,0);put('DCT',30250,18840,0);put('DCT',11550,6360,0);
  [[14000,6420,0],[31500,6420,0],[14000,18780,0],[30900,18780,0],[6120,10800,90],[6120,13800,90],[38880,10800,90],[38880,13800,90],[10920,5400,90],[13480,5400,90],[28320,19700,90],[30880,19700,90],[41000,19020,0],[41000,25080,0],[31400,8880,0],[34600,8880,0],[120,20200,90],[7680,20200,90]].forEach(p=>put('EML',...p));
  /* the tray that feeds the distribution board from the switchboard */{const t=svcNew([[25640,23100],[25640,20900],[24560,20900]],'ct');t.sd=530;delete t.z;delete t.drop;t.dn=[0,1];add(t)}
  /* hose reels by the two stairs, every part of the floor within 36 m of one (rule MEC-43) */put('HREEL',10595,5845,90);put('HREEL',27995,19345,90);
  /* fire extinguishers: beside the hose reels and along the corridors, nobody more than 15 m from one (rules MEC-51 to MEC-53), where the app's own fire step puts them */[[10660,5385,90],[28060,19785,90],[36000,9295,0],[8700,16495,0],[22700,8705,180],[36000,15905,180],[15405,16200,90]].forEach(q=>put('FEXT',...q));
  return objs}
/* the checks were written against the sample of 2025; the test helpers hand it over here (test/release/lib.mjs, test/release/fixtures/sample-plan-2025.json) */
/*@dev-only*/function loadSample(){const old=Array.isArray(window.__sbSample)?window.__sbSample:null,ids=new Map(),nid=v=>{if(!v)return v;if(!ids.has(v))ids.set(v,uid());return ids.get(v)};
  const objs=old?old.map(o=>Object.assign(clone(o),{id:nid(o.id),gid:nid(o.gid)})):sampleOffice();
  S=Object.assign({v:PLAN_V,name:'Sample office floor',objs,underlay:null,locked:false,/* its own plan id from the start, as every new or opened plan has (blankPlan, migratePlan); without one the first autosave gave it one, part way through whatever a check was doing */pid:uid()},
    old?{/* made fresh, so it is a new plan: open ceilings */oc:1}:{/* rooms with ceilings, as a fitted-out office has, so no open ceiling mark */style:{wall:'#e9ebec',floor:'#dddbd4'},notes:'A sample office floor for an invented company. Assumes a sprinklered building. Advisory only: not a compliance check.',
      /* rules ARC-41 and ARC-43, an office with sprinklers: 75 m to an exit with two ways out, 20 m dead end, corridors 1,200 */fire:{travel:75000,deadend:20000,corridor:1200}});
  if(!old){ensureBld(S);S.bld.arch={v:1,opts:{use:'office',sprinklers:true}}}
  fileHandle=null;pdfDoc=null;sel.clear();clashDirty=true;$('#pname').value=S.name;syncLock();syncUnder();fit();renderInspector();markDirty();
}/*@end-dev-only*/

