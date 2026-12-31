/* ================= design review: the engine ================= */
/* Owner's goal, 18 Dec 2026: discipline agents design, one more reviews their work over several rounds until the clashes are resolved. This file is that
   reviewer's engine; 474-review-register.js is the list in the Review tab. No AI here: it gathers what the app's own checks already find.

     designReview(opts)   {issues, accepted, counts:{byDisc, bySev}, ran, failed, ms}: every open issue on every floor. Changes nothing in the plan.
                          opts: fresh (work it out again), disc (one discipline), floor (a floor's id or name), only (a list of check ids)
     an issue             {id, disc, sev:'must'|'should'|'note', rule, floor, floors, lid, ids, at:[x,y]|null, text, fix:{cmds}|null}
                          id is made from the check, the floor and the things involved, so the same problem has the same id in the next round
     several checks may find one fault: 474-review-merge.js makes it one issue
     REVIEW_CHECKS        any file adds a check: REVIEW_CHECKS.push({id, disc, run(ctx) -> issues}). ctx: {S, b, floors, each(F, fn), disc(system)}; a floor F is
                          {lid, name, kind, unique, objs, ceil, sof, roof}; each(F, fn) runs fn with that floor's objects and levels in place of the open floor's
     also                 start: the name of a part of the design nobody has drawn yet; lay: its fix draws new design; same: the ids of what was joined into it
     fix                  given only where the change is safe: plain commands as the AI writes them (500-ai-commands.js)

   Severity is about the drawing, not about the law:
     must    cannot be built as drawn (solids overlap, rooms overlap, a door on no wall), or outside a rule the owner approved for use (the rule is named)
     should  unfinished or outside a limit the user set                  note  something the review could not look at
   Everything here is advisory and needs a qualified person's check. */
