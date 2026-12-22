/* ================= sample floor ================= */
/* One office floor of an invented company, laid out as a real one is (22 Dec 2026, owner: the sample "lacks doors, and has rooms within rooms, quite unlike what an
   office actually looks like"): 48.0 x 31.5 m, a core in the middle (four lifts, two stairs, toilets, risers, electrical, comms and server rooms), a corridor all
   round it, reception at the lift lobby, desks along the windows, glass-fronted meeting rooms and offices, a pantry by the windows. docs/demo/sample-office-2026.cjs
   saves it as docs/demo/sample-office-2026.storeybook. Sizes are drawing choices; where one follows an approved rule in docs/rules/architecture.md it is named.
   Not a real company's plan. "See an example" on the start card opens a building made of it (493-example.js); the menu entry for the one floor is in the dev build only. In millimetres, y down the page. */
function sampleOffice(){
  const objs=[],L=c=>LIB.find(l=>l.code===c)||defLib().find(l=>l.code===c)||LIB[0],add=o=>(objs.push(o),o);
  const C={carpet:'#7c8894',path:'#c3bcb0',wood:'#b58d63',tile:'#d3c9b8',meet:'#55737d',office:'#7a8a80',collab:'#71877b',wet:'#cfd8da',core:'#a4a9ad',top:'#d9c4a1',teal:'#3f7f86',rust:'#b5683f',sand:'#c9b18a',trim:'#a9835b'};
  /* rooms: open ones (o) have no walls of their own */
  const room=(name,x0,y0,x1,y1,col,x)=>add(Object.assign({id:uid(),t:'room',name,pts:rectP(x0,y0,x1,y1),gid:null,floorCol:col},x)),open=(n,x0,y0,x1,y1,col,x)=>room(n,x0,y0,x1,y1,col,Object.assign({nowall:true},x));
  const wall=(pts,col)=>add(Object.assign({id:uid(),t:'wall',pts,th:150,closed:false,gid:null},col?{col}:{}));
  const put=(code,x,y,r,x2)=>add(Object.assign(itemFromLib(L(code),x,y,r||0),x2));
  /* glazing on a wall line, floor to ceiling: one pane, or a run of panes no wider than m with a gap for the frame between them */
  const pane=(x0,y0,x1,y1,name)=>{const v=x0===x1;put('FG3000',(x0+x1)/2,(y0+y1)/2,v?90:0,{w:Math.round(v?y1-y0:x1-x0),name:name||'Glass partition'})};
  const win=(x0,y0,x1,y1)=>{const v=x0===x1,a=v?y0:x0,b=v?y1:x1,n=Math.ceil((b-a)/4000),g=200,w=(b-a-g*(n-1))/n;for(let i=0;i<n;i++){const p=a+i*(w+g);v?pane(x0,p,x0,p+w,'Window, full height'):pane(p,y0,p+w,y0,'Window, full height')}};
  /* a glass front along y (or x) from a to b with a door in it at d */
  const front=(axis,line,a,b,d,code,r,flip)=>{const w=L(code).w/2+50,p=(s,e)=>{if(e-s>=300)axis==='x'?pane(s,line,e,line):pane(line,s,line,e)};p(a+250,d-w);p(d+w,b-250);axis==='x'?put(code,d,line,r,flip?{flip:true}:null):put(code,line,d,r,flip?{flip:true}:null)};
  const carp=(type,w,x,y,r,x2)=>add(Object.assign(carpItem(type,w,x,y,r),x2));
  const sofa=(code,x,y,r,col)=>{const o=put(code,x,y,r),n=Math.max(1,Math.round((o.w-2*Math.min(o.w*0.12,180))/650));o.faces={};for(let i=4;i<8+n;i++)o.faces[i]=col};
  /* things set out round a point: [code, along, out, turn], turned together by r and grouped */
  const set=(x,y,r,list)=>{const g=uid();list.forEach(([c,u,v,t,x2])=>{const p=rotPt(u,v,0,0,r),o=put(c,Math.round(x+p[0]),Math.round(y+p[1]),(t+r+360)%360,x2);o.gid=g})};
  /* a bench for four with a low screen, four chairs and four monitors; r 0 lies along x */
  const bench=(x,y,r)=>set(x,y,r,[['BN2814',0,0,0,{faces:{0:C.top}}]].concat(...[-700,700].map(u=>[['CH-TASK',u,1150,180],['CH-TASK',u,-1150,0],['MN27',u,230,0],['MN27',u,-230,180]])));
  const plant=(x,y)=>put('PLANT',x,y,0);

  /* ---- the building's edge where the rooms beside it are open, and the glass in it ---- */
  wall([[0,23500],[0,0],[48000,0],[48000,11600]]);wall([[18600,31500],[30600,31500]]);
  win(500,0,47500,0);win(0,500,0,23200);win(0,23800,0,31000);win(48000,500,48000,11300);win(500,31500,9900,31500);win(10500,31500,18300,31500);win(18900,31500,30300,31500);win(30900,31500,35100,31500);win(35700,31500,39900,31500);win(40500,31500,47500,31500);win(48000,25800,48000,31000);
  [400,8000,16000,24000,32000,40000,47600].forEach(x=>[400,31100].forEach(y=>put('C400',x,y,0)));[8000,15600,23500].forEach(y=>put('C400',400,y,0));[8000,15075,22025].forEach(y=>put('C400',47600,y,0));
  [[10200,8000],[17000,8000],[30600,8000],[37800,8000],[10200,11600],[37800,11600],[18600,25500],[30600,25500]].forEach(([x,y])=>put('C400',x,y,0));

  /* ---- the way round: a corridor 2,000 wide on all four sides of the core (ARC-13 asks for 1,500 clear, ARC-43 for 1,200) and the lift lobby through it ---- */
  open('Corridor north',10200,11600,37800,13600,C.path);open('Corridor south',10200,23500,37800,25500,C.path);open('Corridor west',10200,13600,12200,23500,C.path);open('Corridor east',35800,13600,37800,23500,C.path);
  open('Lift lobby',22900,13600,26300,23500,C.wood);
  [[23500,180],[13600,0]].forEach(([y,r])=>{wall([[22900,y],[26300,y]]);front('x',y,22900,26300,24600,'DG1800',r)});

  /* ---- the core ---- */
  room('Stair 1',12200,16600,15000,23500,C.core);put('ST2654',13600,19400,0);put('DR1000',12900,23500,180,{exit:true});
  room('Fire services riser',12200,13600,15000,16600,C.core);put('SH0606',14550,16150,0,{label:'Fire services riser'});put('DR900',12900,13600,0);
  room('Female toilet',15000,13600,20300,18550,C.wet);put('DR900',15800,13600,0);[17075,17975,18875,19775].forEach(x=>put('WCC0915',x,17725,180));[17300,18200,19100].forEach(x=>put('WB6045',x,13900,0));/* a screen wall, so nobody looks in from the corridor */wall([[16500,13600],[16500,15200]]);
  room('Male toilet',15000,18550,20300,23500,C.wet);put('DR900',15800,23500,180);[17975,18875,19775].forEach(x=>put('WCC0915',x,19375,0));[19200,20000,20800].forEach(y=>put('UR4035',15250,y,270));[17300,18200,19100].forEach(x=>put('WB6045',x,23200,180));wall([[16500,21900],[16500,23500]]);
  open('Lift shaft 1',20300,18700,22900,23500,C.core);open('Lift shaft 2',26300,18700,28900,23500,C.core);[19900,22300].forEach(y=>{put('LF2425',21650,y,270);put('LF2425',27550,y,90)});
  room('Electrical room',20300,13600,22900,18700,C.core);put('DR1000',22150,13600,0,{flip:true});put('SWB',20775,16600,270);put('DB',22725,17500,90);
  room('Comms room',26300,13600,28900,18700,C.core);put('DR1000',27100,13600,0);[27200,28000].forEach(x=>put('RK8010',x,17000,180));
  room('Server room',28900,13600,33000,18700,C.core);put('DR1000',29700,13600,0);for(let i=0;i<5;i++)put('RK6010',30150+i*600,15900,0);put('PAC1790',31600,18175,180);put('UPS6085',29600,18200,180);
  room('Accessible washroom',28900,20900,31100,23500,C.wet);put('DR1000',30300,23500,180,{flip:true});put('WC4070',29450,21325,0);put('WB6045',30800,21450,90);
  add({id:uid(),t:'room',name:'Cleaner and riser',pts:[[28900,18700],[33000,18700],[33000,23500],[31100,23500],[31100,20900],[28900,20900]],gid:null,floorCol:C.core});put('SH2010',30050,19400,0,{label:'Plumbing and pantry riser'});put('DR900',32050,23500,180);put('TC9045',32700,20800,90);
  room('Stair 2',33000,13600,35800,20500,C.core);put('ST2654',34400,17700,180);put('DR1000',35100,13600,0,{exit:true,flip:true});
  room('Mechanical riser',33000,20500,35800,23500,C.core);put('SH2010',34400,21100,0,{label:'Air and chilled water riser'});put('DR900',33900,23500,180);

  /* ---- desks along the windows on three sides ---- */
  add({id:uid(),t:'room',name:'Open office 1',nowall:true,pts:[[0,0],[20900,0],[20900,8000],[10200,8000],[10200,23500],[0,23500]],gid:null,floorCol:C.carpet});
  add({id:uid(),t:'room',name:'Open office 2',nowall:true,pts:[[27300,0],[48000,0],[48000,11600],[37800,11600],[37800,8000],[27300,8000]],gid:null,floorCol:C.carpet});
  [2200,6300,10400,14500,18600,29500,33600,37700,41800,45900].forEach(x=>{bench(x,2300,90);bench(x,5100,90)});
  [13700,17700,21400].forEach(y=>{bench(2300,y,0);bench(5100,y,0)});
  [[4250,900],[12450,900],[16550,900],[31550,900],[39750,900],[7300,13700],[7300,17700],[7300,21400],[4250,6300],[43850,6300]].forEach(p=>plant(...p));
  [8200,9100].forEach(x=>put('LC9045',x,19550,0));sofa('ARM',8300,15000,270,C.rust);sofa('ARM',8300,16400,270,C.rust);put('CT1050',9500,15700,90,{faces:{0:C.top}});
  open('Phone booths',17000,8000,20900,11600,C.meet);[17750,18950,20150].forEach((x,i)=>put('POD1',x,11050,0,{faces:Object.fromEntries([1,2,3,4].map(k=>[k,[C.teal,C.rust,C.teal][i]]))}));[17750,18650,19550,20450].forEach(x=>put('LK3',x,10200,180));
  /* print point: a timber screen to the corridor, open to the desks */
  open('Print and copy',27300,8000,30600,11600,C.path);wall([[27300,11600],[30450,11600]],C.trim);put('MFD',27850,11150,180);put('MFD',28650,11150,180);put('LC9045',29600,11250,180);put('BIN3',30300,9000,90);

  /* ---- where people meet: collaboration by the lifts, huddle rooms, meeting rooms ---- */
  open('Collaboration area',20900,0,27300,11600,C.collab);
  sofa('SF3',23200,1500,0,C.teal);sofa('SF3',23200,4500,180,C.teal);put('CT1050',23200,3000,0,{faces:{0:C.top}});sofa('ARM',25300,2500,90,C.rust);sofa('ARM',25300,3600,90,C.rust);put('WB1860',26350,6100,90);plant(21500,900);plant(26600,900);plant(21400,8700);plant(26800,8700);
  set(22700,7400,0,[['HT1860',0,0,0,{faces:{0:C.top}}]].concat(...[-500,500].map(u=>[['CH-STL',u,620,0],['CH-STL',u,-620,0]])));
  [['Huddle 1',10200,13600],['Huddle 2',13600,17000]].forEach(([n,a,b])=>{const c=(a+b)/2;room(n,a,8000,b,11600,C.meet);front('x',11600,a,b,a+750,'DG900',180,true);pane(a+300,8000,b-300,8000);
    set(c+150,9400,0,[['MT-R900',0,0,0,{faces:{0:C.top}}]].concat([[0,-1,0],[1,0,90],[0,1,180],[-1,0,270]].map(([u,v,t])=>['CH-MTG',u*800,v*800,t])))});
  room('Store',30600,8000,33400,11600,C.core);put('DR900',31400,11600,180);[31300,32200].forEach(x=>put('TC9045',x,8300,0));put('TC9045',33100,9700,90);
  const table=(code,x,y,r,us,out,end)=>set(x,y,r,[[code,0,0,0,{faces:{0:C.top}}]].concat(...us.map(u=>[['CH-MTG',u,out,180],['CH-MTG',u,-out,0]]),end?[['CH-MTG',end,0,90],['CH-MTG',-end,0,270]]:[]));
  room('Meeting room 3',33400,8000,37800,11600,C.meet);front('x',11600,33400,37800,34150,'DG900',180,true);pane(33700,8000,37500,8000);table('MT1890',35500,9500,0,[-450,450],850,1300);put('DSP55',37695,9500,90);
  room('Boardroom',10200,25500,18600,31500,C.meet);front('x',25500,10200,18600,17300,'DG1800',0);table('MT4815',14400,28700,0,[-1950,-1300,-650,0,650,1300,1950],1150,2850);put('DSP98',10315,28700,270);put('CR1645',12200,25850,0);
  /* reception: the first thing seen from the lifts */
  open('Reception and waiting',18600,25500,30600,31500,C.wood);carp('panel',4800,18700,28700,270,{col:C.trim});carp('low',3600,21500,28700,270,{d:350,h:1100,col:'#e9e4da'});carp('table',3400,20975,28700,270,{h:740,d:700,col:C.trim});
  [27900,29500].forEach(y=>{put('CH-TASK',20250,y,270);put('MN27',21080,y,90,{z:740})});plant(19150,25950);plant(19150,31000);
  sofa('SF3',27200,30500,180,C.teal);sofa('SF3',27200,27200,0,C.teal);put('CT1050',27200,28850,0,{faces:{0:C.top}});sofa('ARM',29500,28200,90,C.rust);sofa('ARM',29500,29500,90,C.rust);sofa('ARM',24900,28850,270,C.sand);plant(30050,30950);plant(25300,30950);plant(30050,26000);
  [['Meeting room 1',30600,35400,34450],['Meeting room 2',35400,40200,36350]].forEach(([n,a,b,d],i)=>{room(n,a,25500,b,31500,C.meet);front('x',25500,a,b,d,'DG900',0,!i);table('MT2412',(a+b)/2,28800,90,[-800,0,800],1000,1650);put('DSP75',b-105,28800,90)});pane(30600,25800,30600,31200);
  room('Training room',40200,25500,48000,31500,C.meet);front('x',25500,40200,48000,41250,'DG900',0);put('DSP98',40315,28700,270);put('LECT',41100,30700,270);
  [43000,44750,46500].forEach(x=>[27500,28700,29900].forEach(y=>set(x,y,270,[['TR1260',0,0,0,{faces:{0:C.top}}],['CH-TRN',-300,620,180],['CH-TRN',300,620,180]])));

  /* ---- offices on the east windows, a project area in front of them ---- */
  for(let i=0;i<4;i++){const y=11600+i*3475,c=y+1900;room('Private office '+(i+1),43500,y,48000,y+3475,C.office);win(48000,y+250,48000,y+3225);front('y',43500,y,y+3475,y+800,'DG900',270);
    set(46000,c,270,[['EX1890',0,0,0,{faces:{0:C.top}}],['CH-EXEC',0,950,180],['CH-VIS',-450,-900,0],['CH-VIS',450,-900,0],['MN27',-450,-150,0]]);put('LC9045',46900,y+3475-300,180)}
  open('Project area',37800,11600,43500,25500,C.carpet);bench(40300,14000,90);bench(40300,16800,90);plant(40300,12100);plant(40300,18700);
  [20300,22900].forEach(y=>set(40300,y,0,[['HT1860',0,0,0,{faces:{0:C.top}}]].concat(...[-500,500].map(u=>[['CH-STL',u,620,0],['CH-STL',u,-620,0]]))));put('WB1860',40300,24900,180);

  /* ---- pantry and breakout in the corner by the windows ---- */
  room('Pantry and breakout',0,23500,10200,31500,C.tile);put('DG1800',10200,24500,90);put('DG900',8700,23500,0);
  put('FR7070',1050,23925,0);put('VM9080',1850,23975,0);put('PC2460',3500,23875,0);put('PS9060',5150,23875,0);put('PC2460',6800,23875,0);
  put('IS1890',3400,26000,0);put('IS1890',5200,26000,0);[2800,3550,4300,5050,5800].forEach(x=>put('CH-STL',x,26750,0));[2900,4300,5700].forEach(x=>put('PD400',x,26000,0));
  [1500,3700,5900,8100].forEach(x=>[28300,29950].forEach(y=>set(x,y,0,[['CF7070',0,0,0,{faces:{0:C.top}}],['CH-PAN',-600,0,270],['CH-PAN',600,0,90]])));[2600,7000].forEach(x=>put('PD400',x,29125,0));plant(500,25700);plant(9700,26000);plant(9700,31000);

  /* ---- way out, as the app's own electrical step sets it: exit signs, two emergency lights to a space (ELE-09, ELE-30), here on the walls, and a contact at each exit (SEC-11) ---- */
  put('EXIT',12900,23380,0);put('EXIT',35100,13720,0);put('DCT',13300,23360,0);put('DCT',34700,13740,0);
  [[17100,13480,0],[30900,13480,0],[17100,23620,0],[30900,23620,0],[12080,16075,90],[12080,21025,90],[35920,16075,90],[35920,21025,90],[23020,15000,90],[26180,17500,90],[12320,22600,90],[14880,22600,90],[33120,14500,90],[35680,14500,90],[18720,26050,90],[18720,31250,90]].forEach(p=>put('EML',...p));
  /* the tray that feeds the distribution board from the switchboard */{const t=svcNew([[20775,17325],[22725,17325]],'ct');t.sd=530;delete t.z;delete t.drop;t.dn=[0,1];add(t)}
  return objs}
