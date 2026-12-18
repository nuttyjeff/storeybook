/* smoke checks: resizing a room that carries a conference fit-out (owner, 17 Dec 2026: "pick a corner of the conference room and adjust the size,
   while keeping the items inside centred ... almost like it's a box containing the furniture"). Each check gets its own fresh page.
   Every check fails on the code before this work: a dragged corner left the tables and chairs where they were and slid the wall pieces in
   proportion, a typed Width moved nothing but the room, and nothing stopped a room being pulled into its furniture. */
import {ev,mdrag,touch,turn90} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
const SIZES={40:[5000,8000,16],60:[10000,6000,24],80:[11400,7000,32]};
const preset=k=>({size:String(k),w:SIZES[k][0],h:SIZES[k][1],seats:SIZES[k][2],bench:SIZES[k][2]>=24?'yes':'no',disp:SIZES[k][2]>=24?'projector':'display'});
const fresh=(pg,q)=>ev(pg,q=>{const o=window.__osp;o.newTab(o.blankPlan());const id=o.confNew(q);o.setTool('select');o.selectIds([id]);o.fit();return id},q);
const scr=(pg,x,y)=>ev(pg,([x,y])=>{const v=window.__osp.view(),r=document.querySelector('#plan').getBoundingClientRect();return[r.left+(x-v.x)*v.k,r.top+(y-v.y)*v.k]},[x,y]);
const pick=async(pg,id)=>{await ev(pg,id=>{const o=window.__osp;o.setTool('select');o.selectIds([id]);if(!o.P().insp)document.querySelector('#t-insp').click();o.showTab('sel')},id);await w(pg,300)};
/* the room and its kit as they stand */
const snap=(pg,id)=>ev(pg,id=>{const o=window.__osp,r=o.byId(id),a=o.confAudit(id),K=o.S().objs.filter(x=>x.tp===id).map(x=>({id:x.id,code:x.code,shape:x.shape,carp:x.carp||'',mount:x.mount||'',label:x.label||'',x:x.x,y:x.y,w:x.w,d:x.d,r:x.r}));
  const m=o.confMeasure(id);return{pts:JSON.parse(JSON.stringify(r.pts)),in:a.in,iw:a.in[2]-a.in[0],ih:a.in[3]-a.in[1],cx:(a.in[0]+a.in[2])/2,cy:(a.in[1]+a.in[3])/2,K,n:a.n,out:a.out,door:a.door,clash:a.clash,doors:a.doors,tpl:JSON.parse(JSON.stringify(r.tpl||null)),seats:m&&[m.seats,m.benchSeats,m.seatsAll],past:o.past()}},id);
const clean=s=>!s.out.length&&!s.door.length&&!s.clash.length;
const isFree=k=>k.shape==='chair'||/^(CT|MT)/.test(k.code)||/^(tmic|tbox)$/.test(k.shape)||/^(SPK|MIC-C|ACP1212)$/.test(k.code);
/* a before and b after: every piece still there at its size (the bench's length apart); the free-standing block keeps its offset from the room's
   centre; pieces on the screen wall keep their place from the wall's middle and their distance from the wall. Returns what is wrong, [] when nothing */
const same=(a,b,frontN)=>{const bad=[];if(a.K.length!==b.K.length)bad.push('count '+a.K.length+'/'+b.K.length);a.K.forEach(k=>{const q=b.K.find(x=>x.id===k.id);if(!q){bad.push('gone '+k.code);return}
    if(q.d!==k.d||q.r!==k.r||q.label!==k.label||(k.carp!=='bench'&&q.w!==k.w))bad.push('changed '+k.code);
    if(isFree(k)&&(Math.abs((q.x-b.cx)-(k.x-a.cx))>1||Math.abs((q.y-b.cy)-(k.y-a.cy))>1))bad.push('off centre '+k.code+' '+[q.x-b.cx-(k.x-a.cx),q.y-b.cy-(k.y-a.cy)]);
    if(frontN&&(k.shape==='screen'||(k.shape==='tv'&&k.w>1000)||k.code==='SBAR'||k.code==='CAM-C')&&(Math.abs((q.x-b.cx)-(k.x-a.cx))>1||Math.abs((q.y-b.in[1])-(k.y-a.in[1]))>1))bad.push('screen wall '+k.code);
    if(frontN&&k.code==='PRJ-C'&&(Math.abs((q.x-b.cx)-(k.x-a.cx))>1||Math.abs((q.y-b.in[1])-(k.y-a.in[1]))>1))bad.push('projector '+k.code)});return bad};
