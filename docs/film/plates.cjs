/* node plates.cjs <scene> <wide|tall> [test times,comma]  -> plates/<scene>-<fmt>/f0001.jpg */
const L=require('./lib.cjs'),fs=require('fs');const [,,sc,fmt,test,part]=process.argv;const [W,H]=fmt==='tall'?[1080,1920]:[1920,1080],tall=fmt==='tall';
const demo=()=>fs.readFileSync('/home/user/storeybook/docs/demo/demo-office-services.storeybook','utf8');
const ROOM={id:'r1',t:'room',name:'Office',pts:[[0,0],[12000,0],[12000,9000],[0,9000]],gid:null};
const put=(p,A)=>p.evaluate(([R,A])=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs([R],false);const out=A.map(([id,sys,a,b,x])=>{const r=o.svcNew([a,b],sys);r.id=id;Object.assign(r,x||{});return r});o.addObjs(out,false);o.selectIds([]);o.draw()},[ROOM,A]);
const lay=(p,sup)=>p.evaluate(sup=>{const P=window.__osp.P();P.layers=Object.assign({},P.layers,{sv_sup:sup})},sup);
const clash=[['sa1','sa',[-1500,4300],[13500,4300],{sd:250,w:700,h:400,bend:'90'}],['sp1','spm',[6000,-1500],[6000,10500],{sd:330,bend:'90'}],['ct1','ct',[-1500,6400],[13500,6400],{sd:200,bend:'90'}]];
const S={
cmpb:{sec:17.5,go:async p=>{await L_open(p,fs.readFileSync('ai/plan.json','utf8'));await p.evaluate(()=>window.__osp.setView?window.__osp.setView('bld'):document.querySelector('#vbld').click())},look:'dusk',
 cam:(t,q)=>{const a=(tall?lerp(12,52,ease(t/17.5)):lerp(222,118,ease(t/17.5)))*Math.PI/180,k=ease(Math.max(0,(t-9.5)/8));const d=tall?lerp(255,185,k):lerp(215,138,k),h=lerp(tall?74:58,tall?24:13,k);return[[100+Math.cos(a)*d,h,40+Math.sin(a)*d],[lerp(100,tall?112:112,k),lerp(8,tall?14:12,k),38],tall?50:36]}},
plan:{sec:10,go:async p=>{await p.evaluate(()=>{document.querySelector('#m-sample').click()});await p.waitForTimeout(500);await p.evaluate(()=>{const o=window.__osp;o.selectIds([]);o.set3D(true)})},look:'night',
 cam:(t,q)=>{const c=q.c,k=ease(Math.min(1,t/6)),a=lerp(90,tall?50:38,ease(t/10))*Math.PI/180,R=q.r;const el=lerp(89.5,tall?52:46,k)*Math.PI/180,d=R*(tall?lerp(2.9,2.5,k):lerp(1.5,1.02,ease(t/10)));return[[c[0]+Math.cos(a)*Math.cos(el)*d,Math.sin(el)*d,c[2]+Math.sin(a)*Math.cos(el)*d],[c[0],.4,c[2]],40]}},
svc:{sec:7,go:async p=>{await L_open(p,demo());await lay(p,false);await p.evaluate(()=>window.__osp.set3D(true))},look:'night',
 cam:(t,q)=>{const c=q.c,k=t/7,a=lerp(tall?60:140,tall?25:80,ease(k))*Math.PI/180,R=q.r,el=lerp(56,38,ease(k))*Math.PI/180,d=R*(tall?lerp(2.05,1.6,k):lerp(1.15,.85,k));return[[c[0]+Math.cos(a)*Math.cos(el)*d,1+Math.sin(el)*d,c[2]+Math.sin(a)*Math.cos(el)*d],[c[0],2,c[2]],40]}},
clashA:{sec:8,go:async p=>{await put(p,clash);await lay(p,false);await p.evaluate(()=>window.__osp.set3D(true))},look:'ceiling',cam:t=>ccam(t)},
clashB:{sec:8,go:async p=>{await put(p,clash);await lay(p,false);await p.evaluate(()=>{const r=window.__osp.svcPassDo('sp1','sa1',0,-1);window.__pass=r&&r.ok;window.__left=window.__osp.svcClashActive().map(c=>c.txt)});console.log('pass',await p.evaluate(()=>[window.__pass,window.__left]));await p.evaluate(()=>window.__osp.set3D(true))},look:'ceiling',cam:t=>ccam(t)},
bends:{sec:7,go:async p=>{await put(p,[['ra','ra',[-1500,2600],[13500,2600],{sd:150,w:600,h:350}],['sa1','sa',[4200,-1500],[4200,10500],{sd:120,w:700,h:380,bend:'c'}],['sp0','spm',[-1500,5200],[5600,5200],{sd:180,w:200,h:200,bend:'45'}],['sp1','spm',[5600,5200],[8200,7000],{sd:180,w:200,h:200,bend:'45'}],['sp2','spm',[8200,7000],[13500,7000],{sd:180,w:200,h:200,bend:'45'}],['b1','ra',[1500,2600],[1500,4500],{sd:150,w:350,h:250}],['s1','spb',[2400,5200],[2400,8600],{sd:235,w:80,h:80}],['s2','spb',[9900,7000],[9900,3400],{sd:235,w:80,h:80}],['t1','ct',[6700,-1500],[6700,10500],{sd:640,w:300,h:100}]]);await lay(p,true);
  await p.evaluate(()=>{const o=window.__osp;['ra','sp0'].forEach(h=>{const g=o.S().objs.filter(x=>x.t==='trunk'&&x.sys==='sa').find(x=>{const ys=x.pts.map(q=>q[1]);const y=h==='ra'?2600:5200;return Math.min(...ys)<y&&Math.max(...ys)>y});if(g)window.__r=(window.__r||'')+JSON.stringify(o.svcPassDo(g.id,h,0,-1).ok)});});console.log('bends',await p.evaluate(()=>[window.__r,window.__osp.svcClashActive().map(c=>c.txt)]));await p.evaluate(()=>window.__osp.set3D(true))},look:'ceiling',
 cam:t=>{const k=ease(t/7);return[[lerp(tall?8.4:9.3,tall?7.5:8.2,k),lerp(1.0,1.25,k),lerp(8.6,7.6,k)],[lerp(4.6,4.8,k),3.0,lerp(3.8,4.1,k)],tall?66:52]}}
};
const ccam=t=>{const k=ease(t/8);return[[lerp(tall?8.6:9.6,tall?7.7:8.3,k),lerp(1.2,1.5,k),lerp(8.6,7.3,k)],[5.8,2.95,4.4],tall?62:44]};
const lerp=(a,b,k)=>a+(b-a)*k,ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const L_open=(p,t)=>p.evaluate(t=>{const o=window.__osp;o.openPlanText(t,'film.json');o.selectIds([])},t);
(async()=>{const s=S[sc];const {b,p}=await L.open(null,[1280,720]);await s.go(p);await p.waitForTimeout(2500);await L.rig(p,W,H);
const q=await p.evaluate(([look,sc])=>{const T=window.__osp.T3(),TH=T.THREE,sn=T.scene;
  sn.traverse(m=>{if(m.isLine||m.isLineSegments||m.type==='GridHelper'||m.type==='AxesHelper'||m.isSprite){m.visible=false}});
  // bounds of the real thing
  const B=new TH.Box3();const big=[];T.group.children.forEach(c=>{const b=new TH.Box3().setFromObject(c);if(b.isEmpty())return;const w=b.max.x-b.min.x;if(w>199.9&&look!=='dusk'||c.userData.noExport||(look==='dusk'&&w>300)){big.push(c);return}if(c.visible)B.union(b)});
  // sky dome
  const cv=document.createElement('canvas');cv.width=8;cv.height=512;const g=cv.getContext('2d'),gr=g.createLinearGradient(0,0,0,512);
  const st=look==='dusk'?[[0,'#0a1424'],[.28,'#16283f'],[.40,'#3d4c66'],[.455,'#8f7a78'],[.485,'#d69a68'],[.50,'#e9b57c'],[1,'#e9b57c']]:look==='ceiling'?[[0,'#1a232e'],[.5,'#131b25'],[1,'#0b1017']]:[[0,'#0a1018'],[.45,'#16222f'],[.5,'#1c2a39'],[1,'#0a1018']];
  st.forEach(([o,c])=>gr.addColorStop(o,c));g.fillStyle=gr;g.fillRect(0,0,8,512);const tx=new TH.CanvasTexture(cv);tx.encoding=TH.sRGBEncoding;
  const dome=new TH.Mesh(new TH.SphereGeometry(900,48,32),new TH.MeshBasicMaterial({map:tx,side:TH.BackSide,fog:false,depthWrite:false}));dome.userData.dome=1;sn.add(dome);sn.background=null;T.renderer.setClearColor(0x0a1018,1);
  big.forEach(c=>c.traverse(m=>{if(m.isMesh){if(look==='dusk'||look==='night')m.material=new TH.MeshLambertMaterial({color:look==='dusk'?0x0d120e:0x010204});else m.visible=m.visible}}));
  if(look==='dusk'){sn.fog=new TH.Fog(0xe9b57c,230,820);const gp=new TH.Mesh(new TH.PlaneGeometry(3000,3000),new TH.MeshLambertMaterial({color:0x0d120e}));gp.rotation.x=-Math.PI/2;gp.position.set(100,-.06,40);sn.add(gp);T.dir.color.set(0xffc58e);T.dir.intensity=1.35;T.hemi.color.set(0x9db8e0);T.hemi.groundColor.set(0x3a3430);T.hemi.intensity=.62;const c=B.getCenter(new TH.Vector3());T.dir.position.set(c.x+150,85,c.z+170);T.dir.target.position.copy(c);T.dir.target.updateMatrixWorld();const cm=T.dir.shadow.camera;cm.left=-170;cm.right=170;cm.top=120;cm.bottom=-120;cm.near=1;cm.far=600;cm.updateProjectionMatrix();T.dir.shadow.mapSize.set(4096,4096);if(T.dir.shadow.map){T.dir.shadow.map.dispose();T.dir.shadow.map=null}}
  else{T.dir.intensity=.95;T.hemi.intensity=look==='ceiling'?.95:.7;T.dir.color.set(0xfff0dc)}
  if(look==='ceiling'){const sl=new TH.Mesh(new TH.PlaneGeometry(60,60),new TH.MeshBasicMaterial({color:0x1d2834,side:TH.DoubleSide}));sl.material.color.convertSRGBToLinear();sl.rotation.x=Math.PI/2;sl.position.set(6,3.605,4.5);sn.add(sl)}
  const c=B.getCenter(new TH.Vector3()),z=B.getSize(new TH.Vector3());
  // growth parts
  const lv=[0,4.8,9,13.2,17.4,21.6];const parts=[];
  if(sc==='cmpb')T.group.children.forEach(o=>{if(o.userData.noExport)return;const b=new TH.Box3().setFromObject(o);if(b.isEmpty())return;if(b.max.y<.6&&b.min.y<-1){o.visible=false;return}const thin=b.max.y-b.min.y<.6;let i=0;lv.forEach((y,k)=>{if(b.min.y>=y-.5-(thin?-.0:0))i=k});if(thin&&b.min.y>1)i=lv.reduce((a,y,k)=>b.min.y>=y+1.5?k:a,0);parts.push({o,i,thin:thin&&b.min.y>1,base:lv[i],p:o.position.y,s:o.scale.y,vis:o.visible})});
  if(sc==='plan')T.group.children.forEach(o=>{const b=new TH.Box3().setFromObject(o);if(b.isEmpty()||big.includes(o))return;parts.push({o,p:o.position.y,s:o.scale.y,vis:o.visible})});
  const E=x=>{x=Math.max(0,Math.min(1,x));return 1-Math.pow(1-x,3)};
  window.__grow=(t)=>{let ch=false;parts.forEach(a=>{let s;if(sc==='plan'){s=Math.max(.004,E((t-1.2)/3.2));a.o.scale.y=a.s*s;a.o.position.y=a.p*s;return}
    const st=.7+a.i*1.45;if(a.thin){const e=E((t-st-1.1)/.9);a.o.visible=a.vis&&t>st+1.1;a.o.position.y=a.p+(1-e)*7}else{s=E((t-st)/1.35);a.o.visible=a.vis&&s>0;s=Math.max(s,.001);a.o.scale.y=a.s*s;a.o.position.y=a.base+s*(a.p-a.base)}});return ch};
  return{c:c.toArray(),z:z.toArray(),r:Math.max(z.x,z.z),nb:big.length}},[s.look,sc]);
console.log(sc,fmt,JSON.stringify(q));const dir=test?'t':`plates/${sc}-${fmt}`;fs.mkdirSync(dir,{recursive:true});
const n=Math.round(s.sec*30),[pi,pn]=(part||'0/1').split('/').map(Number);const T=test?test.split(',').map(Number):[...Array(n).keys()].map(i=>i/30).filter((_,i)=>i%pn===pi);
for(const t of T){const grow=sc==='cmpb'?t<11.5:sc==='plan'?t<5:false;const d=await p.evaluate(([a,t,g])=>{window.__grow(t);return window.__shot(...a,g)},[s.cam(t,q),t,grow||t===T[0]]);L.save(d,test?`t/${sc}-${fmt}-${t}.jpg`:`${dir}/f${String(Math.round(t*30)+1).padStart(4,'0')}.jpg`)}
await b.close()})();