/* the checks were written against the sample of 2025; the test helpers hand it over here (test/release/lib.mjs, test/release/fixtures/sample-plan-2025.json) */
/*@dev-only*/function loadSample(){const old=Array.isArray(window.__sbSample)?window.__sbSample:null,ids=new Map(),nid=v=>{if(!v)return v;if(!ids.has(v))ids.set(v,uid());return ids.get(v)};
  const objs=old?old.map(o=>Object.assign(clone(o),{id:nid(o.id),gid:nid(o.gid)})):sampleOffice();
  S=Object.assign({v:PLAN_V,name:'Sample office floor',objs,underlay:null,locked:false,/* its own plan id from the start, as every new or opened plan has (blankPlan, migratePlan); without one the first autosave gave it one, part way through whatever a check was doing */pid:uid()},
    old?{/* made fresh, so it is a new plan: open ceilings */oc:1}:{/* rooms with ceilings, as a fitted-out office has, so no open ceiling mark */style:{wall:'#ece8e0',floor:'#c3bcb0'},notes:'A sample office floor for an invented company. Assumes a sprinklered building. Advisory only: not a compliance check.',
      /* rules ARC-41 and ARC-43, an office with sprinklers: 75 m to an exit with two ways out, 20 m dead end, corridors 1,200 */fire:{travel:75000,deadend:20000,corridor:1200}});
  if(!old){ensureBld(S);S.bld.arch={v:1,opts:{use:'office',sprinklers:true}}}
  fileHandle=null;pdfDoc=null;sel.clear();clashDirty=true;$('#pname').value=S.name;syncLock();syncUnder();fit();renderInspector();markDirty();
}/*@end-dev-only*/