const corner=async(pg,from,to,steps)=>{const a=await scr(pg,from[0],from[1]),b=await scr(pg,to[0],to[1]);await pg.mouse.move(a[0],a[1]);await w(pg,120);await mdrag(pg,a,b,steps||14);await w(pg,350)};
const setF=(pg,f,v)=>ev(pg,([f,v])=>{const e=document.querySelector(`#p-sel [data-f="${f}"]`);if(!e)throw new Error('no Details field '+f);e.focus();e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},[f,v]);
const toastText=pg=>ev(pg,()=>{const t=document.querySelector('#toast');return t&&!t.hidden?t.textContent:''});
const uCheck=s=>{const base=s.K.filter(k=>/^CT/.test(k.code)).sort((p,q)=>q.w-p.w)[0],sc=s.K.filter(k=>k.shape==='screen').sort((p,q)=>p.x-q.x),bn=s.K.find(k=>k.carp==='bench'),chm=s.K.find(k=>k.label==='Chairman');
  return{base,sc,bn,chm,lined:!!base&&sc.length===3&&Math.abs(sc[1].x-base.x)<=1&&Math.abs(base.x-s.cx)<=1&&!!chm&&Math.abs(chm.x-sc[1].x)<=1,onWall:sc.every(k=>Math.abs(k.y-(s.in[1]+k.d/2+5))<=2),benchOk:!!bn&&Math.abs(bn.y-(s.in[3]-bn.d/2))<=1&&bn.x-bn.w/2>=s.in[0]-1&&bn.x+bn.w/2<=s.in[2]+1}};
