/* ================= sample floor ================= */
/*@dev-only*/function loadSample(){
  const L=c=>LIB.find(l=>l.code===c)||LIB[0];const objs=[];
  const room=(name,x0,y0,x1,y1)=>objs.push({id:uid(),t:'room',name,pts:rectP(x0,y0,x1,y1),gid:null});
  const put=(code,x,y,r,gid)=>{const o=itemFromLib(L(code),x,y,r||0);o.gid=gid||null;objs.push(o);return o};
  room('Open plan office',0,0,19000,12000);room('Meeting room',19000,0,25000,6000);room('Private office 1',25000,0,30000,4500);room('Private office 2',25000,4500,30000,9000);
  room('Server room',19000,6000,25000,9000);room('Print and copy',19000,9000,25000,12000);room('Store',25000,9000,30000,12000);
  room('Pantry',0,12000,8000,18000);room('Huddle room',8000,12000,13000,18000);room('Lounge',13000,12000,30000,18000);
  for(let p=0;p<3;p++){const yTop=1800+p*3800;for(let c=0;c<8;c++){const x=2200+c*1400;let g=uid();put('WS1470',x,yTop+350,180,g);put('CH-TASK',x,yTop-450,0,g);g=uid();put('WS1470',x,yTop+1050,0,g);put('CH-TASK',x,yTop+1850,180,g)}}
  for(let i=0;i<4;i++)put('LK3',14800+i*900,11400,180);put('MFD',13500,11300,180);
  put('MT2412',22000,3000,0);for(let i=0;i<4;i++){put('CH-MTG',20500+i*1000,2050,0);put('CH-MTG',20500+i*1000,3950,180)}put('WB1860',22000,450,0);
  [0,4500].forEach(oy=>{put('EX1890',27500,oy+1700,180);put('CH-EXEC',27500,oy+900,0);put('CH-VIS',27050,oy+2700,180);put('CH-VIS',27950,oy+2700,180);put('TC9045',27500,oy+4200,180)});
  for(let i=0;i<4;i++)put('RK6010',20300+i*600,7800,180);put('UPS6085',22700,7800,180);put('PAC1790',23900,7800,180);
  put('MFD',19700,10500,270);put('LF9045',21500,11775,180);put('LF9045',22400,11775,180);put('TC9045',23400,11775,180);
  put('MS3024',28500,10500,90);
  put('PC2460',1600,12300,0);put('PS9060',3350,12300,0);put('FR7070',4300,12350,0);put('VM9080',7400,12400,0);put('HT1860',4000,14600,0);
  for(let i=0;i<2;i++){put('CH-STL',3400+i*1200,14000,0);put('CH-STL',3400+i*1200,15200,0)}
  [[2000,16600],[5000,16600]].forEach(([x,y])=>{put('CF7070',x,y,0);put('CH-PAN',x-600,y,270);put('CH-PAN',x+600,y,90)});
  put('MT-R1200',10500,15000,0);[[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dy],i)=>put('CH-MTG',10500+dx*850,15000+dy*850,[0,90,180,270][i]));
  put('SF3',17000,16900,180);put('SF3',17000,13600,0);put('CT1050',17000,15250,0);put('ARM',15300,15250,270);put('POD1',27500,15000,0);put('POD4',23500,15000,0);put('PLANT',13500,17500,0);
  put('DR900',19000,4500,270);put('DR900',25000,2250,270);put('DR900',25000,6750,270);put('DR1000',24500,9000,0);put('DR900',25000,10500,270);put('DR1800',10500,12000,0);put('DR900',6000,12000,0);put('DR1800',16500,12000,0);
  S={v:PLAN_V,name:'Sample office floor',objs,underlay:null,locked:false,/* made fresh, so it is a new plan: open ceilings */oc:1,/* its own plan id from the start, as every new or opened plan has (blankPlan, migratePlan); without one the first autosave gave it one, part way through whatever a check was doing */pid:uid()};fileHandle=null;pdfDoc=null;sel.clear();clashDirty=true;$('#pname').value=S.name;syncLock();syncUnder();fit();renderInspector();markDirty();
}/*@end-dev-only*/

