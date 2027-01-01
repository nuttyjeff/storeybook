/* smoke checks: mounting (floor, wall, ceiling) and the conference room kit in the library (stage 1 of the conference room work, 16 Dec 2026).
   Each check gets its own fresh page (see the folder runner in ../smoke.mjs). Every check fails on the code before this work:
   the library rows they click, the Mount box in Details and the mount fields did not exist. */
import {ev,to3D} from './_lib.mjs';
const AV=['DSP55','DSP65','DSP75','DSP86','DSP98','PRJ-C','PRJ-W','SCRW24','SCRW30','SCRW36','SCRC24','SCRC30','SCRC36','SPK-W','SBAR','SUB','CAM-C','MIC-C','MIC-T','TCB','TCP','RBP','AVR6060','AWP0606','AWP1206','AWP1224','RAFT2412','WBW1812','WBW2412','LECT'];
const w=(pg,ms)=>pg.waitForTimeout(ms);
/* a blank plan with one 9 x 6 m room, its top-left corner at 0,0 */
const room=async pg=>{await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs([{id:'cr1',t:'room',name:'Conference',pts:[[0,0],[9000,0],[9000,6000],[0,6000]]}],false);o.fit()});await w(pg,350)};
const scr=(pg,x,y)=>ev(pg,([x,y])=>{const v=window.__osp.view(),r=document.querySelector('#plan').getBoundingClientRect();return [r.left+(x-v.x)*v.k,r.top+(y-v.y)*v.k]},[x,y]);
const clickAt=async(pg,x,y)=>{const p=await scr(pg,x,y);await pg.mouse.move(p[0],p[1]);await pg.mouse.click(p[0],p[1]);await w(pg,220)};
const dragTo=async(pg,a,b)=>{const p=await scr(pg,a[0],a[1]),q=await scr(pg,b[0],b[1]);await pg.mouse.move(p[0],p[1]);await pg.mouse.down();for(let i=1;i<=10;i++){await pg.mouse.move(p[0]+(q[0]-p[0])*i/10,p[1]+(q[1]-p[1])*i/10);await w(pg,16)}await pg.mouse.up();await w(pg,250)};
const libPick=async(pg,re)=>{await ev(pg,re=>{const o=window.__osp;if(!o.P().lib)document.querySelector('#t-lib').click();const q=document.querySelector('#lib-q');q.value='';q.dispatchEvent(new Event('input',{bubbles:true}));o.libOpenAll();
  const r=[...document.querySelectorAll('#lib-list .lib-row[data-li]')].find(x=>new RegExp(re,'i').test(x.textContent));if(!r)throw new Error('no library row '+re);r.click()},re);await w(pg,200)};