var REVIEW_CHECKS=REVIEW_CHECKS||[];
const DRV_DISC=[['arch','Architecture'],['struct','Structure'],['mech','Mechanical'],['elec','Electrical'],['plumb','Plumbing'],['fire','Fire protection'],['cost','Cost']];
const DRV_DN=Object.fromEntries(DRV_DISC),DRV_SEV={must:'Must fix',should:'Should fix',note:'Note'},DRV_SEVN={must:0,should:1,note:2};
/* which discipline each services system belongs to */
const DRV_SYS={sa:'mech',ra:'mech',ea:'mech',chw:'mech',ct:'elec',tr:'elec',dt:'elec',dw:'plumb',dr:'plumb',spm:'fire',spb:'fire',drm:'fire',wrm:'fire'};
const DRV_NOTE='Advisory only. A qualified person must check the design.';
const DRV={key:'',res:null,rev:0,eg:new Map()};
const drvSysDisc=o=>{if(!o)return'mech';try{return DRV_SYS[isDev(o)?devSysOf(o):svcSys(o)]||'mech'}catch(e){return'mech'}};
const drvIsSvc=o=>!!o&&(svcRun(o)||isRiser(o)||isDev(o));
/* the plan was changed by commands without a new plan revision (aiRun): what was worked out from it is thrown away */
function drvTouch(){DRV.rev++;svcClashDirty=true;svcCC.oth=null;svcHC.oth=null;svcEC.key='';svcFC.key=''}
/* a finding written for the AI, for a person: no ids and no commands */
const drvPlain=t=>String(t).split(/(?:\. |: )(?=Draw |Move |Space |Fix: |Rooms may |Every block |It is on |Delete |Use )/)[0].replace(/ \(id [^)]*\)/g,'').replace(/ id [\w.:-]+(?= at \()/g,'').replace(/ at \(-?\d+,-?\d+\)/g,'').replace(/,? \(?near \(-?\d+,-?\d+\)\)?/g,'').replace(/^(?:[BL]\d+): /,'').replace(/^./,c=>c.toUpperCase());
/* ---- the floors, each with its own objects and levels ---- */
function drvCtx(){if(!roofMode)syncFloorOut(S);ensureBld(S);const b=S.bld,nm=levelNames(b),act=roofMode?null:b.active,typ=new Set((b.typical||[]).map(o=>o.id));
  const floors=b.levels.map(l=>{const ceil=lvVal(b,l,'ceiling');return{lid:l.id,name:nm[l.id],kind:l.kind,unique:!!l.unique,l,roof:false,ceil,sof:ceil+Math.max(0,lvVal(b,l,'void')),objs:l.id===act?S.objs:floorObjsOf(S,l.id)||[]}});
  floors.forEach(F=>{F.by=new Map(F.objs.map(o=>[o.id,o]))});
  return{S,b,nm,typ,floors,byName:new Map(floors.map(F=>[F.name,F])),byLid:new Map(floors.map(F=>[F.lid,F])),disc:s=>DRV_SYS[s]||'mech',
    each:(F,fn)=>{const o=S.objs,d=svcDatum,l=svcCcLv;try{S.objs=F.objs;svcDatum={ceil:F.ceil,sof:F.sof};svcCcLv=F.l;return fn(F)}finally{S.objs=o;svcDatum=d;svcCcLv=l}}}}
/* one issue. key: what kind of finding. A thing drawn once and shared by every typical floor gives one issue, not one a floor */
function drvIssue(C,F,key,ids,x){const L=(ids||[]).filter(Boolean).map(String),shared=!!F&&!F.unique&&L.length>0&&L.every(i=>C.typ.has(i));
  return Object.assign({id:[key,F?(shared?'typ':F.lid):'bld',...L.slice().sort()].join(':').replace(/[^\w.:-]/g,'_').slice(0,160),disc:'arch',sev:'should',rule:'',floor:F?F.name:'',lid:F?F.lid:'',ids:L,at:null,text:'',fix:null},x)}
/* ================= who gives way ================= */
/* Two services clash and one has to move. The order is the user's (Review tab, "Which service moves"), saved in the plan as rv.prio {system: 1 to 5, or 0 for
   never}: the lower number keeps its line. NOT A CODE RULE. A system with no number is 3, so a plan nobody has set works as it did before: drainage never
   moves (SVC_GIVE, 455-services-zone.js), and between equals the smaller section moves, then the one drawn later. svcGiver asks this first */
const DRV_RANK=3;
const drvRank=k=>{const p=S.rv&&S.rv.prio,v=p&&p[k];return v===0||(v>=1&&v<=5)?v:DRV_RANK};
function drvGiver(a,b){const ra=drvRank(svcSys(a)),rb=drvRank(svcSys(b));if(!ra&&!rb)return{why:'Both are set never to move in Review: move one by hand, or change the order there.'};
  if(ra===rb)return null;if(!ra)return{g:b,h:a};if(!rb)return{g:a,h:b};return ra<rb?{g:b,h:a}:{g:a,h:b}}
/* of a clash's two things, the one that moves, or null where it is for a person to say. Called with the floor's objects in S.objs */
function drvMover(A,B){if(!A||!B)return{o:A||B};const a=svcPiece(A),b=svcPiece(B);if(a&&b){const G=svcGiver(A,B);return G.g?{o:G.g,h:G.h}:{o:A,why:G.why}}if(a)return{o:A,h:B};if(b&&drvIsSvc(A))return{o:B,h:A};return{o:drvIsSvc(A)?A:B}}
/* the AI's {"do":"pass","id","other",["bend"]}: at that one crossing the service that gives way dips under the other, or over it */
function drvAiPass(c){if(roofMode)throw new Error('pass works on a floor, not on the roof');const A=byId(String(c.id||'')),B=byId(String(c.other||''));if(!A||!B)throw new Error('pass needs "id" and "other", two service runs on the open floor');
  const k=[A.id,B.id].sort().join('|'),L=svcClashFresh();if(!L.some(x=>[x.a,x.b].sort().join('|')===k))return'pass: '+A.id+' and '+B.id+' do not clash, nothing to do';
  const only=new Set([A.id,B.id]);only.pair=k;const R=svcOffsetDo(only,svcAiBend(c.bend));if(!R.moved.length)throw new Error((R.left[0]&&R.left[0].why)||'they do not cross as two straight runs, so neither can dip');
  return'pass: '+R.moved[0].txt+', id '+R.moved[0].id}
/* would that dip be taken? Tried on a copy of the floor in S.objs, with the clashes and the reasons on the rows put back, and kept beside the floor's list of clashes: a cure that is refused is not offered
   (31 Dec 2026). The first few of a review are tried, the others are offered as they were. Gives why not, or '' */
const DRV_TRY=6,drvPassWhys=new WeakMap();
function drvPassNo(C,list,a,b){const k=[a,b].sort().join('|');let M=drvPassWhys.get(list);if(!M)drvPassWhys.set(list,M=new Map());if(M.has(k))return M.get(k);if((C.tried=(C.tried||0)+1)>DRV_TRY)return'';
  const keep={o:S.objs,act:svcCC.act,key:svcCC.actKey,sd:svcClashDirty,cd:clashDirty,why:svcOffWhy};let w='';try{S.objs=clone(S.objs);const only=new Set([a,b]);only.pair=k;const R=svcOffsetDo(only);if(!R.moved.length)w=(R.left[0]&&R.left[0].why)||''}catch(e){console.error('review pass',e)}
  finally{S.objs=keep.o;svcCC.act=keep.act;svcCC.actKey=keep.key;svcClashDirty=keep.sd;clashDirty=keep.cd;svcOffWhy=keep.why;svcNC.key=''}M.set(k,w);return w}
/* ================= the checks ================= */
/* run ends with the same size, ends and level: a second copy of a run, safe to delete when nothing hangs on it */
function drvCopy(F,A,B){if(!A||!B||!svcPiece(A)||!svcPiece(B)||A.sys!==B.sys||A.w!==B.w||A.h!==B.h||(+A.fall||0)!==(+B.fall||0))return null;const eq=(p,q)=>Math.abs(p[0]-q[0])<1&&Math.abs(p[1]-q[1])<1,a=A.pts,b=B.pts;
  if(!((eq(a[0],b[0])&&eq(a[1],b[1]))||(!A.fall&&eq(a[0],b[1])&&eq(a[1],b[0]))))return null;if(Math.abs(svcLevel(A).bot-svcLevel(B).bot)>1)return null;
  const L=F.objs.indexOf(A)>F.objs.indexOf(B)?[A,B]:[B,A];return L.find(o=>!F.objs.some(q=>q.on===o.id)&&!(o.dn&&o.dn.length))||null}
REVIEW_CHECKS.push(
/* the plan checks the AI is given after its commands (530-ai-checks.js): rooms, site, doors, furniture, floating floors */
{id:'plan',disc:'arch',run(C){const out=[],near=new Map(),K={ov:['overlap','arch','must'],sb:['site','arch','must'],dw:['door-wall','arch','must'],dx:['door-air','arch','must'],out:['outside','arch','should'],cl:['furniture','arch','should'],hang:['overhang','struct','must'],float:['float','arch','must'],dktr:['tree-place','arch','should'],dkpl:['pool','struct','should'],dkrm:['car-ramp','arch','must'],dkrs:['car-ramp','arch','should'],dkby:['car-lot','arch','should']};
  aiIssues(null,(key,txt,o,fname)=>{const k=Object.keys(K).find(p=>key.startsWith(p));if(!k)return;const[name,disc,sev]=K[k],F=C.byName.get(fname||(/^([BL]\d+)/.exec(txt)||[])[1])||null;
    /* the pairs are the floor's own, still there while it is being looked at */if(k==='cl'&&F&&o){let N=near.get(F);if(!N)near.set(F,N={ids:new Set(),pairs:[...clashCache.pairs]});N.ids.add(o.id);return}
    if(o){out.push(drvIssue(C,F,name,[o.id],{disc,sev,at:[o.x,o.y],text:(o.name||o.code)+' is outside every room'}));return}
    const ids=[...new Set([...txt.matchAll(/\bid ([\w.:-]+)/g)].map(m=>m[1]))].filter(i=>F&&F.by.has(i)),m=/\((-?\d+),(-?\d+)\)/.exec(txt);let at=m?[+m[1],+m[2]]:null;
    if(!at&&ids.length){const q=F.by.get(ids[ids.length-1]);at=q.pts?centroid(q.pts):[q.x,q.y]}
    const x=drvIssue(C,F,name,ids,{disc,sev,at,text:drvPlain(txt)});/* said once for the first floor it is on: a thing in the typical layout is on every floor above that shares it */if(/^[\w-]+:typ:/.test(x.id))x.floors=C.floors.slice(C.floors.indexOf(F)).filter(G=>!G.unique).map(G=>G.name);out.push(x)});near.forEach((N,F)=>out.push(...drvClose(C,F,N.ids,N.pairs)));return out}},
/* doors and windows that lie across the wall they are in (640-windows.js) */
{id:'across',disc:'arch',run(C){return openAcrossAll().map(([l,o])=>drvIssue(C,C.byLid.get(l.id),'door-across',[o.id],{disc:'arch',sev:'should',at:[o.x,o.y],text:`The ${isWin(o)?'window':'door'} "${o.label||o.name}" lies across its wall. Turn it into the wall, or drag it onto the wall again`}))}},
/* hard clashes between services, and with columns, cores, the slab and ceilings (453-services-clash.js) */
{id:'clash',disc:'mech',run(C){const out=[];svcClashAll().forEach(f=>{const F=C.byLid.get(f.lid);if(!F||!f.list.length)return;C.each(F,()=>f.list.forEach(c=>{const A=F.by.get(c.a),B=c.b?F.by.get(c.b):null;
  const g={o:A},x={sev:'must',at:[c.x,c.y],text:c.txt};
  if(c.kind==='svc'){Object.assign(g,drvMover(A,B));const go={do:'go_floor',floor:F.name};
    if(svcPiece(A)&&svcPiece(B)&&svcFam(svcSys(A))===svcFam(svcSys(B))&&/ drawn over /.test(c.txt)){const q=drvCopy(F,A,B);if(q){x.fix={cmds:[go,{do:'delete',ids:[q.id]}]};x.how='Deletes the second copy'}}
    else if(g.h&&svcPiece(A)&&svcPiece(B)){let X=false;try{X=svcCrossings(A).some(q=>q.B.o.id===B.id)}catch(e){}if(X){const no=drvPassNo(C,f.list,A.id,B.id);if(no)x.text+=`. ${no} Move one of them by hand, or set its level`;else{x.fix={cmds:[go,{do:'pass',id:g.o.id,other:g.h.id}]};x.how=`The ${svcShort(g.o).toLowerCase()} dips under or over`}x.no=no}}
    if(g.why)x.text+='. '+g.why;else if(g.h&&!x.fix&&!x.no&&!/ drawn over /.test(c.txt)&&svcPiece(A)&&svcPiece(B))x.text+=`. The ${svcShort(g.o).toLowerCase()} gives way: move it, or change its level`;
    const w=svcOffWhy.get([c.a,c.b].sort().join('|'));if(w&&x.fix)x.text+='. '+w;delete x.no}
  x.disc=drvSysDisc(g.o||A);out.push(drvIssue(C,F,'clash-'+c.kind,[c.a,c.b],x))}))});return out}},
/* services that hang under the ceiling of a room that has one (453-services-clash.js). An open room has none */
{id:'underceil',disc:'mech',run(C){const out=[];svcClashAll().forEach(f=>{const F=C.byLid.get(f.lid);if(F)f.under.forEach(u=>out.push(drvIssue(C,F,'under-ceiling-'+u.sys,[u.room],{disc:drvSysDisc(F.by.get(u.ids[0])),sev:'should',at:[u.x,u.y],text:`${svcUnderSay(u)}: ${SVC_UNDER_DO}`})))});return out}},
/* headroom under services, rule ARC-51 */
{id:'headroom',disc:'mech',run(C){const out=[];svcHeadAll().forEach(f=>{const F=C.byLid.get(f.lid);if(F)f.list.forEach(c=>out.push(drvIssue(C,F,'headroom',[c.id],{disc:drvSysDisc(F.by.get(c.id)),sev:'must',rule:SVC_HEAD.rule,at:[c.x,c.y],text:`${c.txt}: underside ${fmt(Math.round(c.h))} above the floor, under the ${fmt(SVC_HEAD.min)} of ${SVC_HEAD.rule}`})))});return out}},
/* run ends that touch nothing, and ends over a unit that do not come down to it (454-services-ends.js) */
{id:'ends',disc:'mech',run(C){const out=[];svcEndsAll().forEach(f=>{const F=C.byLid.get(f.lid);if(!F)return;
  /* an open end is known by its place, so it stays the same issue when its run is cut in two by a dip */f.list.forEach(c=>out.push(drvIssue(C,F,'end',[c.id],{id:['end',F.lid,svcSys(F.by.get(c.id)||{}),Math.round(c.x),Math.round(c.y)].join(':'),disc:drvSysDisc(F.by.get(c.id)),at:[c.x,c.y],text:c.txt})));
  (f.plan||[]).forEach(c=>out.push(drvIssue(C,F,'drop'+c.e,[c.id],{disc:drvSysDisc(F.by.get(c.id)),at:[c.x,c.y],text:c.txt,how:c.nodrop?'':'Adds the drop',fix:c.nodrop?null:{cmds:[{do:'go_floor',floor:F.name},{do:'drop',id:c.id,end:c.e}]}})))});return out}},
/* drainage falls, rules SVC-D18 and SVC-D23 (456-services-fall.js) */
{id:'falls',disc:'plumb',run(C){const out=[];svcFallAll().forEach(f=>{const F=C.byLid.get(f.lid);if(F)f.list.forEach(c=>out.push(drvIssue(C,F,'fall',[c.id],{disc:'plumb',sev:'must',rule:c.cond?SVC_FALLS.cond.rule:SVC_FALLS.dr.rule,at:[c.x,c.y],text:c.txt})))});return out}},
/* solar panels on the roof (170-draw-3d.js pvCheck) */
{id:'solar',disc:'elec',run(C){const R=roofMode?S.objs:C.b.roofFit||[];return pvCheck(true).rows.filter(r=>r.ok===false).map(r=>{const o=R.find(q=>(r.ids||[]).includes(q.id));return drvIssue(C,null,'solar-'+r.rule+'-'+r.text.replace(/[^A-Za-z]+/g,'-').slice(0,40),(r.ids||[]).slice(0,1),{disc:'elec',sev:'must',rule:'Fire Code cl. '+r.rule,floor:'Roof',lid:'roof',ids:(r.ids||[]).map(String),at:o?[o.x,o.y]:null,text:r.text})})}},
/* the MIG areas the user keeps in Settings */
{id:'mig',disc:'arch',run(C){const out=[];C.floors.forEach(F=>F.objs.forEach(o=>{if(o.t!=='room'||o.court)return;const m=migRoom(o,F.objs);if(!m||m.st==='ok')return;
  out.push(drvIssue(C,F,'mig',[o.id],{at:centroid(o.pts),text:`${o.name||'Room'} (${m.label}): ${m.area.toFixed(1)} m² against an entitlement of ${m.ent.toFixed(1)} m², ${m.st==='over'?'over':'under'} by ${Math.abs(m.diff).toFixed(1)} m²`}))}));return out}},
/* what the brief asked for and the plan does not have */
{id:'brief',disc:'arch',run(C){return S.brief?briefCheck().fails.map(t=>{const n=(/^Brief: "([^"]*)"/.exec(t)||[])[1]||'floors';return drvIssue(C,null,'brief-'+n.toLowerCase().replace(/\W+/g,'-'),[],{text:t.replace(/^Brief: /,'Brief, ')})}):[]}},
/* rooms with no security zone, only where the plan uses zones */
{id:'zones',disc:'arch',run(C){const R=C.floors.flatMap(F=>F.objs.filter(o=>o.t==='room'&&!o.court));const no=R.filter(o=>!o.zone).length;return R.length>no&&no?[drvIssue(C,null,'zones',[],{sev:'note',text:`${no} ${no===1?'room has':'rooms have'} no security zone set, though others do`})]:[]}},
/* travel distance to the marked exits, against the limit the user set in Checks (140-egress.js) */
{id:'exits',disc:'fire',run(C){/* homes are walked from the door of each (469-homes-checks.js) */if(homesOn())return[];const out=[],none=[];C.floors.forEach(F=>{if(!F.objs.some(o=>o.t==='room'))return;const r=drvEgress(C,F);if(r.err){if(r.noexit)none.push(F.name);return}
  r.rooms.forEach(x=>{const o=r.R[x.i];if(!x.fail||!o)return;out.push(drvIssue(C,F,x.reach?'travel':'no-exit',[o.id],{disc:'fire',at:centroid(o.pts),text:x.reach?`${o.name||'Room'}: ${(x.mx/1000).toFixed(1)} m to the nearest marked exit, over the ${(r.travel/1000).toFixed(0)} m ${r.rule.by==='rule'?'rule ARC-41 allows here':r.rule.by==='typed'?'limit set in Checks':'starting value in Checks, not a rule'}`:`${o.name||'Room'} has no route to a marked exit`}))})});
  if(none.length)out.push(drvIssue(C,null,'exits-unmarked',[],{disc:'fire',sev:'note',none,text:drvNoExit(none)}));return out}},
/* the gaps the user typed in (off until switched on in the Review tab): soft clashes. No number comes from the app */
{id:'gaps',disc:'mech',run(C){const G=S.rv&&S.rv.gap;if(!G||!G.on)return[];const list=G.list.filter(g=>g.mm>0);if(!list.length)return[];const out=[];
  C.floors.forEach(F=>C.each(F,()=>drvGapFloor(list).forEach(g=>{const A=F.by.get(g.a),B=F.by.get(g.b);if(!A||!B)return;const M=drvMover(A,B);
    out.push(drvIssue(C,F,'gap',[g.a,g.b],{disc:drvSysDisc(M.o),at:[g.x,g.y],text:`${g.txt}: ${fmt(Math.round(g.d))} apart, under the ${fmt(g.mm)} gap set for this plan`}))})));return out}});
/* ---- travel distance, kept by what the floor looks like, so floors that are the same are worked out once and an edit costs one floor ---- */
function drvEgress(C,F){let cfg,rule;C.each(F,()=>{const f=fireFrom();cfg={travel:f.mm};rule=f});const pick=F.objs.filter(o=>o.t==='room'||(o.t==='wall'&&!o.site)||isCol(o)||isCore(o)||isOpening(o)),R=F.objs.filter(o=>o.t==='room'&&!o.court);
  const key=JSON.stringify([cfg.travel,P.wall||0,pick.map(o=>o.pts?[o.t,o.pts,o.t==='room'&&egressShaft(o)?1:0,(o.nowall?1:0)+(o.court?2:0),o.th||0,o.closed?1:0]:[o.shape,o.cat,o.x,o.y,o.w,o.d,o.r||0,o.exit?1:0])]);
  let v=DRV.eg.get(key);if(!v){C.each(F,()=>{const r=egressCompute(true),at=new Map(R.map((o,i)=>[o.id,i]));v=r.err?{err:r.err,noexit:/^Mark at least/.test(r.err)}:{travel:r.cfg.travel,rooms:r.rooms.map(x=>({i:at.get(x.id),mx:x.mx,reach:x.reach,fail:x.fail}))}});if(DRV.eg.size>200)DRV.eg.clear();DRV.eg.set(key,v)}
  return Object.assign({R,rule},v)}
/* ---- soft clashes on the floor in S.objs: list [{a, b, mm}], a and b system keys or '*' for any. The true distance between the two solids, clear face
   to clear face. Joints, one system's own pieces and pairs that already overlap are left out. [{a, b, d, mm, x, y, txt}] ---- */
function drvGapFloor(list){const{out:L0}=svcCcSolids(),L=[],mx=Math.max(...list.map(g=>g.mm)),want=(a,b)=>{let m=0;list.forEach(g=>{const f=(p,q)=>(g.a==='*'||g.a===p)&&(g.b==='*'||g.b===q);if((f(a,b)||f(b,a))&&g.mm>m)m=g.mm});return m};
  L0.forEach(s=>{if(s.sys)(s.parts||[s]).forEach(p=>L.push(p===s?s:Object.assign({},s,p,{parts:null})))});L.forEach((s,i)=>{s.gi=i;if(!s.bb)s.bb=svcCcBB(s.P)});
  const key=p=>Math.round(p[0])+'|'+Math.round(p[1]),ends=new Map();L.forEach(s=>{if(s.k==='run'){let E=ends.get(s.id);if(!E)ends.set(s.id,E=new Set());s.ends.forEach(p=>E.add(key(p)))}});
  const hard=new Set(svcClashFloor().map(c=>[c.a,c.b].sort().join('|'))),best=new Map(),CS=3000,cx=v=>Math.floor(v/CS),grid=new Map(),k2=mx/2;
  L.forEach(A=>{const u=A.bb;for(let x=cx(u.x0-k2);x<=cx(u.x1+k2);x++)for(let y=cx(u.y0-k2);y<=cx(u.y1+k2);y++){const k=x+','+y;let c=grid.get(k);if(!c)grid.set(k,c=[]);c.push(A)}});
  const done=new Set();grid.forEach(c=>{for(let i=0;i<c.length;i++)for(let j=i+1;j<c.length;j++){const A=c[i],B=c[j];if(A.id===B.id||svcFam(A.sys)===svcFam(B.sys))continue;const mm=want(A.sys,B.sys);if(!mm)continue;
    if(Math.max(A.z0,B.z0)-Math.min(A.z1,B.z1)>=mm||Math.max(A.bb.x0,B.bb.x0)-Math.min(A.bb.x1,B.bb.x1)>=mm||Math.max(A.bb.y0,B.bb.y0)-Math.min(A.bb.y1,B.bb.y1)>=mm)continue;const pk=A.gi<B.gi?A.gi+'-'+B.gi:B.gi+'-'+A.gi;if(done.has(pk))continue;done.add(pk);
    const id=[A.id,B.id].sort().join('|');if(hard.has(id)||svcCcJoint(A,B,ends))continue;const d=Math.hypot(svcCcDist(A.C,B.C),Math.max(0,A.C.z0-B.C.z1,B.C.z0-A.C.z1))-A.r-B.r;if(d>=mm-SVC_CLASH_TOL||d<0)continue;const o=best.get(id);if(o&&o.d<=d)continue;
    const mid=(p,q,r,s)=>(Math.max(p,r)+Math.min(q,s))/2;best.set(id,{a:A.id,b:B.id,d,mm,x:mid(A.bb.x0,A.bb.x1,B.bb.x0,B.bb.x1),y:mid(A.bb.y0,A.bb.y1,B.bb.y0,B.bb.y1),txt:svcCcName(A)+' and '+svcCcName(B)})}});
  return[...best.values()]}
/* ================= the review ================= */
const drvKey=()=>svcCcKey()+'|'+DRV.rev+'|'+(migCfg().on?1:0)+'|'+REVIEW_CHECKS.length;
/* in parts, one check at a time, for work that lets the page live (480-interview-g-breathe.js); drvRunAll does them in one go */
const drvRunAll=only=>{syncFloorOut(S);return floorsOnce(()=>archAll(drvRunG(only)))};
function* drvRunG(only){const t0=performance.now(),C=drvCtx(),by=new Map(),one=[],ran=[],failed=[],sevOk=s=>DRV_SEVN[s]!=null;
  for(const K of REVIEW_CHECKS){if(only&&!only(K))continue;yield;let L;try{L=K.run(C)||[]}catch(e){console.error(e);failed.push(K.id);continue}ran.push(K.id);
    L.forEach(i=>{if(!i||!i.text)return;const x=Object.assign({rule:'',floor:'',lid:'',ids:[],at:null,fix:null},i,{check:K.id});if(!DRV_DN[x.disc])x.disc=DRV_DN[K.disc]?K.disc:'arch';if(!sevOk(x.sev))x.sev='should';x.text=String(x.text);x.ids=(Array.isArray(x.ids)?x.ids:[]).map(String);drvNorm(C,x);
      if(!x.id)x.id=[K.id,x.lid||'bld',...x.ids].join(':');x.id=String(x.id);if(!(x.fix&&Array.isArray(x.fix.cmds)&&x.fix.cmds.length))x.fix=null;const was=by.get(x.id);if(was){if(x.floor&&!was.floors.includes(x.floor))was.floors.push(x.floor);return}if(!Array.isArray(x.floors))x.floors=x.floor?[x.floor]:[];by.set(x.id,x)})}yield;try{one.push(...drvMerge(C,[...by.values()]))}catch(e){/* better said twice than not at all */console.error(e);one.push(...by.values())}
  const fi=new Map(C.floors.map((F,i)=>[F.lid,i])),di=k=>DRV_DISC.findIndex(d=>d[0]===k),fl=x=>x.lid==='roof'?1e6:fi.has(x.lid)?fi.get(x.lid):-1,all=one.sort((p,q)=>di(p.disc)-di(q.disc)||(p.start?1:0)-(q.start?1:0)||fl(p)-fl(q)||DRV_SEVN[p.sev]-DRV_SEVN[q.sev]);
  return{all,ran,failed,ms:performance.now()-t0}}
const drvCounts=L=>{const byDisc={},bySev={must:0,should:0,note:0};L.forEach(i=>{byDisc[i.disc]=(byDisc[i.disc]||0)+1;bySev[i.sev]++});return{byDisc,bySev}};
/* the last result no longer fits the plan. An AI preview taken back puts another plan object in place without a new revision, so the object counts too */
/* whether it still fits is read from what the plan holds (audit, 23 Dec 2026: "The plan has changed" after going to another floor, dropping a comment or renaming the plan, with nothing edited).
   The key says at once that nothing was touched; when it differs, what the checks look at is compared, and only a real difference makes the review old. An edit undone makes it fit again */
const DRV_SKIP=new Set(['objs','name','pins','notes','sheets','section','scenes','guides','snaps','revs','ailog','underlay','map','locked','cost','rv','saved','app','appVersion']);
function drvSig(){if(!S)return'';ensureBld(S);syncFloorOut(S);const r=S.rv||{},p={};Object.keys(S).forEach(k=>{if(!DRV_SKIP.has(k))p[k]=S[k]});p.bld=Object.assign({},S.bld,{active:0,/* stairs, lifts and risers are kept in another order once a floor has been opened */cores:(S.bld.cores||[]).slice().sort((a,b)=>a.id<b.id?-1:1)});return JSON.stringify([P.wall||0,migCfg(),r.prio||0,r.gap||0,drvUse(),p])}
/* the use of the building and its sprinklers can be read from the plan's name (469, 465), and the walk to an exit follows from them: the name itself is not compared, what is read from it is */
const drvUse=()=>{try{return[archUseKnown({})||'',S.bld&&S.bld.use||'',sprNow().up?1:0]}catch(e){return''}};
const drvCostSig=()=>JSON.stringify(S.cost||0);
function drvStale(){if(!DRV.res)return true;const k=drvKey();if(DRV.S===S&&DRV.key===k)return false;if(DRV.oldS===S&&DRV.old===k)return true;
  const g=drvSig();if(g!==DRV.sig){DRV.old=k;DRV.oldS=S;DRV.oldSig=g;return true}if(DRV.cost!==drvCostSig())drvCostAgain();DRV.key=k;DRV.S=S;return false}
const drvMark=()=>{DRV.key=drvKey();DRV.S=S;DRV.old='';DRV.oldS=null;DRV.sig=drvSig();DRV.cost=drvCostSig()};
/* only a rate, a range or the budget was changed: the cost lines are written again, the rest of the review stands */
function drvCostAgain(){const cost=K=>K.disc==='cost',ids=new Set(REVIEW_CHECKS.filter(cost).map(K=>K.id)),N=drvRunAll(cost);DRV.res=Object.assign({},DRV.res,{all:DRV.res.all.filter(i=>!ids.has(i.check)).concat(N.all),failed:DRV.res.failed.filter(k=>!ids.has(k)).concat(N.failed)});DRV.cost=drvCostSig()}
function designReview(opts){opts=opts||{};if(opts.fresh||drvStale()){drvTouch();DRV.res=drvRunAll();drvMark()}return drvView(opts)}
/* the last result, sorted out for whoever asks: without what the user accepted */
function drvView(opts){opts=opts||{};const R=DRV.res,acc=new Map(((S.rv&&S.rv.acc)||[]).map(a=>[a.id,a])),ok=i=>(!opts.disc||i.disc===opts.disc)&&(!opts.floor||i.lid===opts.floor||i.floors.includes(opts.floor))&&(!opts.only||opts.only.includes(i.check)),L=R.all.filter(ok),/* accepted under either wording */wh=i=>acc.get([i.id,...(i.same||[])].find(k=>acc.has(k)));
  const copy=i=>Object.assign({},i,{ids:i.ids.slice(),floors:i.floors.slice()}),issues=L.filter(i=>!wh(i)).map(copy);
  return{issues,accepted:L.filter(wh).map(i=>Object.assign(copy(i),{why:wh(i).why})),counts:drvCounts(issues),ran:R.ran.slice(),failed:R.failed.slice(),ms:R.ms,note:DRV_NOTE}}
/* ---- for an AI agent: its own list, short. disc: one discipline, or none for all ---- */
function drvText(disc,fresh){const R=designReview({fresh:fresh!==false,disc:disc||null}),n=R.issues.length,cap=disc?30:8,out=[];
  const head=`Design review, every floor${disc?', '+DRV_DN[disc]:''}: ${n?`${n} open (${R.counts.bySev.must} must, ${R.counts.bySev.should} should, ${R.counts.bySev.note} note)`:'nothing open'}${R.accepted.length?`; ${R.accepted.length} accepted by the user, leave those`:''}.${R.failed.length?' Not run: '+R.failed.join(', ')+'.':''}`;
  DRV_DISC.forEach(([k,nm])=>{const L=R.issues.filter(i=>i.disc===k).sort((p,q)=>(p.start?1:0)-(q.start?1:0)||DRV_SEVN[p.sev]-DRV_SEVN[q.sev]);if(!L.length)return;out.push(`${nm} ${L.length}:`);
    L.slice(0,cap).forEach(i=>out.push(`- ${i.start?'not drawn yet':i.sev}${i.floors.length?' '+drvFl(i.floors):''}: ${i.text}${i.ids.length?` [${i.ids.slice(0,4).join(', ')}]`:''}${i.at?` at (${Math.round(i.at[0])},${Math.round(i.at[1])})`:''}${i.fix?' fix '+JSON.stringify(i.fix.cmds):''}`));if(L.length>cap)out.push(`- and ${L.length-cap} more`)});
  return[head,...out].join('\n')}
const drvAiDisc=v=>{if(v==null||v==='')return null;const s=String(v).trim().toLowerCase(),d=DRV_DISC.find(d=>d[0]===s||d[1].toLowerCase()===s||d[1].toLowerCase().startsWith(s)&&s.length>3);if(!d)throw new Error('disc must be one of '+DRV_DISC.map(d=>d[0]).join(', '));return d[0]};
/* ================= saved in the plan: rv ================= */
/* {prio:{system: 0 to 5}, gap:{on, list:[{a, b, mm}]}, acc:[{id, why, by, at, txt, disc, floor}],   these three follow Undo
    log:[{id, disc, sev, floor, txt, r0, r1}], hist:[{id, n, at, who, open, raised, closed, accepted}]}   the record of the rounds does not
   A plan nobody has reviewed has no rv, and is saved as before. Everything read from a file goes through rvClean (060-migrations.js): numbers in range,
   text cut to length, ids with no markup. It is called while the app starts, so it uses nothing declared above */
function rvClean(v){if(!v||typeof v!=='object'||Array.isArray(v))return undefined;const arr=a=>(Array.isArray(a)?a:[]).filter(x=>x&&typeof x==='object'&&!Array.isArray(x)),str=(s,n)=>String(s==null||typeof s==='object'?'':s).slice(0,n),key=s=>str(s,160).replace(/[^\w.:-]/g,'_'),int=(n,a,b,d)=>{n=typeof n==='number'?n:NaN;return isFinite(n)?Math.max(a,Math.min(b,Math.round(n))):d};
  const SY=['sa','ra','ea','chw','spm','spb','drm','wrm','dw','ct','tr','dt'],DD=['arch','struct','mech','elec','plumb','fire','cost'],disc=d=>DD.includes(d)?d:'arch',sev=s=>s==='must'||s==='note'?s:'should',out={};
  if(v.prio&&typeof v.prio==='object'){const p={};SY.forEach(k=>{const n=v.prio[k];if(typeof n==='number'&&n>=0&&n<=5&&n===Math.round(n)&&n!==3)p[k]=n});if(Object.keys(p).length)out.prio=p}
  if(v.gap&&typeof v.gap==='object'){const L=arr(v.gap.list).filter(g=>(g.a==='*'||g.a==='dr'||SY.includes(g.a))&&(g.b==='*'||g.b==='dr'||SY.includes(g.b))).slice(0,40).map(g=>({a:g.a,b:g.b,mm:int(g.mm,0,5000,0)}));if(L.length||v.gap.on)out.gap={on:v.gap.on?1:0,list:L}}
  const uniq=L=>{const s=new Set();return L.filter(x=>x.id&&!s.has(x.id)&&s.add(x.id))};
  const acc=uniq(arr(v.acc).map(a=>({id:key(a.id),why:str(a.why,300),by:str(a.by,60),at:int(a.at,0,1e14,0),txt:str(a.txt,300),disc:disc(a.disc),floor:str(a.floor,20)}))).slice(0,1000);if(acc.length)out.acc=acc;
  const log=uniq(arr(v.log).map(l=>{const r={id:key(l.id),disc:disc(l.disc),sev:sev(l.sev),floor:str(l.floor,20),txt:str(l.txt,300),r0:int(l.r0,0,1e6,0)};if(typeof l.r1==='number')r.r1=int(l.r1,0,1e6,0);return r})).slice(0,2000);if(log.length)out.log=log;
  const hist=uniq(arr(v.hist).map(h=>({id:key(h.id),n:int(h.n,0,1e6,0),at:int(h.at,0,1e14,0),who:str(h.who,60),open:int(h.open,0,1e6,0),raised:int(h.raised,0,1e6,0),closed:int(h.closed,0,1e6,0),accepted:int(h.accepted,0,1e6,0)}))).slice(-50);if(hist.length)out.hist=hist;
  return Object.keys(out).length?out:undefined}
/* the part Undo and Redo carry (080-history.js) */
const rvUndoPart=()=>{const v=S.rv;return v&&(v.prio||v.gap||v.acc)?{prio:v.prio,gap:v.gap,acc:v.acc}:0};
function rvRestore(p){p=p||{};const v=S.rv||{};['prio','gap','acc'].forEach(k=>{if(p[k])v[k]=p[k];else delete v[k]});if(Object.keys(v).length)S.rv=v;else delete S.rv}
/* ================= rounds ================= */
/* one round: review, compare with the round before, and write down what was raised and what was closed. who: "You", or the agent that asked. The team
   runner calls this between its passes. Gives {n, open, raised:[issues], nNew, closed:[log rows], accepted, res} */
const DRV_LOG=2000;
function reviewRound(who,done){const res=done||designReview({fresh:true}),v=S.rv=S.rv||{},log=v.log||[],hist=v.hist||[],last=hist[hist.length-1],now=new Map(res.issues.concat(res.accepted).map(i=>[i.id,i])),was=new Map(log.map(l=>[l.id,l])),n=(last?last.n:0)+1;
  const raised=res.issues.filter(i=>{const l=was.get(i.id);return!l||l.r1!=null}),closed=log.filter(l=>l.r1==null&&!now.has(l.id)),/* a plan with more open issues than the log holds: the count of new ones comes from the totals */over=!!last&&last.open+last.accepted>DRV_LOG,nNew=over?Math.max(0,res.issues.length+res.accepted.length-last.open-last.accepted+closed.length):raised.length,same=last&&last.who===(who||'You')&&!nNew&&!closed.length&&last.open===res.issues.length&&last.accepted===res.accepted.length;
  /* looked again and nothing is different: the last round's time is brought up to date instead of adding a line */
  if(same){last.at=Date.now()}else{closed.forEach(l=>{l.r1=n});const open=[...now.values()].map(i=>{const l=was.get(i.id),o={id:i.id,disc:i.disc,sev:i.sev,floor:i.floor,txt:i.text.slice(0,300),r0:l&&l.r1==null?l.r0:n};return o});
    v.log=open.concat(log.filter(l=>l.r1!=null&&!now.has(l.id)).sort((a,b)=>b.r1-a.r1)).slice(0,DRV_LOG);v.hist=hist.concat([{id:uid(),n,at:Date.now(),who:String(who||'You').slice(0,60),open:res.issues.length,raised:nNew,closed:closed.length,accepted:res.accepted.length}]).slice(-50)}
  markDirty();drvMark();return{n:same?last.n:n,open:res.issues.length,raised,nNew,closed,accepted:res.accepted.length,res}}
