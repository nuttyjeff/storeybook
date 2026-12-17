/* smoke checks: the conference room preset, its measurements and its AI commands (stage 3 of the conference room work, 16 Dec 2026).
   Each check gets its own fresh page (see the folder runner in ../smoke.mjs). Every check fails on the code before this work: there was no
   Conference room template, no fit-out button in a room's Details, no measurements and no conference_room or carpentry command. */
import {ev} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);
/* a W x H room (wall centre lines) with doors [[x,y,rotation],...] and windows [[x,y],...], made the way the AI makes them. Returns the room id */
const mk=(pg,W,H,doors,wins,name)=>ev(pg,([W,H,doors,wins,name])=>{const o=window.__osp;o.newTab(o.blankPlan());const r=o.aiRun([{do:'room',name:name||'Conf',x:0,y:0,w:W,h:H}].concat((doors||[]).map(d=>({do:'door',x:d[0],y:d[1],rotation:d[2]})),(wins||[]).map(d=>({do:'window',x:d[0],y:d[1],width:1500}))));if(r.err.length)throw new Error(r.err.join('; '));o.fit();return o.S().objs.find(x=>x.t==='room').id},[W,H,doors,wins,name]);
const fit=(pg,id,q)=>ev(pg,([id,q])=>window.__osp.confFit(id,q),[id,q||{}]);
const audit=(pg,id)=>ev(pg,id=>window.__osp.confAudit(id),id);
const kit=(pg,id)=>ev(pg,id=>window.__osp.S().objs.filter(x=>x.tp===id).map(x=>JSON.parse(JSON.stringify(x))),id);
const clean=a=>!a.out.length&&!a.door.length&&!a.clash.length;
const has=(a,re)=>Object.keys(a.codes).filter(c=>re.test(c)).reduce((s,c)=>s+a.codes[c],0);
const pick=async(pg,id)=>{await ev(pg,id=>{const o=window.__osp;o.setTool('select');o.selectIds([id]);if(!o.P().insp)document.querySelector('#t-insp').click();o.showTab('sel')},id);await w(pg,300)};
const setT=(pg,k,v)=>ev(pg,([k,v])=>{const e=document.querySelector(`#tpl-body [data-tf="${k}"]`);if(!e)throw new Error('no dialog field '+k);e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))},[k,v]);
const JUDGE=/too |adequate|pass|fail|recommend|should|good|poor|within|exceed|minimum|maximum|compl|warning/i;
export const checks=[
{id:'s-conf-preset',name:'Conference room: a 12 m x 9 m room is fitted out from its Details (Fit out as conference room): tables with a chair for every seat, a display on a short wall with soundbar and camera, a back bench, a low cabinet, acoustic panels, ceiling speakers and microphone, table kit, panels by the door, a whiteboard; nothing overlaps, crosses the door or is outside the room. The options (12 seats, projector) change it; the template also places a new fitted-out room',
 open:{sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{const id=await mk(pg,12000,9000,[[11000,9000,0]]);await pick(pg,id);
   const btn=await ev(pg,()=>{const b=document.querySelector('#p-sel [data-act="conffit"]');return b?b.textContent.trim():null});await pg.click('#p-sel [data-act="conffit"]');await w(pg,300);
   d.dlg=await ev(pg,()=>({open:!document.querySelector('#tpl-modal').hidden,title:document.querySelector('#tpl-title').textContent,fields:[...document.querySelectorAll('#tpl-body [data-tf]')].map(e=>e.dataset.tf),go:document.querySelector('#tpl-body [data-tp=go]').textContent.trim(),seats:document.querySelector('#tpl-body [data-tf=seats]').value,seatsType:document.querySelector('#tpl-body [data-tf=seats]').type,note:document.querySelector('#tpl-body [data-tf=seats]').parentElement.textContent,sum:document.querySelector('#tpl-sum').textContent}));
   const ok1=/^Fit out as conference room/.test(btn||'')&&d.dlg.open&&d.dlg.title==='Conference room'&&d.dlg.fields.join()==='seats,disp,bench,acou'&&d.dlg.go==='Fit out room'&&d.dlg.seats==='Auto'&&d.dlg.seatsType==='text'&&/Auto = worked out from the room size/.test(d.dlg.note)&&!/out of range/i.test(d.dlg.sum)&&/24 \(worked out from the room size\)/.test(d.dlg.sum);
   await pg.click('#tpl-body [data-tp=go]');await w(pg,400);const a=d.a=await audit(pg,id),K=await kit(pg,id);
   const tv=K.find(x=>x.shape==='tv'&&x.w>1000),bench=K.find(x=>x.carp==='bench'),chairs=K.filter(x=>x.shape==='chair'),tabs=K.filter(x=>x.cat==='Meeting');
   /* the display is on the west wall face, the bench on the east wall, the chairs all round the tables and none inside one */
   const tb={x0:Math.min(...tabs.map(t=>t.x-t.w/2)),x1:Math.max(...tabs.map(t=>t.x+t.w/2)),y0:tabs[0].y-tabs[0].d/2,y1:tabs[0].y+tabs[0].d/2};
   const ok2=clean(a)&&a.tpl&&a.tpl.code==='CONF'&&tabs.length===2&&chairs.length===24&&chairs.every(c=>c.x<tb.x0-40||c.x>tb.x1+40||c.y<tb.y0-40||c.y>tb.y1+40)&&!!tv&&tv.mount==='wall'&&tv.z===1000&&Math.abs(tv.x-(a.in[0]+tv.d/2+5))<=2&&Math.abs(tv.y-4500)<=2
     &&!!bench&&bench.back===true&&Math.abs(bench.x-(a.in[2]-bench.d/2))<=2&&has(a,/^CARP-LOW$/)===1&&has(a,/^SBAR$/)===1&&has(a,/^CAM-C$/)===1&&has(a,/^AWP/)>=2&&has(a,/^ACP/)>=2&&has(a,/^SPK$/)>=4&&has(a,/^MIC-C$/)===1&&has(a,/^MIC-T$/)>=2&&has(a,/^TCB$/)===2&&has(a,/^TCP$/)===1&&has(a,/^RBP$/)===1&&has(a,/^WBW/)===1;
   /* change the inputs: 12 seats, projector, no bench, no acoustic panels */
   await pick(pg,id);await pg.click('#p-sel [data-act="tpledit"]');await w(pg,300);await setT(pg,'seats','12');await setT(pg,'disp','projector');await setT(pg,'bench','no');await setT(pg,'acou','no');await w(pg,150);await pg.click('#tpl-body [data-tp=go]');await w(pg,250);await pg.click('#tpl-body [data-tp=yes]');await w(pg,400);
   const b=d.b=await audit(pg,id),K2=await kit(pg,id),pj=K2.find(x=>x.code==='PRJ-C');
   const ok3=clean(b)&&has(b,/^CH-MTG$/)===12&&has(b,/^SCRW/)===1&&!!pj&&pj.mount==='ceiling'&&has(b,/^DSP/)===0&&has(b,/^CARP-BENCH$/)===0&&has(b,/^AWP|^ACP/)===0&&b.tpl.p.seats===12&&b.tpl.p.disp==='projector';
   /* the template places a new room, fitted out, with a door */
   await ev(pg,()=>window.__osp.tplOpen('CONF'));await w(pg,300);d.f2=await ev(pg,()=>[...document.querySelectorAll('#tpl-body [data-tf]')].map(e=>e.dataset.tf).join());await setT(pg,'w','8000');await setT(pg,'h','5000');await w(pg,100);await pg.click('#tpl-body [data-tp=go]');await w(pg,500);
   const id2=await ev(pg,id=>{const r=window.__osp.S().objs.filter(x=>x.t==='room'&&x.id!==id);return r.length===1?r[0].id:null},id),c=d.c=id2?await audit(pg,id2):null;
   const ok4=d.f2==='w,h,seats,disp,bench,acou'&&!!c&&clean(c)&&c.ops===1&&has(c,/^MT/)>=1&&has(c,/^CH-MTG$/)>=8&&has(c,/^DSP/)===1&&Math.abs((c.in[2]-c.in[0])-8000)<=1&&Math.abs((c.in[3]-c.in[1])-5000)<=1;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-conf-small',name:'Conference room: a 4 m x 3 m room gets a reduced kit (a small table, a few chairs, a display; no bench, no low cabinet, no whiteboard), nothing crowded or outside; a 5 m x 4 m room gets more; a 2.2 m room is refused in plain words and nothing is placed',
 open:{sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{let id=await mk(pg,4000,3000,[[3000,3000,0]]);d.f=await fit(pg,id,{});const a=d.a=await audit(pg,id);
   const ok1=!d.f.err&&clean(a)&&has(a,/^MT/)===1&&has(a,/^CH-MTG$/)>=3&&has(a,/^CH-MTG$/)<=6&&has(a,/^DSP55$/)===1&&has(a,/^CARP/)===0&&has(a,/^WBW/)===0&&a.n<=20&&/Left out: back bench/.test(d.f.notes.join(' '));
   id=await mk(pg,5000,4000,[[4000,4000,0]]);d.f5=await fit(pg,id,{});const b=d.b=await audit(pg,id);const ok2=!d.f5.err&&clean(b)&&has(b,/^MT2412$/)===1&&has(b,/^CH-MTG$/)>=6&&b.n>a.n;
   id=await mk(pg,2200,2200,[]);d.f2=await fit(pg,id,{});const c=await audit(pg,id);d.toast=await ev(pg,()=>document.querySelector('#toast').textContent);
   const ok3=/too small for a meeting table/.test(d.f2.err||'')&&c.n===0&&!c.tpl&&/too small/.test(d.toast);
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-conf-door',name:'Conference room: with doors and windows on any wall, nothing is placed across a door (its swing space stays clear) or a window, nothing overlaps and everything stays inside; the display goes to the short wall away from the door; furniture already in the room is not covered',
 open:{sample:false},timeout:180000,
 run:async(pg)=>{const d={bad:[]};try{const cases=[[[[0,3000,90]],[[9000,3000]]],[[[9000,1500,90]],[[4000,0],[4500,6000]]],[[[2000,0,0]],[[0,3000]]],[[[4500,6000,0]],[]],[[[4500,0,0],[0,3000,90]],[[9000,3000]]],[[[8000,6000,0],[1000,6000,0]],[[4500,0]]],[[[9000,5000,90]],[[0,1500],[0,4500]]]];
   let n=0;for(const[doors,wins]of cases){const id=await mk(pg,9000,6000,doors,wins);for(const q of[{},{disp:'projector',seats:8}]){const f=await fit(pg,id,q),a=await audit(pg,id);n++;if(f.err||!clean(a)||a.ops!==doors.length+wins.length||has(a,/^MT/)<1||has(a,/^CH-MTG$/)<4)d.bad.push({doors,wins,q,err:f.err,out:a.out,door:a.door,clash:a.clash,ops:a.ops})}}
   d.n=n;const ok1=n===14&&!d.bad.length;
   /* a door in the west wall: the display goes to the east wall */
   let id=await mk(pg,9000,6000,[[0,3000,90]],[]);await fit(pg,id,{});let K=await kit(pg,id);const tv=K.find(x=>x.shape==='tv'&&x.w>1000);d.tv=tv&&[tv.x,tv.y,tv.r];const ok2=!!tv&&tv.x>8800;
   /* a cabinet already standing where the table goes: the fit-out is refused and says why */
   id=await mk(pg,9000,6000,[[8000,6000,0]],[]);await ev(pg,()=>window.__osp.aiRun([{do:'place',code:'CR1645',x:4500,y:3000}]));d.f=await fit(pg,id,{});const ok3=/Furniture already in the room/.test(d.f.err||'')&&(await audit(pg,id)).n===0;
   /* one standing against the back wall: the kit goes round it */
   id=await mk(pg,9000,6000,[[1000,6000,0]],[]);await ev(pg,()=>window.__osp.aiRun([{do:'place',code:'CR1645',x:8650,y:3000,rotation:90}]));d.f4=await fit(pg,id,{});const a4=await audit(pg,id);d.a4=a4;const ok4=!d.f4.err&&clean(a4)&&(await ev(pg,()=>{const o=window.__osp;o.computeClash();return[...o.clashCache().bad].length}))===0;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-conf-undo',name:'Conference room: one undo takes the whole fit-out away and redo brings it back; fitting out twice replaces the first fit-out and does not stack; the placed things are ordinary items that move and delete on their own',
 open:{sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{const id=await mk(pg,12000,9000,[[11000,9000,0]]),n0=await ev(pg,()=>window.__osp.S().objs.length);
   await fit(pg,id,{});const a=await audit(pg,id);await ev(pg,()=>window.__osp.undo());await w(pg,200);const u=await audit(pg,id),n1=await ev(pg,()=>window.__osp.S().objs.length);
   const ok1=a.n>40&&u.n===0&&!u.tpl&&n1===n0;await ev(pg,()=>window.__osp.redo());await w(pg,200);const r=await audit(pg,id);const ok2=r.n===a.n&&r.tpl&&r.tpl.code==='CONF';
   await fit(pg,id,{});const b=await audit(pg,id);await fit(pg,id,{});const c=await audit(pg,id);d.n=[a.n,b.n,c.n];const ok3=b.n===a.n&&c.n===a.n&&JSON.stringify(c.codes)===JSON.stringify(a.codes)&&clean(c)&&(await ev(pg,()=>window.__osp.S().objs.length))===n0+a.n;
   /* an ordinary item: a chair deletes on its own, and the next fit-out puts the full kit back */
   await ev(pg,id=>{const o=window.__osp,c=o.S().objs.find(x=>x.tp===id&&x.shape==='chair');o.setTool('select');o.selectIds([c.id])},id);await w(pg,150);await pg.keyboard.press('Delete');await w(pg,200);const e=await audit(pg,id);
   d.det=await ev(pg,()=>!!document.querySelector('#p-sel'));await fit(pg,id,{});const f=await audit(pg,id);const ok4=e.n===a.n-1&&f.n===a.n;
   /* through the dialog, a second fit-out warns first: Cancel changes nothing, Replace the fit-out resets a moved chair, does not stack, and is one undo step */
   const chair=await ev(pg,id=>{const o=window.__osp,c=o.S().objs.find(x=>x.tp===id&&x.shape==='chair');c.x+=70;return{id:c.id,x:c.x}},id);const snap=()=>ev(pg,id=>{const o=window.__osp;return{n:o.S().objs.filter(x=>x.tp===id).length,all:o.S().objs.length,past:o.past(),key:o.S().objs.filter(x=>x.tp===id).map(x=>x.id+':'+x.x+':'+x.y).join()}},id);
   const s0=await snap();await pick(pg,id);await pg.click('#p-sel [data-act="tpledit"]');await w(pg,300);await pg.click('#tpl-body [data-tp=go]');await w(pg,300);
   d.warn=await ev(pg,()=>{const p=document.querySelector('#tpl-warn'),m=document.querySelector('#tpl-modal');return{open:!m.hidden,text:p?p.textContent:null,btns:[...document.querySelectorAll('#tpl-body button')].map(b=>b.textContent.trim())}});const s1=await snap();
   await pg.click('#tpl-body [data-tp=close]');await w(pg,250);const s2=await snap(),shut=await ev(pg,()=>document.querySelector('#tpl-modal').hidden);
   const ok5=d.warn.open&&/already has a conference room fit-out/.test(d.warn.text||'')&&/moved or edited/.test(d.warn.text)&&/deleted come back/.test(d.warn.text)&&d.warn.btns.join('|')==='Replace the fit-out|Cancel'&&JSON.stringify(s1)===JSON.stringify(s0)&&JSON.stringify(s2)===JSON.stringify(s0)&&shut;
   await pick(pg,id);await pg.click('#p-sel [data-act="tpledit"]');await w(pg,300);await pg.click('#tpl-body [data-tp=go]');await w(pg,300);await pg.click('#tpl-body [data-tp=yes]');await w(pg,400);const s3=await snap(),moved=await ev(pg,c=>!!window.__osp.byId(c.id),chair);
   await ev(pg,()=>window.__osp.undo());await w(pg,200);const s4=await snap();d.s=[s0.n,s3.n,s3.past-s0.past,s4.key===s0.key];
   const ok6=s3.n===s0.n&&s3.all===s0.all&&!moved&&s3.past===s0.past+1&&s4.key===s0.key&&(await ev(pg,()=>document.querySelector('#tpl-modal').hidden));
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4,ok5,ok6];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-conf-outside',name:'Conference room: the room booking panel goes outside, on the corridor face of the wall beside the door, at its library height, facing away from the room, clear of the door opening; it is part of the fit-out (counted, removed by undo and on refit) and is not an overlap; wall seating keeps it on the outer face; something standing there sends it to the other side of the door, and with both sides taken or no door it is left out and the dialog says so; the touch control panel stays inside',
 open:{sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{let id=await mk(pg,9000,6000,[[6000,6000,0]]);const n0=await ev(pg,()=>window.__osp.S().objs.length);d.f=await fit(pg,id,{});const a=d.a=await audit(pg,id),r=a.rbp,t=a.t,K=await kit(pg,id),tcp=K.find(x=>x.code==='TCP');
   const side=820,ok1=!!r&&!r.inRoom&&r.mount==='wall'&&r.z===1300&&r.r===0&&Math.abs(r.y-(6000+t/2+r.d/2+5))<=2&&Math.abs(Math.abs(r.x-6000)-side)<=2&&Math.abs(r.x-6000)-r.w/2>=450+99&&clean(a)&&has(a,/^RBP$/)===1&&a.n===d.f.n
     &&Math.abs(r.reseat[1]-r.y)<=2&&Math.abs(r.reseat[0]-r.x)<=60&&r.reseat[2]===r.r&&!!tcp&&tcp.y<6000-t/2&&tcp.y>5800&&(await ev(pg,()=>{const o=window.__osp;o.computeClash();return[...o.clashCache().bad].length}))===0;
   await ev(pg,()=>window.__osp.undo());await w(pg,200);const ok2=(await ev(pg,()=>window.__osp.S().objs.length))===n0&&(await ev(pg,()=>window.__osp.S().objs.filter(x=>x.code==='RBP').length))===0;
   await fit(pg,id,{});await fit(pg,id,{seats:8});const ok3=(await ev(pg,()=>window.__osp.S().objs.filter(x=>x.code==='RBP').length))===1;
   /* a cabinet standing against the outer face where the panel went: it goes to the other side of the door. One on each side: left out */
   const y=6000+t/2+25+225;id=await mk(pg,9000,6000,[[6000,6000,0]]);await ev(pg,([x,y])=>window.__osp.aiRun([{do:'place',code:'CR1645',x,y}]),[r.x>6000?6820:5180,y]);await fit(pg,id,{});const b=await audit(pg,id);d.b=b.rbp&&[b.rbp.x,b.rbp.y];
   const ok4=!!b.rbp&&Math.abs(b.rbp.x-(12000-r.x))<=2&&Math.abs(b.rbp.y-r.y)<=2&&b.clash.length===0;
   id=await mk(pg,9000,6000,[[6000,6000,0]]);await ev(pg,y=>window.__osp.aiRun([{do:'place',code:'CR1645',x:6820,y},{do:'place',code:'CR1645',x:5180,y}]),y);d.f5=await fit(pg,id,{});const c=await audit(pg,id);
   const ok5=!c.rbp&&has(c,/^TCP$/)===1&&/room booking panel \(no clear stretch of wall outside, beside the door\)/.test(d.f5.notes.join(' '));
   /* no door: no booking panel, and the dialog says so before anything is placed */
   id=await mk(pg,9000,6000,[]);await pick(pg,id);await pg.click('#p-sel [data-act="conffit"]');await w(pg,300);d.sum=await ev(pg,()=>document.querySelector('#tpl-sum').textContent);await pg.click('#tpl-body [data-tp=go]');await w(pg,400);const e=await audit(pg,id);
   const ok6=/Left out:[^.]*room booking panel \(the room has no door to put it beside\)/.test(d.sum)&&!e.rbp&&has(e,/^RBP$/)===0&&has(e,/^TCP$/)===1&&clean(e)&&e.n>20;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4,ok5,ok6];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-conf-measure',name:'Conference room measurements: a room with a display shows, in its Details, the display width, height and diagonal, the distance to the nearest and farthest seat, that distance over the display height, seats, speakers and ceiling speaker spacing, acoustic panel areas and their share of wall and ceiling. Each number matches the geometry; there is no judgement word and no colour; with no display nothing is shown',
 open:{sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{const id=await mk(pg,12000,9000,[[11000,9000,0]]);await pick(pg,id);const none=await ev(pg,()=>!!document.querySelector('#conf-meas'));
   await fit(pg,id,{});await pick(pg,id);const K=await kit(pg,id),tv=K.find(x=>x.shape==='tv'&&x.w>1000),ch=K.filter(x=>x.shape==='chair'),ds=ch.map(c=>Math.hypot(c.x-tv.x,c.y-tv.y)),sp=K.filter(x=>x.code==='SPK'),wp=K.filter(x=>x.shape==='apan'),cp=K.filter(x=>x.shape==='acp');
   const nn=sp.map(a=>Math.min(...sp.filter(b=>b!==a).map(b=>Math.hypot(a.x-b.x,a.y-b.y)))),ceil=await ev(pg,()=>window.__osp.confCeil());
   const f=v=>Math.round(v).toLocaleString('en-SG'),wallP=wp.reduce((s,o)=>s+o.w*o.h,0)/1e6,ceilP=cp.reduce((s,o)=>s+o.w*o.d,0)/1e6,wallA=42000*ceil/1e6;
   const want={'Display width':f(tv.w)+' mm','Display height':f(tv.h)+' mm','Display diagonal':`${f(Math.hypot(tv.w,tv.h))} mm (${(Math.hypot(tv.w,tv.h)/25.4).toFixed(0)} in)`,'Seats (chairs)':String(ch.length),'Display to nearest seat':f(Math.min(...ds))+' mm','Display to farthest seat':f(Math.max(...ds))+' mm','Farthest seat distance ÷ display height':(Math.max(...ds)/tv.h).toFixed(1),
     'Speakers':`${sp.length+1} (${sp.length} in the ceiling)`,'Ceiling speaker spacing':Math.abs(Math.max(...nn)-Math.min(...nn))<1?f(nn[0])+' mm':`${f(Math.min(...nn))} to ${f(Math.max(...nn))} mm`,'Acoustic wall panels':`${wallP.toFixed(2)} m² (${(wallP/wallA*100).toFixed(1)} % of ${wallA.toFixed(1)} m² of wall)`,'Acoustic ceiling panels':`${ceilP.toFixed(2)} m² (${(ceilP/108*100).toFixed(1)} % of 108.0 m² of ceiling)`};
   d.got=await ev(pg,()=>{const dl=document.querySelector('#conf-meas');if(!dl)return null;const o={},dt=[...dl.querySelectorAll('dt')],dd=[...dl.querySelectorAll('dd')];dt.forEach((t,i)=>o[t.textContent]=dd[i].textContent);const nm=dl.previousElementSibling,sec=nm.previousElementSibling,note=dl.nextElementSibling;return{o,name:nm.textContent,head:sec.textContent,note:note.textContent,html:sec.outerHTML+nm.outerHTML+dl.outerHTML+note.outerHTML}});
   d.diff=d.got?Object.keys(want).filter(k=>d.got.o[k]!==want[k]).map(k=>`${k}: ${d.got.o[k]} / ${want[k]}`):['no section'];
   const ok1=!none&&!!d.got&&!d.diff.length&&ch.length===24&&sp.length>=4&&wallP>0&&ceilP>0&&ceil>2000&&d.got.name==='Wall display 86 inch'&&d.got.head==='Conference room measurements';
   const text=d.got?d.got.head+' '+Object.entries(d.got.o).flat().join(' ')+' '+d.got.note:'';d.judge=(JUDGE.exec(text)||[])[0]||null;const ok2=!!d.got&&!d.judge&&/measurements only/.test(d.got.note)&&!/danger|color|warn/i.test(d.got.html);if(d.got)delete d.got.html;
   /* with the display gone the section is gone */
   await ev(pg,id=>{const o=window.__osp,S=o.S();const i=S.objs.findIndex(x=>x.tp===id&&x.shape==='tv'&&x.w>1000);S.objs.splice(i,1)},id);await pick(pg,id);const ok3=!(await ev(pg,()=>!!document.querySelector('#conf-meas')))&&(await ev(pg,id=>window.__osp.confMeasure(id),id))===null;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'s-conf-ai',name:'AI commands (no AI call): conference_room fits out a named room with the same result as the preset, and draws the room itself from x, y, w, h; carpentry draws a run on a wall face; place seats a wall display on the nearest wall face at its library height or a given height, and hangs a ceiling item; bad input is reported, not thrown; the rules text names the commands',
 open:{sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{const q={seats:12,disp:'projector',bench:'yes',acou:'yes'};let id=await mk(pg,10000,7000,[[9000,7000,0]],[],'Board');await fit(pg,id,q);const a=await audit(pg,id);
   id=await mk(pg,10000,7000,[[9000,7000,0]],[],'Board');d.r=await ev(pg,()=>window.__osp.aiRun([{do:'conference_room',room:'Board',seats:12,screen:'projector',bench:true,acoustic:true}]));const b=d.b=await audit(pg,id);
   const ok1=!d.r.err.length&&/conference room Board: 12 seats/.test(d.r.log.join())&&JSON.stringify(b.codes)===JSON.stringify(a.codes)&&clean(b)&&has(b,/^CH-MTG$/)===12&&has(b,/^SCRW/)===1&&has(b,/^PRJ-C$/)===1&&has(b,/^CARP-BENCH$/)===1&&b.tpl.code==='CONF';
   /* asked for twice: still one kit. No bench, no panels: left out. Then undo takes the AI's work away */
   d.r2=await ev(pg,()=>window.__osp.aiRun([{do:'conference_room',room:'Board',seats:8,bench:false,acoustic:false}]));const c=await audit(pg,id);const ok2=!d.r.info.some(x=>/replaced without asking/.test(x))&&d.r2.info.some(x=>/Conference room "Board": it already had a fit-out, which was replaced without asking/.test(x))&&!d.r2.err.length&&has(c,/^CH-MTG$/)===8&&has(c,/^DSP/)===1&&has(c,/^SCRW|^CARP-BENCH$|^AWP|^ACP/)===0&&clean(c);
   /* the room drawn by the command, the door given first */
   d.r3=await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());return o.aiRun([{do:'door',x:20000,y:1000,rotation:90},{do:'conference_room',name:'Town hall',x:20000,y:0,w:9000,h:6000,seats:10},{do:'conference_room',room:'nowhere'},{do:'conference_room'},{do:'conference_room',name:'Tiny',x:40000,y:0,w:2000,h:2000}])});
   const id3=await ev(pg,()=>{const r=window.__osp.S().objs.find(x=>x.t==='room'&&x.name==='Town hall');return r&&r.id}),e=id3?await audit(pg,id3):null;d.e=e;
   const ok3=!!e&&clean(e)&&e.ops===1&&has(e,/^CH-MTG$/)===10&&d.r3.err.length===3&&/no room nowhere/.test(d.r3.err[0])&&/needs "room", or x, y, w, h/.test(d.r3.err[1])&&/too small/.test(d.r3.err[2]);
   /* carpentry and wall and ceiling items by command */
   d.r4=await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());return o.aiRun([{do:'room',name:'R',x:0,y:0,w:8000,h:5000},{do:'carpentry',type:'low',pts:[[1000,0],[4000,0]]},{do:'carpentry',type:'bench',pts:[[8000,1000],[8000,4000]]},{do:'place',code:'DSP65',x:300,y:2500},{do:'place',code:'DSP55',x:6000,y:4700,height:1400},{do:'place',code:'PRJ-C',x:4000,y:2500},{do:'carpentry',type:'sofa',pts:[[0,0],[1000,0]]},{do:'carpentry',type:'low',pts:[[0,0]]}])});
   const L=await ev(pg,()=>window.__osp.S().objs.filter(x=>x.t==='item').map(x=>JSON.parse(JSON.stringify(x)))),t=await ev(pg,()=>+window.__osp.P().wall||150),low=L.find(x=>x.carp==='low'),bn=L.find(x=>x.carp==='bench'),t65=L.find(x=>x.code==='DSP65'),t55=L.find(x=>x.code==='DSP55'),pj=L.find(x=>x.code==='PRJ-C');d.L=[low&&[low.x,low.y,low.w,low.r],bn&&[bn.x,bn.y,bn.w,bn.r],t65&&[t65.x,t65.y,t65.r,t65.z],t55&&[t55.x,t55.y,t55.r,t55.z],pj&&[pj.mount,pj.x,pj.y]];
   const ok4=d.r4.err.length===2&&/type must be/.test(d.r4.err[0])&&/2\+ points/.test(d.r4.err[1])&&!!low&&Math.abs(low.w-3000)<=2&&Math.abs(low.y-(t/2+low.d/2))<=2&&low.r===0&&!!bn&&Math.abs(bn.x-(8000-t/2-bn.d/2))<=2&&Math.abs(bn.w-3000)<=2
     &&!!t65&&t65.mount==='wall'&&Math.abs(t65.x-(t/2+t65.d/2+5))<=2&&Math.abs(t65.y-2500)<=50&&t65.z===1000&&!!t55&&Math.abs(t55.y-(5000-t/2-t55.d/2-5))<=2&&t55.z===1400&&!!pj&&pj.mount==='ceiling'&&pj.x===4000;
   d.rules=await ev(pg,()=>{const s=window.__osp.aiSystem?window.__osp.aiSystem():'';return{len:s.length,conf:/"do":"conference_room"/.test(s),carp:/"do":"carpentry"/.test(s)}});const ok5=d.rules.conf&&d.rules.carp;
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4,ok5];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
{id:'p-conf-phone',name:'Phone (iPhone 13): the Fit out as conference room button, the options dialog (seats, screen, back bench, acoustic panels, Fit out room) and the measurements in the room\'s Details all fit the screen width and can be reached; the fit-out works by touch',
 open:{phone:true,sample:false},timeout:120000,
 run:async(pg)=>{const d={};try{const id=await mk(pg,9000,6000,[[8000,6000,0]]);await pick(pg,id);
   const inView=sel=>ev(pg,sel=>{const vw=innerWidth,bad=[];sel.forEach(s=>{const e=document.querySelector(s);if(!e){bad.push(s+' missing');return}e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();if(r.width<30||r.left<-0.5||r.right>vw+0.5||r.bottom>innerHeight+0.5||r.top<-0.5)bad.push(s+' '+Math.round(r.left)+'..'+Math.round(r.right)+' of '+vw)});return bad},sel);
   d.b1=await inView(['#p-sel [data-act="conffit"]']);await pg.tap('#p-sel [data-act="conffit"]');await w(pg,400);
   d.b2=await inView(['#tpl-body [data-tf="seats"]','#tpl-body [data-tf="disp"]','#tpl-body [data-tf="bench"]','#tpl-body [data-tf="acou"]','#tpl-body [data-tp="go"]']);
   d.m=await ev(pg,()=>{const m=document.querySelector('#tpl-modal .keys-card')||document.querySelector('#tpl-modal').firstElementChild,r=m.getBoundingClientRect(),b=document.querySelector('#tpl-body');return{l:Math.round(r.left),r:Math.round(r.right),vw:innerWidth,sw:b.scrollWidth,cw:b.clientWidth}});
   d.auto=await ev(pg,()=>{const i=document.querySelector('#tpl-body [data-tf=seats]'),r=i.getBoundingClientRect();return{v:i.value,w:Math.round(r.width),fits:i.scrollWidth<=i.clientWidth+1}});
   const ok1=d.auto.v==='Auto'&&d.auto.w>=60&&d.auto.fits&&!d.b1.length&&!d.b2.length&&d.m.l>=0&&d.m.r<=d.m.vw&&d.m.sw<=d.m.cw+1;
   await setT(pg,'seats','8');await ev(pg,()=>document.querySelector('#tpl-body [data-tp="go"]').scrollIntoView({block:'center'}));await pg.tap('#tpl-body [data-tp="go"]');await w(pg,500);const a=d.a=await audit(pg,id);const ok2=clean(a)&&has(a,/^CH-MTG$/)===8&&has(a,/^DSP/)===1;
   await pick(pg,id);d.f=await ev(pg,()=>{const dl=document.querySelector('#conf-meas');if(!dl)return null;dl.scrollIntoView({block:'center'});const vw=innerWidth,bad=[];[...dl.querySelectorAll('dt,dd')].forEach(e=>{const r=e.getBoundingClientRect();if(r.left<-0.5||r.right>vw+0.5||e.scrollWidth>e.clientWidth+1)bad.push(e.textContent.slice(0,30))});const p=document.querySelector('#p-sel');return{bad,disp:!!document.querySelector('#conf-disp'),rows:dl.querySelectorAll('dt').length,sw:p.scrollWidth,cw:p.clientWidth}});
   const ok3=!!d.f&&!d.f.bad.length&&d.f.rows>=10&&d.f.disp&&d.f.sw<=d.f.cw+1;
   /* fitting out again: the warning and its two buttons fit the screen, and Replace the fit-out works by touch */
   await ev(pg,()=>document.querySelector('#p-sel [data-act="tpledit"]').scrollIntoView({block:'center'}));await pg.tap('#p-sel [data-act="tpledit"]');await w(pg,400);await ev(pg,()=>document.querySelector('#tpl-body [data-tp="go"]').scrollIntoView({block:'center'}));await pg.tap('#tpl-body [data-tp="go"]');await w(pg,400);
   d.b4=await inView(['#tpl-warn','#tpl-body [data-tp="yes"]','#tpl-body [data-tp="close"]']);d.w=await ev(pg,()=>{const b=document.querySelector('#tpl-body'),p=document.querySelector('#tpl-warn');return{sw:b.scrollWidth,cw:b.clientWidth,ok:!!p&&p.scrollWidth<=p.clientWidth+1}});
   await pg.tap('#tpl-body [data-tp="yes"]');await w(pg,500);const a4=await audit(pg,id);const ok4=!d.b4.length&&d.w.ok&&d.w.sw<=d.w.cw+1&&a4.n===a.n&&clean(a4)&&(await ev(pg,()=>document.querySelector('#tpl-modal').hidden));
   d.errs=pg.errs.slice(0,3);d.ok=[ok1,ok2,ok3,ok4];return{pass:d.ok.every(Boolean)&&!pg.errs.length,detail:d}}catch(e){d.err=String(e).slice(0,300);return{pass:false,detail:d}}}},
];