const place=async(pg,re,x,y)=>{await libPick(pg,re);await clickAt(pg,x,y);await pg.keyboard.press('Escape');await w(pg,120)};
const item=(pg,code)=>ev(pg,code=>{const o=window.__osp.S().objs.find(x=>x.t==='item'&&x.code===code);return o?JSON.parse(JSON.stringify(o)):null},code);
/* how far the item's front points into the room: 1 when it faces straight at the room's middle side */
const facing=(o,nx,ny)=>{const t=(o.r||0)*Math.PI/180;return -Math.sin(t)*nx+Math.cos(t)*ny};
/* the lowest and highest point of an item's 3D model, in mm */
const span3=(pg,id)=>ev(pg,id=>{const T=window.__osp.T3();let g=null;T.scene.traverse(x=>{if(!g&&x.userData&&x.userData.id===id&&x.children&&x.children.length)g=x});if(!g)return null;g.updateWorldMatrix(true,true);const b=new T.THREE.Box3().setFromObject(g);let n=0;g.traverse(x=>{if(x.isMesh)n++});return{lo:Math.round(b.min.y*1000),hi:Math.round(b.max.y*1000),meshes:n}},id);
const near=(a,b,t=3)=>Math.abs(a-b)<=t;
export const checks=[
{id:'s-mount-wall',name:'Wall mount: a wall display from the library lands on the nearest wall face, facing the room, at its mounting height; dragging it slides it along the wall and onto another wall; windows and wall FCUs still seat as before; in 3D it hangs at its height',
 open:{sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);const t=await ev(pg,()=>+window.__osp.P().wall||150);
   await place(pg,'Wall display 65',3000,450);const a=await item(pg,'DSP65');d.a=a&&[a.mount,a.z,a.x,a.y,a.r];
   const off=t/2+a.d/2+5,ok1=a.mount==='wall'&&a.z===1000&&near(a.x,3000,60)&&near(a.y,off)&&facing(a,0,1)>0.99;
   await dragTo(pg,[a.x,a.y],[5200,500]);const b=await item(pg,'DSP65');d.b=[b.x,b.y,b.r];const ok2=near(b.y,off)&&near(b.x,5200,120)&&facing(b,0,1)>0.99&&b.z===1000;
   /* it is selected now, with a stretch handle at the middle of each edge: press off the middle to move it */await w(pg,500);await dragTo(pg,[b.x-400,b.y],[20,3000]);const c=await item(pg,'DSP65');d.c=[c.x,c.y,c.r];const ok3=near(c.x,off)&&c.y>2000&&c.y<4000&&facing(c,1,0)>0.99&&c.mount==='wall';
   /* the two shapes that were wall items before: a window sits in the wall, a wall FCU on its face */
   await place(pg,'Window 1200',6000,120);const win=await item(pg,'WN1200');d.win=win&&[win.x,win.y,win.d,win.mount];const ok4=!!win&&near(win.y,0)&&near(win.d,t)&&win.mount===undefined;
   await place(pg,'Wall-mounted FCU 9000',7000,5600);const fc=await item(pg,'FCUW09');d.fc=fc&&[fc.x,fc.y,fc.r];const ok5=!!fc&&near(fc.y,6000-t/2-fc.d/2-5)&&facing(fc,0,-1)>0.99;
   await ev(pg,()=>{if(window.__osp.P().rcp)document.querySelector('#t-rcp').click()});
   /* the plan draws it as a thin box against the wall, on the furniture side of the ceiling plan */
   d.dom=await ev(pg,id=>{const g=document.querySelector(`#plan g[data-id="${id}"]`);return g?{cls:g.getAttribute('class'),tr:g.getAttribute('transform')}:null},c.id);const ok6=!!d.dom&&!/\bceil\b/.test(d.dom.cls);
   await to3D(pg);d.s3=await span3(pg,c.id);const ok7=!!d.s3&&near(d.s3.lo,1000,8)&&near(d.s3.hi,1000+c.h,12)&&d.s3.meshes>=2;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4,ok5,ok6,ok7];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-mount-ceiling',name:'Ceiling mount: a ceiling projector from the library goes on the ceiling plan, hangs below the ceiling in 3D and cannot be picked on the floor plan; Details sets any custom item to Wall or Ceiling and back, with undo',
 open:{sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);
   await libPick(pg,'Projector \\(ceiling\\)');const rcp1=await ev(pg,()=>!!window.__osp.P().rcp);await clickAt(pg,4500,3000);await pg.keyboard.press('Escape');
   const p=await item(pg,'PRJ-C');d.p=p&&[p.mount,p.drop,p.z,p.cat];const ok1=rcp1&&!!p&&p.mount==='ceiling'&&p.drop===300&&p.z===undefined&&await ev(pg,id=>window.__osp.isCeil(window.__osp.byId(id)),p.id);
   const cls=await ev(pg,id=>document.querySelector(`#plan g[data-id="${id}"]`).getAttribute('class'),p.id);const ok2=/\bceil\b/.test(cls);
   /* on the ceiling plan a click picks it; on the floor plan it does not */
   await clickAt(pg,p.x,p.y);const selC=await ev(pg,id=>window.__osp.sel().includes(id),p.id);await ev(pg,()=>{window.__osp.setSel([]);document.querySelector('#t-rcp').click()});await w(pg,200);
   await clickAt(pg,p.x,p.y);const selF=await ev(pg,id=>window.__osp.sel().includes(id),p.id);d.sel=[selC,selF];const ok3=selC&&!selF;
   /* a custom item: Mount in Details */
   await ev(pg,()=>{const o=window.__osp;o.addObjs([{id:'cu1',t:'item',code:'CUSTOM',name:'Custom rectangle',cat:'Custom',shape:'rect',w:800,d:100,h:500,a:0,seats:0,cf:0,cb:0,nests:false,rate:null,pts:null,x:2000,y:700,r:0,gid:null,label:''}],false);o.selectIds(['cu1']);if(!o.P().insp)document.querySelector('#t-insp').click()});await w(pg,250);
   const setF=async(f,v)=>{await ev(pg,([f,v])=>{const e=document.querySelector(`#p-sel [data-f="${f}"]`);if(!e)throw new Error('no Details field '+f);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},[f,v]);await w(pg,200)};
   const cu=()=>ev(pg,()=>JSON.parse(JSON.stringify(window.__osp.byId('cu1'))));
   const opts=await ev(pg,()=>{const s=document.querySelector('#p-sel select[data-f="mount"]');return s?[...s.options].map(o=>o.textContent+(o.selected?'*':'')):null});d.opts=opts;const ok4=!!opts&&opts.join()==='Floor*,Wall,Ceiling';
   const past0=await ev(pg,()=>window.__osp.past());await setF('mount','wall');const c1=await cu();d.c1=[c1.mount,c1.z,c1.x,c1.y];const t=await ev(pg,()=>+window.__osp.P().wall||150);const ok5=c1.mount==='wall'&&c1.z===1000&&near(c1.y,t/2+50+5)&&near(c1.x,2000,60);
   await setF('z','1500');const c2=await cu();const ok6=c2.z===1500;
   await setF('mount','ceiling');const c3=await cu();d.c3=[c3.mount,c3.z,c3.drop];const rcp2=await ev(pg,()=>!!window.__osp.P().rcp);const ok7=c3.mount==='ceiling'&&c3.z===undefined&&c3.drop===0&&rcp2&&!!(await ev(pg,()=>document.querySelector('#p-sel [data-f="drop"]')));
   await setF('mount','floor');const c4=await cu();d.c4=[c4.mount,c4.z,c4.drop];const ok8=c4.mount===undefined&&c4.z===undefined&&c4.drop===undefined&&!(await ev(pg,()=>!!window.__osp.P().rcp));
   await ev(pg,()=>window.__osp.undo());await w(pg,150);const c5=await cu();const ok9=c5.mount==='ceiling'&&(await ev(pg,()=>window.__osp.past()))>past0;
   await ev(pg,()=>{if(window.__osp.P().rcp)document.querySelector('#t-rcp').click()});
   await to3D(pg);d.s3=await span3(pg,p.id);const ceil=await ev(pg,()=>{const T=window.__osp.T3();return T.ceilH||null});
   /* the body is 164 high (install-class size, owner 21 Dec 2026), 300 below the ceiling, with a pole up to the ceiling */const ok10=!!d.s3&&d.s3.lo>2000&&near(d.s3.hi-d.s3.lo,464,12);
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4,ok5,ok6,ok7,ok8,ok9,ok10];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-av-lib',name:'Library: the 30 conference room items are there once each with their mounting, under Electrical › Audio visual and Architecture (a stored library and items already placed move there from IT, keeping what the user changed on them); the CSV carries mount, height and group and an old CSV without them still loads as floor items; each one draws on the plan and in 3D; the schedule shows the mount',
 open:{sample:false},timeout:150000,
 run:async(pg)=>{const d={};try{await room(pg);
   const r=await ev(pg,AV=>{const o=window.__osp,L=o.LIB(),by=c=>L.find(l=>l.code===c),out={};
     out.n=L.length;out.missing=AV.filter(c=>!by(c));out.dup=L.map(l=>l.code).filter((c,i,a)=>a.indexOf(c)!==i);
     out.mount=AV.map(c=>by(c)?o.mountOf(by(c)):'?').join(',');
     out.at=['DSP65','AWP0606','RAFT2412','SPK','RK6008','WBW1812'].map(c=>by(c)?o.libAt(by(c)).join('>'):'?');
     const csv=o.libToCSV(),head=csv.split(/\r?\n/)[0];out.head=head;const back=o.libFromCSV(csv);out.round=back.length===L.length&&back.every((b,i)=>b.code===L[i].code&&b.mount===L[i].mount&&b.mh===L[i].mh&&b.grp===L[i].grp&&b.w===L[i].w);
     const old=o.libFromCSV('code,name,category,shape,width_mm,depth_mm,height_mm\nX1,Old desk,Workstation,rect,1200,600,730\nW1,Old window,Window,window,1200,100,1200\nC1,Old light,Ceiling,panel,600,600,30');
     out.old=old.map(l=>[l.mount===undefined,o.mountOf(l)].join(':')).join(',');
     const it=o.itemFromLib(old[0],0,0);out.oldItem=[it.mount,it.z,it.drop].map(String).join(',');
     const noAV=L.filter(l=>!AV.includes(l.code)).map(l=>Object.assign({},l)),notes=o.libStep(11,noAV);out.step=[noAV.length,notes.length,o.libStep(11,noAV).length];
     {/* a library stored before the move: the row goes to Electrical with the user's own width kept, a row the user refiled stays, and a placed item follows */const old=[Object.assign({},by('DSP65'),{cat:'IT',w:1500}),Object.assign({},by('SBAR'),{cat:'Custom'}),Object.assign({},by('RK6008'))],nt=o.libStep(12,old),m=o.migratePlan({app:'layout-planner',v:8,name:'p',objs:[Object.assign(o.itemFromLib(by('DSP65'),0,0),{cat:'IT'}),Object.assign(o.itemFromLib(by('RK6008'),0,0),{})]});out.move=[old[0].cat,old[0].w,old[1].cat,old[2].cat,nt.length,o.libStep(12,old).length,m.plan.objs.map(x=>x.cat).join(),by('DSP65').cat,by('MIC-C').cat,by('AWP0606').cat,o.LIB_V].join()}
     out.svg=AV.filter(c=>{const l=by(c);return l&&!['rack','acp'].includes(l.shape)&&!o.avSVG(Object.assign({},l,{x:0,y:0,r:0}))});
     /* one of each in the room, in a grid */
     const its=AV.map((c,i)=>by(c)&&o.itemFromLib(by(c),700+(i%8)*1050,900+Math.floor(i/8)*1300)).filter(Boolean);o.addObjs(its,false);out.ids=its.map(x=>x.id);
     o.libOpenAll();out.rows=document.querySelectorAll('#lib-list .lib-row[data-li]').length;
     const S=o.schedData(),ln=c=>S.lines.find(l=>l.code===c);out.sch=[ln('DSP65')&&ln('DSP65').mount,ln('PRJ-C')&&ln('PRJ-C').mount,ln('SUB')&&ln('SUB').mount,S.ceil];
     const rows=o.schedRows(),hi=rows.findIndex(x=>x[0]==='Group'&&x[1]==='Code');out.csvHead=rows[hi].join('|');out.csvRow=(rows.find(x=>x[1]==='DSP65')||[]).join('|');
     o.showTab('sch');out.schTxt=/DSP65 · [\d,]+×[\d,]+ · wall/.test(document.querySelector('#p-sch').textContent);o.showTab('sel');return out},AV);
   Object.assign(d,r);
   /* 179 before the service devices and plant joined the library (12 more, with the floor trap), and 3 sanitary fittings on 20 Dec 2026, and the exhaust fan and roof exhaust outlet (G3), and the six electrical points (outlets, card reader, door contact) and five office fit-out items (glass doors, desk monitor, toilet cubicle), then the outside parts, and the thirteen of the courtyard sample (star desk, shell chairs, stool, rugs, planter box, pendant, shrub, bed, patio, stepping stones, garden table) on 22 Dec 2026, and four of the site (car park, car park building, parade square, kept-clear ground) on 23 Dec 2026, and five of the shop (shelving, checkout and the like) and ten for places where people sleep (beds, lockers, showers, laundry, benches) on 25 Dec 2026, and eight of fire protection (hose reel, call point, landing valve, extinguisher and the like) on 27 Dec 2026, and nine more for a home and its shared rooms on 28 Dec 2026, and 101 of the condominium work on 27 Dec 2026 (fittings of a home, doors that slide or fold, planting, entrance parts, pools and ponds), and 26 on 28 and 29 Dec 2026 (vehicle doors, a covered way, equipment of clinics, gyms, workshops, children's rooms and changing rooms, a stage, an accessible shower and grab rails, a screen at a toilet door), and the drop-off porch on 1 Jan 2027, which had shared its key with the ramp to a basement */const ok1=r.n===394&&!r.missing.length&&!r.dup.length;
   const ok2=r.mount==='wall,wall,wall,wall,wall,ceiling,wall,wall,wall,wall,ceiling,ceiling,ceiling,wall,wall,floor,wall,ceiling,floor,floor,wall,wall,floor,wall,wall,wall,ceiling,wall,wall,floor';
   const ok3=r.at.join()==='Electrical>Audio visual,Architecture>Acoustic wall panels,Architecture>Acoustic ceiling,Electrical>Public address,IT>Racks and cooling,Architecture>Equipment';
   const ok4=r.move==='Electrical,1500,Custom,IT,1,0,Electrical,IT,Electrical,Electrical,Partition,30'&&/,group,mount,mount_height_mm,outline_mm$/.test(r.head)&&r.round&&r.old==='true:floor,true:wall,true:ceiling'&&r.oldItem==='undefined,undefined,undefined';
   const ok5=r.step[0]===394&&r.step[1]===1&&r.step[2]===0&&!r.svg.length&&/* the panel offers three fewer than the library holds: the older ceiling sprinkler head and grilles */r.rows===391;
   const ok6=r.sch[0]==='wall'&&r.sch[1]==='ceiling'&&r.sch[2]==='floor'&&r.sch[3]>=5&&/\|Mount$/.test(r.csvHead)&&/\|Wall$/.test(r.csvRow)&&r.schTxt;
   await w(pg,200);await to3D(pg);const sp=[];for(const id of r.ids)sp.push(await span3(pg,id));d.bad3=r.ids.filter((id,i)=>!sp[i]||!sp[i].meshes||!(sp[i].hi>sp[i].lo));
   /* the table microphone sits at table height, the wall panel at its height, the ceiling microphone under the ceiling */
   const at=c=>sp[AV.indexOf(c)];d.h=[at('MIC-T'),at('AWP0606'),at('MIC-C')];const ok7=!d.bad3.length&&near(at('MIC-T').lo,730,6)&&near(at('AWP0606').lo,1200,6)&&at('MIC-C').lo>2300;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4,ok5,ok6,ok7];delete d.ids;return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-mount-save',name:'Mounting is kept: saving and opening a plan keeps wall and ceiling items and their heights, a plan saved before this opens as it was, undo and redo and Duplicate keep the mounting, and a display over a credenza is not an overlap',
 open:{sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);
   await place(pg,'Wall display 65',3000,450);const n1=await ev(pg,()=>window.__osp.S().objs.length);
   await ev(pg,()=>window.__osp.undo());await w(pg,150);const n0=await ev(pg,()=>window.__osp.S().objs.length);await ev(pg,()=>window.__osp.redo());await w(pg,150);const a=await item(pg,'DSP65');
   const ok1=n1===2&&n0===1&&!!a&&a.mount==='wall'&&a.z===1000;
   await place(pg,'Projector \\(ceiling\\)',4500,3000);await ev(pg,()=>{if(window.__osp.P().rcp)document.querySelector('#t-rcp').click()});
   /* a credenza under the display and a soundbar between them: three things over each other on the plan, none of them an overlap */
   const cl=await ev(pg,id=>{const o=window.__osp,L=o.LIB(),by=c=>L.find(l=>l.code===c),A=o.byId(id);const cr=o.itemFromLib(by('CR1645'),A.x,A.y+200),sb=o.itemFromLib(by('SBAR'),A.x,A.y+25),mic=o.itemFromLib(by('MIC-T'),4500,3000),tb=o.itemFromLib(by('MT2412'),4500,3000),fl=o.itemFromLib(by('LECT'),A.x,A.y+400);
     o.addObjs([cr,sb,mic,tb,fl],false);o.P().clash=true;o.computeClash();const bad=o.clashCache().bad;return{disp:bad.has(A.id),sb:bad.has(sb.id),mic:bad.has(mic.id),cred:bad.has(cr.id),lect:bad.has(fl.id),micZ:mic.z,sbZ:sb.z}},a.id);d.cl=cl;
   /* the lectern and the credenza both stand on the floor in the same place: that is still an overlap */const ok2=!cl.disp&&!cl.sb&&!cl.mic&&cl.cred&&cl.lect&&cl.micZ===730;
   await ev(pg,id=>{const o=window.__osp;o.selectIds([id]);if(!o.P().insp)document.querySelector('#t-insp').click()},a.id);await w(pg,200);await ev(pg,()=>document.querySelector('#p-sel [data-act="dup"]').click());await w(pg,200);
   const dups=await ev(pg,()=>window.__osp.S().objs.filter(x=>x.code==='DSP65').map(x=>[x.mount,x.z].join(':')));d.dups=dups;const ok3=dups.length===2&&dups.every(x=>x==='wall:1000');
   const sv=await ev(pg,async()=>{const o=window.__osp,j=o.planJSON(),p=JSON.parse(j);const pick=l=>l.filter(x=>x.t==='item').map(x=>[x.code,x.mount||'',x.z||0,x.drop==null?'':x.drop,x.x,x.y,x.r].join(':')).sort().join('|');const before=pick(o.S().objs);
     o.openAnew(j,null,'t.json');await new Promise(r=>setTimeout(r,300));const after=pick(o.S().objs);
     /* a plan from before this work: no mount anywhere, a lifted item, and a mount this version does not know */
     const old={app:'layout-planner',v:7,name:'old',objs:[{id:'a',t:'item',code:'WS1260',name:'Desk',cat:'Workstation',shape:'rect',w:1200,d:600,h:730,x:0,y:0,r:0},{id:'b',t:'item',code:'WN1200',name:'Window',cat:'Window',shape:'window',w:1200,d:150,h:1200,sill:900,x:0,y:0,r:0},{id:'c',t:'item',code:'LP6060',name:'LED panel',cat:'Ceiling',shape:'panel',w:600,d:600,h:30,drop:0,x:0,y:0,r:0},{id:'e',t:'item',code:'PED',name:'Pedestal',cat:'Storage',shape:'rect',w:400,d:580,h:600,z:750,x:0,y:0,r:0},{id:'f',t:'item',code:'X',name:'Odd',cat:'Custom',shape:'rect',w:400,d:400,h:600,mount:'sideways',x:0,y:0,r:0}]};
     const m=o.migratePlan(old),O=m.plan.objs,g=id=>O.find(x=>x.id===id);
     return{v:p.v,PLAN_V:o.PLAN_V,same:before===after,before,n:O.length,mv:m.plan.v,old:[o.mountOf(g('a')),o.mountOf(g('b')),o.mountOf(g('c')),g('e').z,String(g('f').mount),o.mountOf(g('f')),'mount' in g('a')].join(',')}});d.sv=sv;
   const ok4=sv.v===8&&sv.PLAN_V===8&&sv.same&&/DSP65:wall:1000/.test(sv.before)&&/PRJ-C:ceiling:0:300/.test(sv.before)&&/MIC-T::730/.test(sv.before);
   const ok5=sv.n===5&&sv.old==='floor,wall,ceiling,750,undefined,floor,false';
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4,ok5];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-mount-move',name:'Tools on a wall item: Move takes a wall display to another wall and seats it there facing the room, Move on the blue axis lifts it, Push/Pull changes its height, Rotate turns it, and copy and paste keep its mounting',
 open:{sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);const t=await ev(pg,()=>+window.__osp.P().wall||150);
   await place(pg,'Wall display 65',3000,450);const a=await item(pg,'DSP65');
   const r=await ev(pg,async id=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms)),g=()=>JSON.parse(JSON.stringify(o.byId(id))),out={};
     o.setTool('su-move');o.suMoveStart([id],[o.byId(id).x,o.byId(id).y]);o.suMoveApply([8600-o.byId(id).x,3000-o.byId(id).y]);o.suMoveCommit();await w(150);out.east=g();
     o.suMoveStart([id],[o.byId(id).x,o.byId(id).y]);const m=o.SU().mv;m.akey='z';m.z0=[[id,o.byId(id).z||0]];o.suType('500');await w(250);out.lift=g().z;
     o.setTool('select');o.suPPStart(id);o.suPPSet(1200);o.suPPCommit();await w(200);out.h=g().h;out.zAfter=g().z;
     o.selectIds([id]);o.rotateSel(90);await w(100);out.rot=g().r;o.undo();await w(100);out.rotUndo=g().r;return out},a.id);
   d.r={east:[r.east.x,r.east.y,r.east.r,r.east.z,r.east.mount],lift:r.lift,h:r.h,zAfter:r.zAfter,rot:r.rot,rotUndo:r.rotUndo};
   const ok1=near(r.east.x,9000-t/2-a.d/2-5)&&near(r.east.y,3000,60)&&facing(r.east,-1,0)>0.99&&r.east.z===1000&&r.east.mount==='wall';
   const ok2=r.lift===1500&&r.h===1200&&r.zAfter===1500;
   const ok3=near(((r.rot-r.east.r)%360+360)%360,90)&&near(r.rotUndo,r.east.r);
   /* copy and paste with the keyboard */
   await ev(pg,id=>{window.__osp.setTool('select');window.__osp.selectIds([id]);/* the keys go to the plan, not to a box the steps above left the cursor in */if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()},a.id);await pg.mouse.move(700,450);const mod=process.platform==='darwin'?'Meta':'Control';await pg.keyboard.press(mod+'+c');await w(pg,150);await pg.keyboard.press(mod+'+v');await w(pg,300);
   d.cp=await ev(pg,()=>window.__osp.S().objs.filter(x=>x.code==='DSP65').map(x=>[x.mount,x.z,x.h].join(':')));const ok4=d.cp.length===2&&d.cp.every(x=>x==='wall:1500:1200');
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-mount-far',name:'A wall item never hangs in mid-air: dropped 1,000 mm and 3,000 mm from a wall it seats on the nearest wall of its room, as it does when dragged or pasted far from a wall or moved on a floor with no room; a window dropped far from a wall still lands where it was dropped',
 open:{sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.addObjs([{id:'cr1',t:'room',name:'Conference',pts:[[0,0],[12000,0],[12000,9000],[0,9000]]}],false);o.fit()});await w(pg,350);const t=await ev(pg,()=>+window.__osp.P().wall||150);
   /* the face of the top wall is t/2 below the room's edge: 1,000 and 3,000 from it */
   await place(pg,'Wall display 65',5000,t/2+1000);const a=await item(pg,'DSP65');d.a=a&&[a.x,a.y,a.r,a.z];const off=t/2+a.d/2+5;const ok1=!!a&&near(a.y,off)&&near(a.x,5000,60)&&facing(a,0,1)>0.99&&a.z===1000;
   await place(pg,'Wall display 55',7500,t/2+3000);const b=await item(pg,'DSP55');d.b=b&&[b.x,b.y,b.r];const ok2=!!b&&near(b.y,t/2+b.d/2+5)&&near(b.x,7500,60)&&facing(b,0,1)>0.99;
   /* dragged to 1,500 from the right-hand wall, far from the others */
   await dragTo(pg,[a.x,a.y],[10500,4000]);const c=await item(pg,'DSP65');d.c=[c.x,c.y,c.r];const ok3=near(c.x,12000-off)&&near(c.y,4000,120)&&facing(c,-1,0)>0.99;
   /* pasted 1,500 from the bottom wall */
   await ev(pg,id=>{window.__osp.setTool('select');window.__osp.selectIds([id]);if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()},c.id);const mod=process.platform==='darwin'?'Meta':'Control';await pg.keyboard.press(mod+'+c');await w(pg,150);const pp=await scr(pg,3000,7500);await pg.mouse.move(pp[0],pp[1]);await w(pg,100);await pg.keyboard.press(mod+'+v');await w(pg,300);
   const e=await ev(pg,id=>{const o=window.__osp.S().objs.find(x=>x.code==='DSP65'&&x.id!==id);return o?JSON.parse(JSON.stringify(o)):null},c.id);d.e=e&&[e.x,e.y,e.r];const ok4=!!e&&near(e.y,9000-off)&&near(e.x,3000,120)&&facing(e,0,-1)>0.99;
   /* a window is not a face item: far from a wall it stays where it was dropped, as before */
   await place(pg,'Window 1200',8000,4500);const win=await item(pg,'WN1200');d.win=win&&[win.x,win.y];const ok5=!!win&&near(win.y,4500,60)&&near(win.x,8000,60);
   /* a floor with one wall and no room: the nearest wall on the floor, on the side the item is */
   const f=await ev(pg,async()=>{const o=window.__osp,w=ms=>new Promise(r=>setTimeout(r,ms));o.newTab(o.blankPlan());o.addObjs([{id:'w1',t:'wall',pts:[[0,0],[8000,0]],th:200,closed:false,gid:null}],false);const it=o.itemFromLib(o.LIB().find(l=>l.code==='DSP65'),4000,2500);o.addObjs([it],false);o.setTool('su-move');o.suMoveStart([it.id],[it.x,it.y]);o.suMoveApply([500,300]);o.suMoveCommit();await w(150);o.setTool('select');return JSON.parse(JSON.stringify(o.byId(it.id)))});
   d.f=[f.x,f.y,f.r];const ok6=near(f.y,100+f.d/2+5)&&near(f.x,4500,60)&&facing(f,0,1)>0.99;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4,ok5,ok6];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'p-mount-phone',name:'Phone: a wall display picked in the library and tapped near a wall lands on the wall at its height, and its Details show Mount and the height above the floor without running off the screen',
 open:{phone:true,sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{await room(pg);
   await libPick(pg,'Wall display 55');await w(pg,300);const p=await scr(pg,3000,450);await pg.touchscreen.tap(p[0],p[1]);await w(pg,350);
   const a=await item(pg,'DSP55');d.a=a&&[a.mount,a.z,a.x,a.y,a.r];const t=await ev(pg,()=>+window.__osp.P().wall||150);const ok1=!!a&&a.mount==='wall'&&a.z===1000&&near(a.y,t/2+a.d/2+5);
   await ev(pg,id=>{const o=window.__osp;o.setTool('select');o.selectIds([id]);if(!o.P().insp)document.querySelector('#t-insp').click()},a.id);await w(pg,400);
   d.f=await ev(pg,()=>{const q=s=>document.querySelector(s),box=e=>{if(!e)return null;const r=e.getBoundingClientRect();return{l:Math.round(r.left),r:Math.round(r.right),w:Math.round(r.width),h:Math.round(r.height)}};const m=q('#p-sel select[data-f="mount"]'),z=q('#p-sel input[data-f="z"]');if(m)m.scrollIntoView({block:'center'});
     return{m:box(m),z:box(z),zv:z&&z.value,mv:m&&m.value,vw:innerWidth,lab:z&&z.closest('label').textContent.trim()}});
   const ok2=!!d.f.m&&!!d.f.z&&d.f.mv==='wall'&&d.f.zv==='1000'&&d.f.m.w>60&&d.f.z.w>60&&d.f.m.l>=0&&d.f.z.r<=d.f.vw+0.5&&d.f.m.r<=d.f.vw+0.5;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
];
