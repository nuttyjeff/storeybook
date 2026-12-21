/* smoke checks: the seven conference room sizes, the U arrangement with its three projector screens, bench seats counted, no door on a new room
   and the fit-out staying editable (owner, 17 Dec 2026). Each check gets its own fresh page (see the folder runner in ../smoke.mjs).
   Every check fails on the code before this work: there was no Size or Arrangement choice, no U, no 16:10 screens, bench seats were not counted,
   a new room got a door, and conference_room took no arrangement or size. */
import {ev,mdrag,libClick,turn90} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
const mk=(pg,W,H,doors,wins,name)=>ev(pg,([W,H,doors,wins,name])=>{const o=window.__osp;o.newTab(o.blankPlan());const r=o.aiRun([{do:'room',name:name||'Conf',x:0,y:0,w:W,h:H}].concat((doors||[]).map(d=>({do:'door',x:d[0],y:d[1],rotation:d[2]})),(wins||[]).map(d=>({do:'window',x:d[0],y:d[1],width:1500}))));if(r.err.length)throw new Error(r.err.join('; '));o.fit();return o.S().objs.find(x=>x.t==='room').id},[W,H,doors,wins,name]);
const fit=(pg,id,q)=>ev(pg,([id,q])=>window.__osp.confFit(id,q),[id,q||{}]);
const audit=(pg,id)=>ev(pg,id=>window.__osp.confAudit(id),id);
const kit=(pg,id)=>ev(pg,id=>window.__osp.S().objs.filter(x=>x.tp===id).map(x=>JSON.parse(JSON.stringify(x))),id);
const clean=a=>!a.out.length&&!a.door.length&&!a.clash.length;
const has=(a,re)=>Object.keys(a.codes).filter(c=>re.test(c)).reduce((s,c)=>s+a.codes[c],0);
const pick=async(pg,id)=>{await ev(pg,id=>{const o=window.__osp;o.setTool('select');o.selectIds([id]);if(!o.P().insp)document.querySelector('#t-insp').click();o.showTab('sel')},id);await w(pg,300)};
const setT=(pg,k,v)=>ev(pg,([k,v])=>{const e=document.querySelector(`#tpl-body [data-tf="${k}"]`);if(!e)throw new Error('no dialog field '+k);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},[k,v]);
const scr=(pg,x,y)=>ev(pg,([x,y])=>{const v=window.__osp.view(),r=document.querySelector('#plan').getBoundingClientRect();return[r.left+(x-v.x)*v.k,r.top+(y-v.y)*v.k]},[x,y]);
const by=(pg,id)=>ev(pg,id=>{const o=window.__osp.byId(id);return o?JSON.parse(JSON.stringify(o)):null},id);
const fresh=(pg,q)=>ev(pg,q=>{const o=window.__osp;o.newTab(o.blankPlan());const id=o.confNew(q);o.fit();return id},q);
const preset=s=>({size:String(s[0]),w:s[1],h:s[2],seats:s[3],bench:s[3]>=24?'yes':'no',disp:s[3]>=24?'projector':'display'});
const JUDGE=/too |adequate|pass|fail|recommend|should|good|poor|within|exceed|minimum|maximum|compl|warning/i;
/* the seven sizes: [sqm, clear width, clear depth, people], and what the app lays out with no door: chairs at the table, people on the bench, screens */
const SIZES=[[26,4000,6500,12],[40,5000,8000,16],[60,10000,6000,24],[70,10800,6500,28],[80,11400,7000,32],[90,12000,7500,36],[100,12500,8000,40]];
const WANT={26:[12,0,null],40:[16,0,null],60:[15,16,'SCR80'],70:[19,18,'SCR80'],80:[19,19,'SCR90'],90:[23,20,'SCR100'],100:[25,20,'SCR100']};
const STOCK={SCR80:[1723,1077],SCR90:[1939,1212],SCR100:[2154,1346]};
/* the U as drawn: tables, chairs, screens and bench of a fit-out whose screen wall is the north wall */
const uParts=(K,a)=>{const tabs=K.filter(x=>/^CT/.test(x.code)).sort((p,q)=>q.w-p.w),base=tabs[0],legs=tabs.slice(1),ch=K.filter(x=>x.shape==='chair'),sc=K.filter(x=>x.shape==='screen').sort((p,q)=>p.x-q.x),bench=K.find(x=>x.carp==='bench'),pj=K.filter(x=>x.code==='PRJ-C').sort((p,q)=>p.x-q.x);
  return{base,legs,ch,sc,bench,pj,behind:base?ch.filter(c=>c.y>base.y+base.d/2).sort((p,q)=>p.x-q.x):[],chm:ch.filter(c=>c.label==='Chairman'),cx:(a.in[0]+a.in[2])/2}};