export const checks=[
{id:'s-conf-resize-corner',name:'Conference room resize by a corner: the 80 sqm room (11.4 x 7.0 m) pulled by a corner to 11.0 x 7.0 m keeps every piece at its size and count; tables, chairs and what lies on and hangs over them stay centred in the room to within 1 mm; the screens stay on their wall, in line with the U and the Chairman; the bench stays on the back wall inside the room and follows its length; seats are 19 at the table and 18 on the bench; nothing overlaps or is outside. One undo puts the room and every piece back and redo brings the new size back. The stored inputs keep the screen wall and the dialog opens on the real size',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:180000,
 run:async(pg)=>{const d={};try{const id=await fresh(pg,preset(80));await w(pg,300);const a=await snap(pg,id);await corner(pg,[11550,7150],[11150,7150]);const b=await snap(pg,id),U=uCheck(b);
   d.size=[a.iw,a.ih,b.iw,b.ih];d.bad=same(a,b,true);d.u=[U.lined,U.onWall,U.benchOk,U.bn&&U.bn.w,b.seats];
   const ok1=a.iw===11400&&a.ih===7000&&Math.abs(b.iw-11000)<=1&&b.ih===7000&&!d.bad.length&&U.lined&&U.onWall&&U.benchOk&&Math.abs(U.bn.w-b.iw)<=1&&clean(b)&&b.n===a.n&&JSON.stringify(b.seats)==='[19,18,37]'&&JSON.stringify(a.seats)==='[19,19,38]';
   /* one undo, one redo */
   await ev(pg,()=>window.__osp.undo());await w(pg,250);const u=await snap(pg,id);await ev(pg,()=>window.__osp.redo());await w(pg,250);const r=await snap(pg,id);const key=s=>JSON.stringify([s.pts,s.K]);
   d.undo=[b.past-a.past,key(u)===key(a),key(r)===key(b)];const ok2=b.past===a.past+1&&key(u)===key(a)&&key(r)===key(b);
   /* the stored inputs: the screen wall is kept, and the dialog opens on the real size */
   await pick(pg,id);await ev(pg,()=>document.querySelector('#p-sel [data-act="tpledit"]').click());await w(pg,300);const dl=await ev(pg,()=>({sum:document.querySelector('#tpl-sum').textContent,size:!!document.querySelector('#tpl-body [data-tf=size]')}));await ev(pg,()=>{document.querySelector('#tpl-modal').hidden=true});
   d.tpl=[a.tpl,b.tpl];const ok3=b.tpl.code==='CONF'&&b.tpl.p.front==='n'&&JSON.stringify(b.tpl)===JSON.stringify(a.tpl)&&/Clear room size11\.0 × 7\.0 m/.test(dl.sum)&&!dl.size;
   /* growing by the corner is always allowed, and the block stays centred */
   await ev(pg,id=>window.__osp.selectIds([id]),id);await w(pg,200);await corner(pg,[b.pts[2][0],7150],[12550,8150]);const g=await snap(pg,id),G=uCheck(g);d.grow=[g.iw,g.ih,same(b,g,true)];
   const ok4=Math.abs(g.iw-12400)<=1&&Math.abs(g.ih-8000)<=1&&!same(b,g,true).length&&G.lined&&G.onWall&&G.benchOk&&Math.abs(G.bn.w-g.iw)<=1&&clean(g);
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-conf-resize-details',name:'Conference room resize by Details: typing the Width of the 80 sqm room (11.4 to 11.0 m clear) or growing it to 12.4 x 8.0 m moves the kit the same way as a corner drag, as one undo step each; typing a size smaller than the kit allows stops at the limit with a plain message, nothing overlaps and nothing is outside; a corner dragged far inside stops the same way; the one-table 40 sqm room pulled narrower and shorter keeps its table, chairs and display',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:180000,
 run:async(pg)=>{const d={};try{let id=await fresh(pg,preset(80));const a=await snap(pg,id);await pick(pg,id);await setF(pg,'rw','11150');await w(pg,300);const b=await snap(pg,id),U=uCheck(b);
   d.w=[b.iw,same(a,b,true),b.past-a.past];const ok1=b.iw===11000&&b.ih===7000&&!same(a,b,true).length&&U.lined&&U.onWall&&U.benchOk&&U.bn.w===11000&&clean(b)&&b.past===a.past+1&&JSON.stringify(b.seats)==='[19,18,37]';
   await pick(pg,id);await setF(pg,'rw','12550');await w(pg,250);await pick(pg,id);await setF(pg,'rd','8150');await w(pg,300);const g=await snap(pg,id),G=uCheck(g);d.g=[g.iw,g.ih,same(b,g,true)];
   const ok2=g.iw===12400&&g.ih===8000&&!same(b,g,true).length&&G.lined&&G.onWall&&G.benchOk&&G.bn.w===12400&&clean(g)&&g.past===b.past+2;
   /* smaller than the kit allows: it stops, says why, and nothing overlaps */
   id=await fresh(pg,preset(80));const m=await ev(pg,id=>window.__osp.confRsMin(id),id),s0=await snap(pg,id);await pick(pg,id);await setF(pg,'rw','6000');await w(pg,300);const t1=await toastText(pg),s1=await snap(pg,id);
   await pick(pg,id);await setF(pg,'rd','3000');await w(pg,300);const t2=await toastText(pg),s2=await snap(pg,id),shown=await ev(pg,()=>document.querySelector('#p-sel [data-f="rw"]').value);
   d.lim=[m,s1.iw,s2.ih,t1,t2,shown,s2.clash,s2.out];const ok3=m.w===9708&&m.d===5200&&s1.iw===m.w&&s1.ih===7000&&clean(s1)&&/^The room stops here: the furniture would touch .* The fit-out keeps its size\. Move or delete pieces to make the room smaller\.$/.test(t1)&&/^The room stops here: /.test(t2)&&s2.ih<7000&&s2.ih>=4000&&clean(s2)&&!same(s0,s2,true).length&&shown===String(s2.pts[2][0]-s2.pts[0][0]);
   /* a corner dragged far inside the room stops the same way */
   id=await fresh(pg,preset(60));const c0=await snap(pg,id),m6=await ev(pg,id=>window.__osp.confRsMin(id),id);await corner(pg,[10150,6150],[3000,2000],24);const c1=await snap(pg,id),t3=await toastText(pg),C=uCheck(c1);
   d.drag=[m6,c1.iw,c1.ih,t3,c1.clash,c1.out,same(c0,c1,true)];const ok4=c1.iw<c0.iw&&c1.ih<c0.ih&&c1.iw>=m6.w-1&&c1.ih>=m6.d-1&&c1.iw<=m6.w+60&&clean(c1)&&!same(c0,c1,true).length&&C.lined&&C.onWall&&C.benchOk&&/^The room stops here: /.test(t3)&&c1.pts[0][0]===0&&c1.pts[0][1]===0;
   /* one table: the 40 sqm room, narrower and shorter */
   id=await fresh(pg,preset(40));const o0=await snap(pg,id);await corner(pg,[5150,8150],[4650,7650]);const o1=await snap(pg,id),tv0=o0.K.find(k=>k.shape==='tv'&&k.w>1000),tv1=o1.K.find(k=>k.shape==='tv'&&k.w>1000);
   d.one=[o1.iw,o1.ih,same(o0,o1,false)];const ok5=Math.abs(o1.iw-4500)<=1&&Math.abs(o1.ih-7500)<=1&&!same(o0,o1,false).length&&clean(o1)&&Math.abs((tv1.x-o1.cx)-(tv0.x-o0.cx))<=1&&Math.abs((tv1.y-o1.in[1])-(tv0.y-o0.in[1]))<=1&&o1.K.filter(k=>k.shape==='chair').length===16;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4,ok5];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-conf-resize-door',name:'Conference room resize with a door, and rooms without a fit-out: a fitted-out room with a hand-added door in its back wall, pulled narrower by a corner, keeps the kit clear of the door\'s swing with the door carried along its wall as before, the booking panel and control panel going with the door, and the bench still stopping short of it. A room with no conference fit-out behaves as before: a dragged corner or a typed Width leaves its furniture where it is. Moving the fitted-out room carries its kit, and so does turning it; a fit-out after the turn keeps the screens on the wall they are on',
 open:{sample:false,viewport:{width:1400,height:900}},timeout:180000,
 run:async(pg)=>{const d={};try{let id=await fresh(pg,preset(60));await ev(pg,id=>{const o=window.__osp;const r=o.aiRun([{do:'door',x:9475,y:6150,rotation:0}]);if(r.err.length)throw new Error(r.err.join());const f=o.confFit(id,{seats:24});if(f.err)throw new Error(f.err);o.selectIds([id])},id);await w(pg,300);
   const a=await snap(pg,id);await corner(pg,[10150,6150],[9650,6150]);const b=await snap(pg,id),U=uCheck(b),rel=(s,c)=>{const k=s.K.find(x=>x.code===c);return k?Math.round(k.x-s.doors[0].x):null};
   d.door=[a.doors,b.doors,b.iw,same(a,b,true),b.door,b.clash,b.out,[rel(a,'RBP'),rel(b,'RBP'),rel(a,'TCP'),rel(b,'TCP')],U.bn&&[U.bn.x,U.bn.w]];
   const ok1=a.doors.length===1&&clean(a)&&Math.abs(b.iw-9500)<=1&&!same(a,b,true).length&&clean(b)&&b.doors.length===1&&Math.abs(b.doors[0].x-a.doors[0].x*b.pts[2][0]/10150)<=2&&Math.abs(b.doors[0].y-6150)<=1&&Math.abs(rel(b,'RBP')-rel(a,'RBP'))<=2&&Math.abs(rel(b,'TCP')-rel(a,'TCP'))<=2
     &&U.lined&&U.onWall&&U.benchOk&&U.bn.x+U.bn.w/2<=b.doors[0].x-450&&Math.abs((b.in[2]-(U.bn.x+U.bn.w/2))-(a.in[2]-(a.K.find(k=>k.carp==='bench').x+a.K.find(k=>k.carp==='bench').w/2)))<=1;
   /* a room with no fit-out: as before */
   const pid=await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());const r=o.aiRun([{do:'room',name:'Plain',x:0,y:0,w:6000,h:4000},{do:'place',code:'MT2412',x:2000,y:2000},{do:'place',code:'CH-MTG',x:2000,y:1000}]);if(r.err.length)throw new Error(r.err.join());o.fit();const id=o.S().objs.find(x=>x.t==='room').id;o.setTool('select');o.selectIds([id]);return id});await w(pg,300);
   const its=()=>ev(pg,()=>JSON.stringify(window.__osp.S().objs.filter(x=>x.t==='item').map(x=>[x.code,x.x,x.y,x.w,x.d])));const p0=await its();await corner(pg,[6000,4000],[5000,3500]);const pr1=await ev(pg,id=>window.__osp.byId(id).pts,pid),p1=await its();
   await pick(pg,pid);await setF(pg,'rw','4000');await w(pg,250);const pr2=await ev(pg,id=>window.__osp.byId(id).pts,pid),p2=await its();d.plain=[pr1,pr2,p0===p1,p1===p2];
   const ok2=Math.abs(pr1[2][0]-5000)<=150&&Math.abs(pr1[2][1]-3500)<=150&&p1===p0&&pr2[2][0]-pr2[0][0]===4000&&p2===p0;
   /* moving and turning the fitted-out room carries the kit */
   id=await fresh(pg,preset(60));const m0=await snap(pg,id);await ev(pg,()=>window.__osp.setTool('su-move'));let p=await scr(pg,5000,1000),q=await scr(pg,6000,1500);await pg.mouse.click(p[0],p[1]);await w(pg,200);await pg.mouse.move(q[0],q[1],{steps:4});await w(pg,200);await pg.mouse.click(q[0],q[1]);await w(pg,350);await ev(pg,()=>window.__osp.setTool('select'));
   const m1=await snap(pg,id),dx=m1.pts[0][0]-m0.pts[0][0],dy=m1.pts[0][1]-m0.pts[0][1];d.move=[dx,dy];const ok3=(Math.abs(dx)>500||Math.abs(dy)>200)&&m1.K.length===m0.K.length&&m0.K.every(k=>{const z=m1.K.find(x=>x.id===k.id);return z&&Math.abs(z.x-k.x-dx)<=1&&Math.abs(z.y-k.y-dy)<=1})&&clean(m1);
   await ev(pg,id=>{window.__osp.selectIds([id]);if(document.activeElement&&document.activeElement.blur)document.activeElement.blur()},id);await pg.mouse.move(700,450);await turn90(pg);await w(pg,400);const r1=await snap(pg,id),sc=r1.K.filter(k=>k.shape==='screen');
   const f=await ev(pg,id=>window.__osp.confFit(id,{seats:24}),id),r2=await snap(pg,id),sc2=r2.K.filter(k=>k.shape==='screen'),side=s=>s.every(k=>k.x<r2.cx)?'w':s.every(k=>k.x>r2.cx)?'e':'?';
   d.turn=[r1.iw,r1.ih,r1.K.length,side(sc),f.front,side(sc2),r1.clash,r1.out];const ok4=Math.abs(r1.iw-6000)<=1&&Math.abs(r1.ih-10000)<=1&&r1.K.length===m1.K.length&&clean(r1)&&sc.length===3&&side(sc)!=='?'&&f.front===side(sc)&&side(sc2)===side(sc)&&clean(r2);
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'p-conf-resize-touch',name:'Phone (iPhone 13): a corner of a fitted-out conference room dragged by touch resizes the room and carries the kit centred, with every piece at its size, nothing overlapping and nothing outside',
 open:{phone:true,sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{const id=await fresh(pg,preset(60));await w(pg,400);const a=await snap(pg,id),t=await touch(pg),h=await ev(pg,()=>document.querySelectorAll('[data-vh]').length);
   let p=null,q=null;for(const c of[[10150,6150],[10150,0],[0,6150],[0,0]]){const z=await scr(pg,c[0],c[1]);if(await ev(pg,z=>{const e=document.elementFromPoint(z[0],z[1]);return!!(e&&e.closest('[data-vh]'))},z)){p=z;q=await scr(pg,c[0]?c[0]-400:400,c[1]);d.c=c;break}}if(!p)throw new Error('no corner handle can be reached');await t.drag(p,q,14);await w(pg,500);const b=await snap(pg,id),U=uCheck(b);d.t=[h,a.iw,b.iw,b.ih,same(a,b,true),b.clash,b.out];
   const ok=h===4&&b.iw<a.iw-100&&b.iw>=8308&&Math.abs(b.ih-a.ih)<=120&&!same(a,b,true).length&&U.lined&&U.onWall&&U.benchOk&&clean(b);
   d.errs=pg.errs.slice(0,3);return{pass:ok&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
];