export const checks=[
{id:'s-conf-seven',name:'Conference room sizes: the template dialog offers seven sizes (26 sqm for 12 up to 100 sqm for 40); choosing one fills in the width, depth and seats, and typing a width goes back to Your own size. Each places its room and kit with nothing overlapping, nothing outside and no door; the seat total (table plus back bench) is at or above the people it is for and equals what the dialog shows; 26 and 40 sqm get one table and a wall display, 60 sqm and up the U with three projector screens',
 open:{sample:false},timeout:240000,
 run:async(pg)=>{const d={rows:[],bad:[]};try{
   for(const s of SIZES){await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.tplOpen('CONF')});await w(pg,300);
     if(s[0]===26){d.fields=await ev(pg,()=>[...document.querySelectorAll('#tpl-body [data-tf]')].map(e=>e.dataset.tf).join());d.opts=await ev(pg,()=>[...document.querySelectorAll('#tpl-body [data-tf=size] option')].map(e=>e.textContent).join('|'))}
     await setT(pg,'size',String(s[0]));await w(pg,150);
     const dl=await ev(pg,()=>{const v=k=>document.querySelector(`#tpl-body [data-tf="${k}"]`).value;return{w:v('w'),h:v('h'),seats:v('seats'),arr:v('arr'),bench:v('bench'),sum:document.querySelector('#tpl-sum').textContent}});
     const m=/Seats(\d+)(?:: (\d+) at the table, (\d+) on the back bench)?/.exec(dl.sum)||[],shown=+m[1],tS=m[2]!=null?+m[2]:shown,bS=m[3]!=null?+m[3]:0;
     await ev(pg,()=>document.querySelector('#tpl-body [data-tp=go]').click());await w(pg,500);
     const id=await ev(pg,()=>{const r=window.__osp.S().objs.filter(x=>x.t==='room');return r.length===1?r[0].id:null}),a=id?await audit(pg,id):null,K=id?await kit(pg,id):[];
     const ch=K.filter(x=>x.shape==='chair').length,bn=K.filter(x=>x.carp==='bench').reduce((t,o)=>t+Math.floor(o.w/600),0),W=WANT[s[0]],u=s[3]>=24,sc=K.filter(x=>x.shape==='screen');
     const ok=!!a&&clean(a)&&a.ops===0&&a.doors.length===0&&dl.w===String(s[1])&&dl.h===String(s[2])&&dl.seats===String(s[3])&&Math.abs((a.in[2]-a.in[0])-s[1])<=1&&Math.abs((a.in[3]-a.in[1])-s[2])<=1
       &&shown===ch+bn&&tS===ch&&bS===bn&&ch+bn>=s[3]&&ch===W[0]&&bn===W[1]&&/No door is placed/.test(dl.sum)&&/room booking panel \(the room has no door/.test(dl.sum)&&has(a,/^RBP$/)===0&&has(a,/^TCP$/)===1
       &&(u?has(a,/^CT/)===3&&sc.length===3&&sc.every(x=>x.code===W[2])&&has(a,/^PRJ-C$/)===3&&has(a,/^DSP|^MT/)===0&&/U, its mouth to the long wall/.test(dl.sum)
          :has(a,/^MT/)===1&&has(a,/^CT/)===0&&has(a,/^DSP/)===1&&sc.length===0&&has(a,s[0]===26?/^MT3612$/:/^MT4812$/)===1&&/One table/.test(dl.sum));
     d.rows.push([s[0],ch,bn,ch+bn,shown,u?W[2]:'display',a&&a.n]);if(!ok)d.bad.push({s:s[0],dl,ch,bn,out:a&&a.out,clash:a&&a.clash,door:a&&a.door,codes:a&&a.codes})}
   const ok1=!d.bad.length&&d.rows.length===7&&d.fields==='size,w,h,seats,arr,disp,bench,acou'&&d.opts==='Your own size|26 sqm for 12|40 sqm for 16|60 sqm for 24|70 sqm for 28|80 sqm for 32|90 sqm for 36|100 sqm for 40';
   /* a typed width is the user's own size */
   await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.tplOpen('CONF')});await w(pg,300);await setT(pg,'size','60');await setT(pg,'w','9000');await w(pg,150);
   d.own=await ev(pg,()=>({size:document.querySelector('#tpl-body [data-tf=size]').value,sum:document.querySelector('#tpl-sum').textContent}));const ok2=d.own.size===''&&/9\.0 × 6\.0 m/.test(d.own.sum);
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-conf-u',name:'Conference room U: the U\'s mouth faces a long wall and the three projector screens are on that wall, equal, 300 apart, centred on the U, bottoms 1,200 above the floor, of the size the approved rule gives (80, 80, 90, 100, 100 inch), each with a ceiling projector 1.5 screen widths back; the legs start no closer than 1.5 image heights; chairs are on the outside only, an odd number behind the base, and the Chairman chair is the middle one, facing the centre screen; the back bench runs the whole back wall. A room turned the other way gets the same on its long wall; Arrangement overrides Auto; two screens are used where three do not fit, and the dialog says so',
 open:{sample:false},timeout:240000,
 run:async(pg)=>{const d={bad:[]};try{
   for(const s of SIZES.filter(x=>x[3]>=24)){const id=await fresh(pg,preset(s)),a=await audit(pg,id),K=await kit(pg,id),P=uParts(K,a),sz=STOCK[WANT[s[0]][2]],N=a.in[1],mid=P.behind[(P.behind.length-1)/2];
     const far=s[2]-250,need=far/6*1.02,smaller=Object.values(STOCK).filter(z=>z[1]<sz[1]);
     const ok=P.sc.length===3&&P.sc.every(x=>x.w===sz[0]&&x.h===sz[1]&&x.z===1200&&x.mount==='wall'&&Math.abs(x.y-(N+x.d/2+5))<=2)&&Math.abs(P.sc[1].x-P.cx)<=2&&Math.abs((P.sc[1].x-P.sc[0].x)-(sz[0]+300))<=2&&Math.abs((P.sc[2].x-P.sc[1].x)-(sz[0]+300))<=2
       &&sz[1]>=need&&smaller.every(z=>z[1]<need)
       &&P.pj.length===3&&P.pj.every((p,i)=>p.mount==='ceiling'&&Math.abs(p.x-P.sc[i].x)<=2&&Math.abs((p.y-N)-1.5*sz[0])<=2)
       &&!!P.base&&P.legs.length===2&&P.base.d===750&&P.legs.every(l=>l.d===750&&l.y<P.base.y&&(l.y-l.w/2-N)>=1.5*sz[1]-1&&(l.y-l.w/2-N)>=1500)&&Math.abs(P.base.x-P.cx)<=2
       /* chairs outside only: none in the mouth or between the legs */
       &&P.ch.every(c=>c.x<P.base.x-P.base.w/2||c.x>P.base.x+P.base.w/2||c.y>P.base.y+P.base.d/2)
       &&P.behind.length%2===1&&P.chm.length===1&&!!mid&&P.chm[0].id===mid.id&&Math.abs(mid.x-P.sc[1].x)<=2&&mid.r===180&&P.behind.every(c=>c.r===180)
       &&!!P.bench&&Math.abs(P.bench.w-s[1])<=2&&Math.abs(P.bench.y-(a.in[3]-P.bench.d/2))<=2&&P.bench.back===true&&clean(a);
     if(!ok)d.bad.push({s:s[0],sc:P.sc.map(x=>[x.code,x.x,x.y,x.z]),pj:P.pj.map(x=>[x.x,x.y]),behind:P.behind.length,chm:P.chm.map(c=>[c.x,c.r]),bench:P.bench&&[P.bench.w,P.bench.y],legs:P.legs.map(l=>[l.y,l.w]),need})}
   const ok1=!d.bad.length;
   /* the chair faces the way an ordinary chair at rotation 180 faces: the same as the far-end chair of a one-table room, which looks at the display */
   /* a 6 m x 10 m room: the long walls are west and east, and the screens go on one of them */
   let id=await mk(pg,6150,10150,[]);d.f2=await fit(pg,id,{seats:24});let a=await audit(pg,id),K=await kit(pg,id);const sc=K.filter(x=>x.shape==='screen'),tb=K.filter(x=>/^CT/.test(x.code)).sort((p,q)=>q.w-p.w);
   const ok2=d.f2.u===true&&clean(a)&&sc.length===3&&sc.every(x=>Math.abs(x.x-sc[0].x)<=2&&(x.r===90||x.r===270))&&(d.f2.front==='w'||d.f2.front==='e')&&tb.length===3&&(d.f2.front==='w'?tb[0].x>tb[1].x:tb[0].x<tb[1].x)&&K.filter(x=>x.label==='Chairman').length===1;
   /* Arrangement: One table in a U-sized room; U asked for in a room too small for it falls back and says so; Auto in a small room is one table */
   id=await mk(pg,10150,6150,[]);const t=await fit(pg,id,{arr:'table'}),at=await audit(pg,id);const s5=await mk(pg,5150,4150,[]),u5=await fit(pg,s5,{arr:'u'}),a5=await audit(pg,s5);const s6=await mk(pg,6150,4150,[]),u6=await fit(pg,s6,{});
   d.arr=[t.u,has(at,/^MT/),has(at,/^CT/),u5.u,u5.notes&&u5.notes[0],u6.u];const ok3=t.u===false&&has(at,/^MT/)>=1&&has(at,/^CT/)===0&&has(at,/^DSP/)===1&&clean(at)&&u5.u===false&&/The U arrangement does not fit this room, so one table is used/.test(u5.notes.join(' '))&&clean(a5)&&u6.u===false;
   /* windows leave room for only two screens: two are used and the summary says three do not fit */
   id=await mk(pg,10150,6150,[[3000,6150,0],[7000,6150,0]],[[1500,0],[8650,0]]);const f4=d.f4=await fit(pg,id,{seats:24}),a4=await audit(pg,id),K4=await kit(pg,id);
   const ok4=f4.u===true&&f4.scr&&f4.scr.n===2&&K4.filter(x=>x.shape==='screen').length===2&&K4.filter(x=>x.code==='PRJ-C').length===2&&f4.sum.some(r=>r[0]==='Projector screens'&&/^2 × 80 inch.*\(3 do not fit the wall\)/.test(r[1]))&&clean(a4);if(d.f4)d.f4={scr:f4.scr,sum:f4.sum.filter(r=>r[0]==='Projector screens')};
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-conf-u-door',name:'Conference room U and doors: a drawn 10 m x 6 m room with its own door fits out with the U clear of it (900 swing space clear; a door in the back wall at a corner stops the bench 1,500 short of that corner; a door in a side wall leaves the bench the whole back wall). A new room has no door: a door added by hand where the bench stands is not refused, and Change conference room inputs then lays the kit out clear of it, bench stopping short, booking panel outside beside it; the same with a second door on a side wall',
 open:{sample:false},timeout:240000,
 run:async(pg)=>{const d={};try{
   /* drawn rooms with their own door */
   let id=await mk(pg,10150,6150,[[9475,6150,0]]);let f=await fit(pg,id,{}),a=await audit(pg,id),K=await kit(pg,id),bn=K.find(x=>x.carp==='bench');d.a=[f.u,f.seats,bn&&[bn.x,bn.w],a.out,a.door,a.clash];
   const ok1=f.u===true&&clean(a)&&a.ops===1&&!!bn&&bn.x+bn.w/2<=a.in[2]-1500+1&&bn.x-bn.w/2<=a.in[0]+1&&has(a,/^RBP$/)===1&&has(a,/^TCP$/)===1&&f.seats===f.tableSeats+f.benchSeats&&f.benchSeats===Math.floor(bn.w/600)&&K.filter(x=>x.shape==='screen').every(x=>x.y<a.in[1]+200);
   id=await mk(pg,10150,6150,[[10150,5000,90]]);f=await fit(pg,id,{});a=await audit(pg,id);K=await kit(pg,id);bn=K.find(x=>x.carp==='bench');d.b=[f.u,f.seats,bn&&[bn.x,bn.w],a.out,a.door,a.clash];
   const ok2=f.u===true&&clean(a)&&!!bn&&Math.abs(bn.w-10000)<=2&&f.benchSeats===16;
   id=await mk(pg,10150,6150,[[0,3000,90]],[[5000,6150]]);f=await fit(pg,id,{seats:24});a=await audit(pg,id);d.c=[f.u,f.seats,a.out,a.door,a.clash];const ok3=f.u===true&&clean(a)&&a.ops===2&&f.seats>=20;
   /* a new room, then a door by hand in the back wall, where the bench is */
   id=await fresh(pg,preset(SIZES[2]));const a0=await audit(pg,id),n0=a0.n;await libClick(pg,'Single door 900');await w(pg,200);let p=await scr(pg,6000,6150);await pg.mouse.move(p[0],p[1]);await w(pg,100);await pg.mouse.click(p[0],p[1]);await w(pg,300);await pg.keyboard.press('Escape');await w(pg,150);
   const a1=await audit(pg,id);d.hand=[a0.doors.length,a1.doors,a1.door.length,a1.n];const ok4=a0.doors.length===0&&a1.doors.length===1&&Math.abs(a1.doors[0].y-6150)<=80&&a1.n===n0&&a1.door.length>0;
   const refit=async()=>{await pick(pg,id);await ev(pg,()=>document.querySelector('#p-sel [data-act="tpledit"]').click());await w(pg,300);const lbl=await ev(pg,()=>document.querySelector('#p-sel [data-act="tpledit"]').textContent.trim());await ev(pg,()=>document.querySelector('#tpl-body [data-tp=go]').click());await w(pg,300);await ev(pg,()=>document.querySelector('#tpl-body [data-tp=yes]').click());await w(pg,500);return lbl};
   d.lbl=await refit();let a2=await audit(pg,id),K2=await kit(pg,id);const benches=K2.filter(x=>x.carp==='bench'),dr=a1.doors[0];d.re=[a2.out,a2.door,a2.clash,benches.map(b=>[b.x,b.w]),a2.codes.RBP];
   const ok5=/^Change conference room inputs/.test(d.lbl)&&clean(a2)&&a2.ops===1&&benches.length===1&&(benches[0].x+benches[0].w/2<=dr.x-450||benches[0].x-benches[0].w/2>=dr.x+450)&&benches[0].w<10000&&has(a2,/^RBP$/)===1&&has(a2,/^CT/)===3&&K2.filter(x=>x.shape==='screen').length===3;
   /* and a second door by hand in a side wall, behind the U's leg */
   await ev(pg,()=>window.__osp.selectIds([]));await libClick(pg,'Single door 900');await w(pg,200);p=await scr(pg,10150,4200);await pg.mouse.move(p[0],p[1]);await w(pg,100);await pg.mouse.click(p[0],p[1]);await w(pg,300);await pg.keyboard.press('Escape');await w(pg,150);
   await refit();const a3=await audit(pg,id);d.re2=[a3.doors.length,a3.ops,a3.out,a3.door,a3.clash,has(a3,/^CH-MTG$/)];const ok6=a3.doors.length===2&&a3.ops===2&&clean(a3)&&has(a3,/^CT/)===3&&has(a3,/^CH-MTG$/)>=13;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4,ok5,ok6];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-conf-u-edit',name:'Conference room fit-out stays editable: the back bench can be selected, dragged, moved with the Move tool, made shorter and longer in Details, flipped, rotated, deleted and brought back by undo; a chair, a table, a projector screen and a ceiling projector move by drag and by the Move tool and delete the same way; nothing snaps back, nothing is locked, there are no errors; one undo takes a whole fit-out away and a second fit-out does not stack',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:240000,
 run:async(pg)=>{const d={};try{const id=await fresh(pg,preset(SIZES[2]));await w(pg,300);const K=await kit(pg,id),n0=K.length;
   const drag=async(o,gx,gy,dx,dy)=>{await ev(pg,()=>{const o=window.__osp;o.setTool('select');o.selectIds([])});await w(pg,200);const a=await scr(pg,o.x+gx,o.y+gy),b=await scr(pg,o.x+gx+dx,o.y+gy+dy);await pg.mouse.move(a[0],a[1]);await w(pg,150);await mdrag(pg,a,b,12);await w(pg,350);return by(pg,o.id)};
   const move=async(o,gx,gy,dx,dy)=>{await ev(pg,()=>{window.__osp.selectIds([]);window.__osp.setTool('su-move')});await w(pg,200);const a=await scr(pg,o.x+gx,o.y+gy),b=await scr(pg,o.x+gx+dx,o.y+gy+dy);await pg.mouse.move(a[0],a[1]);await w(pg,120);await pg.mouse.click(a[0],a[1]);await w(pg,250);await pg.mouse.move(b[0],b[1],{steps:4});await w(pg,200);await pg.mouse.click(b[0],b[1]);await w(pg,300);await ev(pg,()=>window.__osp.setTool('select'));return by(pg,o.id)};
   const del=async o=>{await ev(pg,i=>{const o=window.__osp;o.setTool('select');o.selectIds([i]);if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()},o.id);await w(pg,150);await pg.keyboard.press('Delete');await w(pg,250);const gone=!(await by(pg,o.id));await ev(pg,()=>window.__osp.undo());await w(pg,250);return gone&&!!(await by(pg,o.id))};
   /* the bench */
   const bn=K.find(x=>x.carp==='bench');const b1=await drag(bn,0,0,-300,-700),b2=await move(b1,0,0,200,-300);await w(pg,400);const b2b=await by(pg,bn.id);
   await pick(pg,bn.id);const setF=(f,v)=>ev(pg,([f,v])=>{const e=document.querySelector(`#p-sel [data-f="${f}"]`);if(!e)throw new Error('no Details field '+f);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},[f,v]);
   await setF('w','6000');await w(pg,250);const b3=await by(pg,bn.id);await pick(pg,bn.id);await setF('w','8200');await w(pg,250);const b4=await by(pg,bn.id);
   await pick(pg,bn.id);await ev(pg,()=>document.querySelector('#p-sel [data-carp="flip"]').click());await w(pg,250);const b5=await by(pg,bn.id);
   await ev(pg,i=>{window.__osp.selectIds([i]);if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()},bn.id);await pg.mouse.move(700,450);await turn90(pg);await w(pg,300);const b6=await by(pg,bn.id);const bdel=await del(bn);
   d.bench=[[bn.x,bn.y,bn.w,bn.r],[b1.x,b1.y],[b2.x,b2.y],b3.w,b4.w,[b5.x,b5.y,b5.r],b6.r,bdel];
   const ok1=Math.abs(b1.x-(bn.x-300))<=150&&Math.abs(b1.y-(bn.y-700))<=150&&Math.abs(b2.x-(b1.x+200))<=60&&Math.abs(b2.y-(b1.y-300))<=60&&b2b.x===b2.x&&b2b.y===b2.y&&b3.w===6000&&b4.w===8200&&(b5.r!==b4.r||b5.x!==b4.x||b5.y!==b4.y)&&b6.r!==b5.r&&bdel&&b2.tp===id;
   /* a chair, a table (held where nothing lies on it), a screen (it slides along its wall) and a ceiling projector */
   const tbl=K.filter(x=>/^CT/.test(x.code)).sort((p,q)=>q.w-p.w)[0],parts=[['chair',K.find(x=>x.shape==='chair'),0,0,-300,-500,0,0],['table',tbl,450,250,300,-400,-2000,-300],['screen',K.filter(x=>x.shape==='screen')[0],0,0,-500,0,0,0],['projector',K.filter(x=>x.code==='PRJ-C')[2],0,0,400,-500,0,0]];d.parts=[];let ok2=true;
   /* a dragged item lands where it is let go, or flush with an edge or centre line of the kit around it: the app snaps to those within 10 screen pixels
      (objSnap), after the 25 mm step. The U is dense, so the chair usually ends on a neighbour's edge, and which one depends on the pointer's position to
      a fraction of a pixel (Safari's engine reports whole pixels, Chrome fractions): 55 mm off in Chrome, 90 mm in Safari's engine, both correct snaps.
      So the drag is allowed that reach; a fit-out that snaps back would leave it 300 to 500 mm short, well outside it */
   const reach=await ev(pg,()=>10/window.__osp.view().k+25);d.reach=Math.round(reach);
   for(const[nm,o,gx,gy,dx,dy,mx,my]of parts){const o1=await drag(o,gx,gy,dx,dy),o2=await move(o1,mx,my,-dx/2,nm==='screen'?0:200);await w(pg,400);const o3=await by(pg,o.id),dl=await del(o);
     const good=!!o1&&Math.abs(o1.x-(o.x+dx))<=reach&&(nm==='screen'?Math.abs(o1.y-o.y)<=2:Math.abs(o1.y-(o.y+dy))<=reach)&&Math.abs(o2.x-(o1.x-dx/2))<=60&&o3.x===o2.x&&o3.y===o2.y&&dl;d.parts.push([nm,[o.x,o.y],[o1.x,o1.y],[o2.x,o2.y],dl]);if(!good)ok2=false}
   const left=await kit(pg,id);const ok3=left.length===n0&&left.every(x=>!x.lock&&!x.locked);
   /* one undo removes a whole fit-out; fitting out twice does not stack */
   const id2=await mk(pg,10150,6150,[[9475,6150,0]]),all0=await ev(pg,()=>window.__osp.S().objs.length);const f1=await fit(pg,id2,{}),a1=await audit(pg,id2);await ev(pg,()=>window.__osp.undo());await w(pg,200);const u=await audit(pg,id2),all1=await ev(pg,()=>window.__osp.S().objs.length);
   await fit(pg,id2,{});await fit(pg,id2,{});const a2=await audit(pg,id2);d.undo=[f1.u,a1.n,u.n,a2.n];const ok4=f1.u===true&&a1.n>40&&u.n===0&&all1===all0&&a2.n===a1.n&&JSON.stringify(a2.codes)===JSON.stringify(a1.codes)&&clean(a2);
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-conf-u-measure',name:'Conference room measurements for the U: the room\'s Details show the number of screens, each screen\'s size, seats at the table, on the back bench and in all, the Chairman\'s distance to the centre screen and that distance over the screen height; each matches the geometry and the fit-out\'s own totals; there is no judgement word and no colour',
 open:{sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{const id=await fresh(pg,preset(SIZES[2])),B=await ev(pg,q=>window.__osp.confBuild(q),preset(SIZES[2]));await pick(pg,id);const a=await audit(pg,id),K=await kit(pg,id),P=uParts(K,a),f=v=>Math.round(v).toLocaleString('en-SG');
   const dist=Math.hypot(P.chm[0].x-P.sc[1].x,P.chm[0].y-P.sc[1].y),ds=P.ch.map(c=>Math.hypot(c.x-P.sc[1].x,c.y-P.sc[1].y));
   const want={'Screens':'3','Each screen':'1,723 × 1,077 mm (80 in)','Display width':'1,723 mm','Display height':'1,077 mm','Seats at the table':'15','Seats on the back bench':'16','Seats in all':'31','Chairman to the centre screen':f(dist)+' mm','Chairman distance ÷ screen height':(dist/1077).toFixed(1),'Display to farthest seat':f(Math.max(...ds))+' mm'};
   d.got=await ev(pg,()=>{const dl=document.querySelector('#conf-meas');if(!dl)return null;const o={},dt=[...dl.querySelectorAll('dt')],dd=[...dl.querySelectorAll('dd')];dt.forEach((t,i)=>o[t.textContent]=dd[i].textContent);const nm=dl.previousElementSibling,sec=nm.previousElementSibling,note=dl.nextElementSibling;return{o,note:note.textContent,html:sec.outerHTML+nm.outerHTML+dl.outerHTML+note.outerHTML}});
   d.diff=d.got?Object.keys(want).filter(k=>d.got.o[k]!==want[k]).map(k=>`${k}: ${d.got.o[k]} / ${want[k]}`):['no section'];const m=await ev(pg,id=>window.__osp.confMeasure(id),id);
   const ok1=!!d.got&&!d.diff.length&&B.seats===31&&B.tableSeats===15&&B.benchSeats===16&&m.seatsAll===B.seats&&m.screens.length===3&&m.screens.every(s=>s.z===1200)&&dist/1077>3.5&&dist/1077<4.5;
   const text=d.got?Object.entries(d.got.o).flat().join(' ')+' '+d.got.note:'';d.judge=(JUDGE.exec(text)||[])[0]||null;const ok2=!!d.got&&!d.judge&&/measurements only/.test(d.got.note)&&/600 mm/.test(d.got.note)&&!/danger|color|warn/i.test(d.got.html);if(d.got)delete d.got.html;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-conf-u-ai',name:'AI command (no AI call): conference_room with "size" draws one of the seven rooms and fits it out the same as the template does, with no door; "arrangement" picks one table or the U in a named room; seats in the log count the back bench; a bad size is reported, not thrown; the rules text names arrangement and size and says no door is added',
 open:{sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{const id=await fresh(pg,preset(SIZES[2])),a=await audit(pg,id);
   d.r=await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());return o.aiRun([{do:'conference_room',name:'Hall',x:0,y:0,size:60}])});const id2=await ev(pg,()=>{const r=window.__osp.S().objs.find(x=>x.t==='room'&&x.name==='Hall');return r&&r.id}),b=d.b=id2?await audit(pg,id2):null;
   const ok1=!d.r.err.length&&!!b&&JSON.stringify(b.codes)===JSON.stringify(a.codes)&&b.n===a.n&&clean(b)&&b.doors.length===0&&Math.abs((b.in[2]-b.in[0])-10000)<=1&&Math.abs((b.in[3]-b.in[1])-6000)<=1&&/conference room Hall: 31 seats \(15 at the table, 16 on the back bench\)/.test(d.r.log.join());
   d.r2=await ev(pg,()=>window.__osp.aiRun([{do:'conference_room',room:'Hall',arrangement:'table',seats:12}]));const c=await audit(pg,id2);const ok2=!d.r2.err.length&&has(c,/^CT/)===0&&has(c,/^MT/)>=1&&has(c,/^CH-MTG$/)===12&&clean(c);
   d.r3=await ev(pg,()=>window.__osp.aiRun([{do:'conference_room',room:'Hall',arrangement:'u'},{do:'conference_room',name:'X',x:30000,y:0,size:55},{do:'conference_room',name:'Y',x:30000,y:0,size:26}]));const e=await audit(pg,id2),idY=await ev(pg,()=>{const r=window.__osp.S().objs.find(x=>x.t==='room'&&x.name==='Y');return r&&r.id}),y=idY?await audit(pg,idY):null;
   const ok3=has(e,/^CT/)===3&&clean(e)&&d.r3.err.length===1&&/needs "room", or x, y, w, h \(mm\), or x, y and "size"/.test(d.r3.err[0])&&!!y&&has(y,/^CH-MTG$/)===12&&has(y,/^MT3612$/)===1&&clean(y);
   d.rules=await ev(pg,()=>{const s=window.__osp.aiSystem?window.__osp.aiSystem():'';return{arr:/"arrangement":"auto\|table\|u"/.test(s),size:/"size":60/.test(s),door:/this command adds no door/.test(s),u:/a U with its mouth to a long wall, three projector screens/.test(s)}});const ok4=d.rules.arr&&d.rules.size&&d.rules.door&&d.rules.u;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-conf-u-disp',name:'Conference room U with wall displays: with Screen = Wall display a U gets three wall displays side by side, 300 apart, on the long wall it faces, bottoms 1,200 above the floor, no projectors, with a soundbar and a camera; the size comes from the approved rule on the picture height (86, 86, 98 inch for 60, 70, 80 sqm), and where the largest display is under the rule (90 and 100 sqm) the 98 inch is used and the summary gives the two numbers with no judgement word; the legs start no closer than 1.5 picture heights; seat totals do not change. Screen on Auto, and the seven sizes, still give a U projector screens and a one-table room a display; the measurements and the AI command follow',
 open:{sample:false},timeout:240000,
 run:async(pg)=>{const d={bad:[],rows:[]};try{const DW={60:['DSP86',86,1071],70:['DSP86',86,1071],80:['DSP98',98,1220],90:['DSP98',98,1220],100:['DSP98',98,1220]};
   for(const s of SIZES.filter(x=>x[3]>=24)){const q={w:s[1],h:s[2],seats:s[3],disp:'display'},id=await fresh(pg,q),B=await ev(pg,q=>window.__osp.confBuild(q),q),a=await audit(pg,id),K=await kit(pg,id),W=DW[s[0]],N=a.in[1],cx=(a.in[0]+a.in[2])/2;
     const tv=K.filter(x=>x.shape==='tv'&&x.w>1000).sort((p,q)=>p.x-q.x),legs=K.filter(x=>/^CT/.test(x.code)).sort((p,q)=>q.w-p.w).slice(1),need=(s[2]-250)/6*1.02,short=W[2]<need,note=B.notes.join(' '),row=(B.sum.find(r=>r[0]==='Wall displays')||[])[1]||'';
     const ok=tv.length===3&&tv.every(x=>x.code===W[0]&&x.z===1200&&x.mount==='wall'&&Math.abs(x.y-(N+x.d/2+5))<=2)&&Math.abs(tv[1].x-cx)<=2&&Math.abs((tv[1].x-tv[0].x)-(tv[0].w+300))<=2&&Math.abs((tv[2].x-tv[1].x)-(tv[0].w+300))<=2
       &&has(a,/^PRJ/)===0&&K.filter(x=>x.shape==='screen').length===0&&has(a,/^SBAR$/)===1&&has(a,/^CAM-C$/)===1&&clean(a)&&legs.length===2&&legs.every(l=>(l.y-l.w/2-N)>=1.5*W[2]-1)
       &&B.scr.kind==='display'&&B.scr.n===3&&B.scr.inch===W[1]&&B.scr.pic===W[2]&&new RegExp('^3 × '+W[1]+' inch').test(row)&&B.tableSeats===WANT[s[0]][0]&&B.benchSeats===WANT[s[0]][1]
       &&(short?new RegExp('98 inch is the largest display in the library.*the rule asks for '+Math.ceil(need).toLocaleString('en-SG')+' mm of picture height, this gives 1,220 mm').test(note)&&!JUDGE.test(note.replace(/^No door is placed.*?clear of it\. /,'').replace(/Left out:.*$/,'')):W[2]>=need&&!/largest display/.test(note));
     d.rows.push([s[0],tv.map(x=>x.code).join(),B.scr&&B.scr.pic,Math.ceil(need),short]);if(!ok)d.bad.push({s:s[0],tv:tv.map(x=>[x.code,x.x,x.y,x.z]),scr:B.scr,row,note,out:a.out,clash:a.clash,legs:legs.map(l=>l.y-l.w/2-N)})}
   const ok1=!d.bad.length&&d.rows.length===5;
   /* Auto and the sizes keep projector screens for a U, a display for one table */
   await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.tplOpen('CONF')});await w(pg,300);const v0=await ev(pg,()=>document.querySelector('#tpl-body [data-tf=disp]').value);await setT(pg,'size','60');await w(pg,100);const v1=await ev(pg,()=>document.querySelector('#tpl-body [data-tf=disp]').value);await setT(pg,'disp','auto');await setT(pg,'w','10000');await w(pg,150);
   const sumA=await ev(pg,()=>document.querySelector('#tpl-sum').textContent);await ev(pg,()=>document.querySelector('#tpl-modal').hidden=true);
   let id=await mk(pg,10150,6150,[]);const fA=await fit(pg,id,{}),aA=await audit(pg,id);id=await mk(pg,6150,4150,[]);const fT=await fit(pg,id,{}),aT=await audit(pg,id);
   d.auto=[v0,v1,fA.scr,aT.codes];const ok2=v0==='auto'&&v1==='projector'&&/Projector screens3 × 80 inch/.test(sumA)&&fA.u===true&&fA.scr.kind==='projector'&&has(aA,/^SCR80$/)===3&&has(aA,/^PRJ-C$/)===3&&has(aA,/^DSP/)===0&&fT.u===false&&has(aT,/^DSP/)===1&&has(aT,/^SCR|^PRJ/)===0;
   /* measurements and the AI command */
   id=await fresh(pg,{w:10000,h:6000,seats:24,disp:'display'});const m=await ev(pg,id=>window.__osp.confMeasure(id),id);await pick(pg,id);const rows=await ev(pg,()=>{const dl=document.querySelector('#conf-meas');if(!dl)return null;const o={},dt=[...dl.querySelectorAll('dt')],dd=[...dl.querySelectorAll('dd')];dt.forEach((t,i)=>o[t.textContent]=dd[i].textContent);return o});
   d.r=await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());return o.aiRun([{do:'conference_room',name:'Hall',x:0,y:0,size:60,screen:'display'}])});const idH=await ev(pg,()=>{const r=window.__osp.S().objs.find(x=>x.t==='room'&&x.name==='Hall');return r&&r.id}),aH=idH?await audit(pg,idH):null;
   d.m=[m&&m.screens.length,rows&&rows['Screens'],rows&&rows['Each screen'],aH&&aH.codes.DSP86];const ok3=!!m&&m.screens.length===3&&m.screens.every(x=>x.z===1200&&x.w===1925)&&m.chairman>3000&&!!rows&&rows['Screens']==='3'&&/^1,925 × 1,097 mm/.test(rows['Each screen'])&&!!rows['Chairman to the centre screen']&&!d.r.err.length&&!!aH&&has(aH,/^DSP86$/)===3&&has(aH,/^PRJ|^SCR/)===0&&clean(aH);
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-conf-u-keep',name:'Conference room refit keeps the screen wall: a new 10 m x 6 m room is fitted out, a door is added by hand in a side wall near the screen wall, and Change conference room inputs leaves the screens, the U and the bench on the same walls with the kit clear of the door; a door added in the screen wall where the screens are moves them to the other long wall and the summary says so; a fit-out made before the wall was stored refits without flipping; a one-table room keeps its display wall the same way',
 open:{sample:false},timeout:240000,
 run:async(pg)=>{const d={};try{const door=(x,y,r)=>ev(pg,c=>{const r=window.__osp.aiRun([c]);if(r.err.length)throw new Error(r.err.join())},{do:'door',x,y,rotation:r});
   const where=async id=>{const a=await audit(pg,id),K=await kit(pg,id),sc=K.filter(x=>x.shape==='screen'||(x.shape==='tv'&&x.w>1000)),bn=K.find(x=>x.carp==='bench'),base=K.filter(x=>/^CT/.test(x.code)).sort((p,q)=>q.w-p.w)[0];return{a,front:a.tpl&&a.tpl.p.front,n:sc.length,north:sc.length>0&&sc.every(x=>x.y<a.in[1]+200),south:sc.length>0&&sc.every(x=>x.y>a.in[3]-200),west:sc.length>0&&sc.every(x=>x.x<a.in[0]+200),bench:bn&&[bn.x,bn.y,bn.w],base:base&&[base.x,base.y]}};
   const refit=async id=>{await pick(pg,id);await ev(pg,()=>document.querySelector('#p-sel [data-act="tpledit"]').click());await w(pg,300);const sum=await ev(pg,()=>document.querySelector('#tpl-sum').textContent);await ev(pg,()=>document.querySelector('#tpl-body [data-tp=go]').click());await w(pg,300);await ev(pg,()=>document.querySelector('#tpl-body [data-tp=yes]').click());await w(pg,500);return sum};
   let id=await fresh(pg,{w:10000,h:6000,seats:24});const p0=await where(id);await door(10150,800,90);const s1=await refit(id),p1=await where(id);d.keep=[p0.front,p1.front,p1.n,p0.bench,p1.bench,p1.a.door,p1.a.clash,p1.a.out];
   const ok1=p0.front==='n'&&p0.north&&p1.front==='n'&&p1.north&&p1.n===3&&clean(p1.a)&&p1.a.ops===1&&JSON.stringify(p1.bench)===JSON.stringify(p0.bench)&&JSON.stringify(p1.base)===JSON.stringify(p0.base)&&!/moved to the opposite wall/.test(s1)&&has(p1.a,/^RBP$/)===1;
   /* a door where the screens are: they move, and the summary says so */
   await door(5075,0,0);const s2=await refit(id),p2=await where(id);d.move=[p2.front,p2.n,p2.south,/moved/.test(s2),p2.a.door,p2.a.clash];const ok2=p2.front==='s'&&p2.south&&p2.n===3&&clean(p2.a)&&p2.a.ops===2&&/The screens moved to the opposite wall: a door or window is now where they were\./.test(s2);
   /* a fit-out from before the wall was stored */
   id=await fresh(pg,{w:10000,h:6000,seats:24});await ev(pg,id=>{delete window.__osp.byId(id).tpl.p.front},id);await door(10150,800,90);const f3=await fit(pg,id,{seats:24}),p3=await where(id);d.old=[f3.front,p3.north,p3.n];const ok3=f3.front==='n'&&p3.north&&p3.n===3&&clean(p3.a)&&p3.front==='n';
   /* one table: the display wall stays when a door goes in near it */
   id=await mk(pg,8150,5150,[]);const f4=await fit(pg,id,{}),p4=await where(id);await door(1500,5150,0);const f5=await fit(pg,id,{}),p5=await where(id);d.table=[f4.u,f4.front,f5.front,p5.west];const ok4=f4.u===false&&f4.front==='w'&&p4.west&&f5.front==='w'&&p5.west&&p5.n===1&&clean(p5.a)&&p5.a.ops===1;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'p-conf-u-phone',name:'Phone (iPhone 13): the Conference room dialog with its Size and Arrangement choices, the summary for a 60 sqm U room and its Place room button fit the screen width and can be reached; the room is placed by touch; the measurements for the U in the room\'s Details fit the screen width',
 open:{phone:true,sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.tplOpen('CONF')});await w(pg,400);
   const inView=sel=>ev(pg,sel=>{const vw=innerWidth,bad=[];sel.forEach(s=>{const e=document.querySelector(s);if(!e){bad.push(s+' missing');return}e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();if(r.width<30||r.left<-0.5||r.right>vw+0.5||r.bottom>innerHeight+0.5||r.top<-0.5)bad.push(s+' '+Math.round(r.left)+'..'+Math.round(r.right)+' of '+vw)});return bad},sel);
   await pg.selectOption('#tpl-body [data-tf="size"]','60');await w(pg,300);
   d.b1=await inView(['#tpl-body [data-tf="size"]','#tpl-body [data-tf="w"]','#tpl-body [data-tf="h"]','#tpl-body [data-tf="seats"]','#tpl-body [data-tf="arr"]','#tpl-body [data-tf="disp"]','#tpl-body [data-tf="bench"]','#tpl-body [data-tf="acou"]','#tpl-sum svg','#tpl-sum dl','#tpl-body [data-tp="go"]']);
   d.m=await ev(pg,()=>{const b=document.querySelector('#tpl-body'),s=document.querySelector('#tpl-sum'),v=k=>document.querySelector(`#tpl-body [data-tf="${k}"]`).value;return{sw:b.scrollWidth,cw:b.clientWidth,vw:innerWidth,dd:[...s.querySelectorAll('dd,dt,p')].every(e=>e.getBoundingClientRect().right<=innerWidth+0.5),w:v('w'),seats:v('seats'),sum:s.textContent}});
   const ok1=!d.b1.length&&d.m.sw<=d.m.cw+1&&d.m.dd&&d.m.w==='10000'&&d.m.seats==='24'&&/31: 15 at the table, 16 on the back bench/.test(d.m.sum)&&/3 × 80 inch/.test(d.m.sum);d.m.sum=d.m.sum.length;
   await ev(pg,()=>document.querySelector('#tpl-body [data-tp="go"]').scrollIntoView({block:'center'}));await pg.tap('#tpl-body [data-tp="go"]');await w(pg,600);
   const id=await ev(pg,()=>{const r=window.__osp.S().objs.filter(x=>x.t==='room');return r.length===1?r[0].id:null}),a=id?await ev(pg,id=>window.__osp.confAudit(id),id):null;const ok2=!!a&&!a.out.length&&!a.clash.length&&a.codes.SCR80===3;
   await ev(pg,id=>{const o=window.__osp;o.setTool('select');o.selectIds([id]);if(!o.P().insp)document.querySelector('#t-insp').click();o.showTab('sel')},id);await w(pg,400);
   d.f=await ev(pg,()=>{const dl=document.querySelector('#conf-meas');if(!dl)return null;dl.scrollIntoView({block:'center'});const vw=innerWidth,bad=[];[...dl.querySelectorAll('dt,dd')].concat([dl.nextElementSibling]).forEach(e=>{const r=e.getBoundingClientRect();if(r.left<-0.5||r.right>vw+0.5)bad.push(e.textContent.slice(0,30))});const p=dl.closest('.panel,#p-sel')||dl.parentElement;return{bad,rows:dl.querySelectorAll('dt').length,chm:/Chairman to the centre screen/.test(dl.textContent),sw:p.scrollWidth,cw:p.clientWidth}});
   const ok3=!!d.f&&!d.f.bad.length&&d.f.rows>=14&&d.f.chm&&d.f.sw<=d.f.cw+1;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
];
