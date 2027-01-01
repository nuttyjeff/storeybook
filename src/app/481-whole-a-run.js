/* ================= Design the whole building: one request carried through stage 1 and stage 2 (goal, 18 Dec 2026) =================
   The interview's brief (480) is the start. One button then runs, with no AI: the floors and rooms from the brief (the interview's own design), then the design
   team (475 to 477) with the structure, the four services disciplines, the cost plan and the review rounds. The result is one preview on the plan: one Accept keeps
   all of it, one Undo takes all of it back, to the plan as it was before the interview drew anything.
   The progress is a panel of its own (481-whole-b-view.js): the consultants as rows, the review rounds, the time. Stop keeps what is finished.
   The run is the design team's own record (TEAM.run), so Design team in the menu shows the same run, and a reload finds it there. */
const WHOLE={run:null,pre:null,c:null,t0:0,ivMs:0,at:{},open:false,end:0,shown:false};
/* the team's brief, from what the interview settled: its words, then its own answers on top */
function wholeBrief(c){const N=interviewBrief(c.st),o=N.options||{},b=teamBriefClean(teamBriefRead(c.st.text));
  if(o.storeys)b.storeys=o.storeys;if(N.people)b.people=N.people;if(o.use){const u=TEAM_USES.find(x=>x[1].test(o.use));b.use=u?u[0]:String(o.use).slice(0,60)}
  if(N.site){b.site_w=N.site[0];b.site_d=N.site[1]}if(typeof o.sprinklers==='boolean')b.sprinklers=o.sprinklers;if(o.basements)b.basements=Math.min(20,+o.basements|0);return teamBriefFill(b)}
/* the button: from the brief, or from the floors the interview drew.
   A new building: the architect is the first consultant of the run, with the interview's answers (the service core, then the rooms), so the frame and the
   services are laid round a core the planner placed itself; drawn the other way, eight storeys came out with 435 sprinkler pipes through beams, and none this way.
   A place that already exists (a tenant's floor, an outline drawn on the plan): the interview draws the rooms first, as Design it does, and the run goes on from there.
   Floors the interview has drawn and the person has not kept yet are planned again from the same brief, core first, for the same reason. Floors already kept, which may
   have been changed by hand since, stay as they are.
   An existing place gets no columns or beams: its structure is the building's. */
async function wholeStart(c){c=c||ivNow();if(!c)return;/* the brief first, on a bare plan (480-interview-f-check.js) */if(c.stage!=='done'&&!designMay(c.st)){c.stage='ask';ivDraw(true);return}if(teamBusy()||AI.busy){toast('The AI is working. Wait for it, or stop it first.');return}
  if(TEAM.run&&!WHOLE.run){toast('A design team run is open: finish or discard it in Design team first.');teamOpen();return}
  /* a change from a connected AI is kept, undone or put back in line before the plan is read or copied: in the copy it would be kept without a press */
  if(AI.pending&&AI.pending.aic){if(!aicSettled())return;if(c.stage!=='done'){c.st.facts=interviewFactsNow();if(!designMay(c.st)){c.stage='ask';ivDraw(true);return}}}
  if(c.stage!=='done'){const s=interviewBrief(c.st).stop;if(s){toast(s);c.stage='ask';ivDraw(true);return}}
  if(WHOLE.sizing)return;const w0=Date.now();if(c.stage!=='done'&&!await wholeFit(c))return;const N=interviewBrief(c.st),o=N.options||{},own=!N.newPlan||o.tenant===true;if(c.stage!=='done'&&N.wait){toast('Draw your outline as one room on the plan first');return}
  const t0=performance.now();WHOLE.t0=w0;WHOLE.at={};WHOLE.end=0;WHOLE.shown=false;WHOLE.done=null;WHOLE.again=false;
  if(c.stage!=='done'&&own){WHOLE.at.arch={t0:Date.now()};wholeUI(true);await ivDesign(c);if(c.stage!=='done'||!aiStill(c.pend)){WHOLE.at={};wholeHide();return}WHOLE.at.arch.t1=Date.now()}
  else if(c.stage==='done'&&(own||!aiStill(c.pend)))WHOLE.at.arch={t0:0,t1:0,kept:true};
  else if(c.stage==='done')WHOLE.again=true;
  else if(!planBare()||ivOtherPlot(N)){const pid0=S.pid,plot=ivPlotAlong(N);delete IV.by[pid0];newTab(blankPlan());IV.by[S.pid]=c;ivPlotPut(plot)}
  WHOLE.ivMs=WHOLE.at.arch&&WHOLE.at.arch.t1?performance.now()-t0:0;
  if(roofMode)exitRoof();syncFloorOut(S);ensureBld(S);
  /* the brief goes with the plan (485); the interview's own design has put it there already */if(c.stage!=='done')briefPut(c.st);
  /* the interview's design, when nobody has touched it since, is the start: kept as it is on the plan while the team works on a copy, and taken into the one preview at the end */
  WHOLE.pre=aiStill(c.pend)?c.pend.pre:null;WHOLE.c=c;
  const b=wholeBrief(c),drawn=!!WHOLE.at.arch,ao=c.stage==='done'&&!drawn&&S.bld.arch&&S.bld.arch.opts||o,arch=drawn?[]:wholeArch(c,ao),steps=teamSteps({rooms:true,ai:false,brief:b}).filter(s=>s.disc!=='arch'&&!(s.disc==='struct'&&o.tenant===true)).concat(arch,o.tenant===true||drawn?[]:wholeDesks()),run=teamNew(steps,{mode:'auto',stages:2,brief:b});
  run.plan=clone(aicOff());run.from=runFrom(run.plan);if(!drawn&&N.look)lookStrip(run.plan);run.mark=teamMark(S);run.name=S.name;run.rooms=true;run.tabId=curTab.id;run.tabName=S.name;run.whole={iv:Math.round(WHOLE.ivMs),tenant:o.tenant===true,desks:N.desks,look:drawn?null:N.look||null,ao:drawn?null:ao,st:drawn?null:ivClone(c.st),kept:!!(WHOLE.at.arch&&WHOLE.at.arch.kept),used:0};WHOLE.tenant=o.tenant===true;WHOLE.desks=N.desks;
  TEAM.run=run;TEAM.gone=false;TEAM.note='';WHOLE.run=run;WHOLE.open=!PHONE();
  if(PHONE()&&!$('#ai-panel').hidden)aiClose();wholeUI(true);
  await wholeOn(run,steps)}
/* the sizes of floor, tried on a copy before the run (480-interview-g-breathe.js). The panel says how far it is and has Stop. The person may go to another plan, or change this one, meanwhile: true when the run may
   go on, with the plan it was asked on in front again */
async function wholeFit(c){/* a short trial is as busy as a long one, so that a second press, another plan or Stop is as safe; only the panel is not opened for it */const long=ivPreLong(c),tab=curTab,was=JSON.stringify([c.st.text,c.st.ans,c.st.fix,c.st.dec]),ctrl=new AbortController(),ask=t=>{if(t)toast(t);c.stage='ask';if(ivNow()===c)try{ivDraw(true)}catch(e){}};let ok=false;
  WHOLE.sizing=ctrl;if(long)Object.assign(WHOLE,{t0:Date.now(),end:0,done:null,pre:null,c,open:!PHONE(),at:{arch:{t0:Date.now(),say:'Trying floor sizes'}}});AI.busy=true;AI.ctrl=ctrl;AI.tab=tab;aiState('Trying floor sizes…');if(long){if(PHONE()&&!$('#ai-panel').hidden)aiClose();wholeUI(true)}
  try{ok=await ivPreSoft(c,{stopped:()=>ctrl.signal.aborted||!tabs.includes(tab),say:t=>{if(long&&WHOLE.at.arch)WHOLE.at.arch.say=t;aiState(t+'…');if(long)wholeUI()}})}
  finally{WHOLE.sizing=null;AI.busy=false;AI.ctrl=null;AI.tab=null;if(long){WHOLE.at={};wholeHide()}try{aiState('')}catch(e){}}
  if(!tabs.includes(tab)){toast('The plan was closed, so its building was not designed.');return false}if(!ok){if(curTab!==tab)switchTab(tab);ask('Stopped. Nothing was drawn.');if($('#ai-panel').hidden)aiOpen();return false}
  if(curTab!==tab)switchTab(tab);if(JSON.stringify([c.st.text,c.st.ans,c.st.fix,c.st.dec])!==was){ask('You changed the brief, so nothing was drawn. Press Design the whole building again.');return false}return true}
const WHOLE_LAST='Putting the building together';
async function wholeOn(run,steps){WHOLE.halt=null;await wholeGo(run,steps);if(TEAM.run!==run)return;WHOLE.end=Date.now();if(run.whole.none)wholeEmpty(run);else if(run.status==='done'){/* getting the result ready to show takes seconds on a large building, and is still the run: Stop works, and nothing else starts. Before 25 Dec 2026 the app was free in that time: Stop did nothing, and a
   building asked for then was put away when this one came on */const ctrl=new AbortController();TEAM.ctrl=ctrl;/* Stop pressed between the last step and this line counts */if(WHOLE.halt===run)ctrl.abort();AI.busy=true;AI.ctrl=ctrl;WHOLE.cn=WHOLE_LAST;aiState('The design team is working…');wholeUI();let w=null;
    try{w=await wholeReady(run,ctrl)}finally{if(TEAM.ctrl===ctrl)TEAM.ctrl=null;if(AI.ctrl===ctrl){AI.busy=false;AI.ctrl=null}WHOLE.cn='';try{aiState('')}catch(e){}}
    /* not into a drag, a line being drawn or a box being typed in */await aiFree();if(TEAM.run!==run||teamBusy()||AI.busy)return;if(ctrl.signal.aborted){run.status='stopped';run.pause='stop';teamSave(run);wholeUI();return}wholeTake(run,w,true)}else wholeUI()}
/* what goes with the finished building, its outside, sheets, report card and record, worked out in parts on a copy, so that putting it on screen is one short step. null: something changed or
   failed meanwhile, and wholeTake does it all itself */
async function wholeReady(run,ctrl){/* its card counts the drawings (a part of the app: 013-parts.js) */if(!partHere('draw'))await partGet('draw');const t=tabs.find(x=>x.id===run.tabId);if(t!==curTab||roofMode||teamMark(S)!==run.mark)return null;const s=S;let rev=PLAN_REV;
  try{const r=await breathe(runKeep(clone(run.plan),run),wholeReadyG(run,WHOLE.c),{stopped:()=>S!==s||PLAN_REV!==rev||TEAM.run!==run||TEAM.ctrl!==ctrl||ctrl.signal.aborted,round:f=>{f();rev=PLAN_REV}});
    /* the last part and the showing are two turns: long enough for the page's own timers */await new Promise(r=>setTimeout(r,25));
    return r&&S===s&&PLAN_REV===rev?Object.assign(r.out,{plan:r.plan,S:s,rev}):null}catch(e){console.error(e);return null}}
function* wholeReadyG(run,c){const look=run.whole&&run.whole.look?lookPut(run.whole.look):null;if(!S.sheets)S.sheets=shNorm({stage:2,size:'A1'});yield;
  const D=wholeSum(run);D.sheets=yield*breathParts(()=>wholeSheets());yield;
  /* the bill and the walks are asked for more than once */const K=WHOLE_KEPT={S};try{try{K.cost=cpCalc()}catch(e){}yield;try{K.walks=yield*breathParts(()=>archWalks())}catch(e){}yield;
    try{D.card=wholeCard(D)}catch(e){console.error(e)}yield;try{S.design=wholeKeep(D,c)}catch(e){console.error(e)}}finally{if(WHOLE_KEPT===K)WHOLE_KEPT=null}
  syncFloorOut(S);return{D,look,K}}
let WHOLE_KEPT=null;
{const c0=cpCalc,w0=archWalks,a0=costCalc;costCalc=function(BS){const K=WHOLE_KEPT;return BS===undefined&&K&&K.S===S&&K.cost&&K.cost.C||a0.apply(this,arguments)};cpCalc=function(BS){const K=WHOLE_KEPT;return!BS&&K&&K.S===S&&K.cost||c0.apply(this,arguments)};archWalks=function(x){const K=WHOLE_KEPT;return!x&&K&&K.S===S&&K.walks||w0.apply(this,arguments)}}
/* why the architect drew no room, once its two steps are over; '' while they run and when there are rooms (audit, 23 Dec 2026: "3 storey office for 60 people" ended as Finished, every consultant ticked, over three empty floors) */
function wholeNone(run){const A=run.steps.filter(s=>s.disc==='arch'&&s.id!=='arch.desks');if(!A.length||A.some(s=>s.state==='wait'||s.state==='work'))return'';const b=run.plan&&run.plan.bld;if(!b||(b.typical||[]).concat(...b.levels.map(l=>l.base||[])).some(o=>o.t==='room')&&!A.some(s=>s.id==='arch.rooms'&&!s.n&&s.err.length))return wholeBare(run);
  const e=A.flatMap(s=>s.err)[0];return e?aiPlain(String(e).replace(/^(#\d+ )?plan_(core|floor): /,'')):'the floor planner drew no rooms'}
/* the desks of an office against those asked for, null when nobody asked for any or they are not to be drawn */
const wholeDeskN=(b,O)=>b.levels.reduce((t,l)=>t+O(l).reduce((a,q)=>a+(q.t==='item'&&q.cat==='Workstation'?+q.seats||1:0),0),0);
function wholeSeats(run,plan){const w=run.whole||{},st=w.st,b=plan&&plan.bld,o=b&&b.arch&&b.arch.opts;if(!(w.desks>0)||w.tenant||!st||!o||o.furniture===false||ivModel(st).kind!=='office')return null;
  return{got:wholeDeskN(b,l=>plan===S&&l.id===b.active&&!roofMode?S.objs:(l.unique?l.base||[]:b.typical||[]).concat(l.fit||[])),ask:w.desks,N:interviewBrief(st)}}
const wholeOnly=q=>{const z=(q.N.options||{}).size,n=q.N.options.storeys||1;return`${q.got?`only ${ivF(q.got)}`:'none'} of the ${ivF(q.ask)} desks you asked for fit${q.got===1?'s':''} on ${Array.isArray(z)?`${n>1?'floors':'a floor'} of ${z.map(v=>(+v>999?v/1000:+v).toFixed(1)).join(' x ')} m`:n>1?'floors of this size':'a floor of this size'}`};
/* the floor that takes them, of the same proportions: tried and counted on a plan of its own, never worked out by a rule of thumb. '' when none of these tries does */
function wholeWould(q){const pf=briefCommands(q.N).find(c=>c.do==='plan_floor'),z=pf&&pf.size;if(!Array.isArray(z))return'';let k=1;for(let i=0;i<6;i++){k*=1.25;const size=z.map(v=>Math.round(v*Math.sqrt(k)*(+v>999?0.001:1)));
    const n=teamIn({plan:blankPlan()},()=>{const r=aiRun([Object.assign({},pf,{size})]);if(r.err.length)return 0;syncFloorOut(S);return wholeDeskN(S.bld,l=>floorObjsOf(S,l.id)||[])});if(n>=q.ask)return`${q.N.options.storeys>1?'Floors':'A floor'} of about ${size.join(' x ')} m would take them (tried)`}return''}
/* fewer than one desk in ten: a building with stairs and toilets and next to nobody at work is no answer to the brief. Since a small floor takes one stair (468-arch-one.js) 14 x 10 m for 60 people was drawn
   with 3 desks and told as finished (29 Dec 2026). One in ten is a starting value. Asked at every save of the run, worked out once */
const WHOLE_BARE=new WeakMap();
function wholeBare(run){if(!WHOLE_BARE.has(run)){const q=wholeSeats(run,run.plan);let t='';if(q&&q.got<q.ask*0.1){let w='';try{w=wholeWould(q)}catch(e){console.error(e)}t=`${wholeOnly(q)}, once the stairs, lift, toilets and corridor are in${w?'. '+w:''}`}WHOLE_BARE.set(run,t)}return WHOLE_BARE.get(run)}
/* fewer than half: drawn, and the first words say so */
function wholeFew(run){const q=wholeSeats(run,S);return q&&q.got<q.ask*0.5?ivCap(wholeOnly(q))+'. Larger floors, more storeys or fewer people would close the gap.':''}
/* stopped there: the plan stays as it was, the brief stays open to change, and the reason is said in the chat */
function wholeEmpty(run){const c=WHOLE.c;if(TEAM.run===run)teamDrop();Object.assign(WHOLE,{run:null,done:null,pre:null,at:{}});wholeHide();if(c&&c.stage!=='done'){c.stage='ask';try{ivKeep()}catch(e){}}
  aiAddMsg('ai',`Stopped: the floors and rooms could not be drawn, so nothing else was designed and your plan is as it was.\nWhy: ${run.whole.none.replace(/[.\s]+$/,'')}.\nChange the size of the floor, the number of floors or the people in the brief, then press Design the whole building again.`);if($('#ai-panel').hidden)aiOpen();try{ivDraw(true)}catch(e){}
  /* the reason in view, with the brief to change right under it */const show=()=>{const e=[...document.querySelectorAll('#ai-log .ai-m')].pop(),L=$('#ai-log');if(e&&L)L.scrollTop+=e.getBoundingClientRect().top-L.getBoundingClientRect().top-8};show();setTimeout(show,250)}
/* Continue: after Stop, or after the page was closed or reloaded part way. The time counts only while the team works */
function wholeOnAgain(){const run=WHOLE.run,w=run&&run.whole;if(!run||teamBusy()||AI.busy||!aicSettled())return;WHOLE.t0=Date.now()-(w.used||0);WHOLE.end=0;wholeUI(true);
  const steps=teamSteps({rooms:true,ai:false,brief:run.brief}).filter(s=>s.disc!=='arch').concat(w.ao?wholeArch(WHOLE.c||{st:w.st||interviewStart(run.brief.prompt,{})},w.ao):[],w.tenant||!w.ao?[]:wholeDesks());wholeOn(run,steps)}
{const base=teamLoad;teamLoad=async function(){const had=TEAM.run;await base.apply(this,arguments);const r=TEAM.run;if(had||!r||!r.whole||WHOLE.run)return;Object.assign(WHOLE,{run:r,c:IV.by[(tabs.find(t=>t.id===r.tabId)||{S:{}}).S.pid]||null,pre:null,at:r.whole.ao?{}:{arch:{t0:0,t1:0,kept:true}},tenant:!!r.whole.tenant,desks:r.whole.desks,ivMs:r.whole.iv||0,t0:Date.now()-(r.whole.used||0),end:Date.now(),done:null,open:!PHONE()});
  toast(r.status==='done'?'The whole building is ready: press Show what is done.':'The whole building was being designed when the page closed. Press Continue to go on.');wholeUI()}}
/* the architect's two steps, as the design team has them (468), given the interview's answers in place of the team's own reading of the words */
const wholeArch=(c,o)=>wholeSteps(c,o);/* 480-interview-f-check.js */
/* once the columns stand: the architect's benches off them, before the services are laid to the desks (463-struct-f-desks.js). Not on floors a person drew or kept: those stay as they are, and the card counts a place with a column in it */
const wholeDesks=()=>[{id:'arch.desks',disc:'arch',stage:1,label:'Benches clear of the columns',needs:['struct.grid'],plan:()=>({cmds:[{do:'desks_clear'}],notes:[]})}];
/* the floors and the core are planned in small parts before the architect's step draws them */
function wholeSoft(io,run){const got=new Map(),known=new Map(),apply=io.apply,plan=io.plan;const step=async(id,cmds)=>{if(!io.stopped())got.set(id,await breathStep(run,cmds||[],io.stopped))};
  /* what each step would draw is worked out in parts too: the ways of the trays and of the pipes to the tanks are long to find */
  io.plan=s=>{const p=known.get(s.id);known.delete(s.id);return p||plan(s,run)};
  io.prime=async s=>{if(s.disc!=='arch'){const r=await breathe(run.plan,breathParts(()=>plan(s,run)),{stopped:io.stopped,most:BREATH_MS.turn});if(r)known.set(s.id,r.out);return}if(!/^arch\.(?:core|rooms)$/.test(s.id))return;const p=plan(s,run);known.set(s.id,p);await step(s.id,p&&p.cmds)};
  /* the systems of a wave are laid out one after the other, each round the last, so this waits until the one before is drawn */
  io.ready=async p=>{if(p.cmds.some(c=>c&&/^(?:design_services|elec_lighting)$/.test(c.do)))await step(p.id,p.cmds)};
  io.review=async()=>{const r=await breathReview(run.plan,{stopped:io.stopped});return r?teamReview(run,r):{issues:[]}};
  io.apply=(d,c,m)=>{const id=m&&(m.step||m.soon),g=id&&got.get(id);if(g)got.delete(id);return breathReady(g,()=>apply(d,c,m))}}
/* teamGo (477) with this run's own steps: after a reload, Design team carries on with its own */
async function wholeGo(run,steps){if(!run||teamBusy()||AI.busy)return;const ctrl=new AbortController();TEAM.ctrl=ctrl;AI.busy=true;AI.ctrl=ctrl;aiState('The design team is working…');teamUI();
  const io=Object.assign(teamIO(run,{ctrl,steps,save:r=>{r.whole.used=Date.now()-WHOLE.t0;/* no rooms, no building: the others would only be ticked off over an empty plan */const w=wholeNone(r);if(w){r.whole.none=w;ctrl.abort()}return teamSave(r)},show:teamUI,tick:teamTick}),{breathe:true});io.sleep=ms=>new Promise(r=>{const t=setTimeout(r,ms||16);ctrl.signal.addEventListener('abort',()=>{clearTimeout(t);r()},{once:true})});
  wholeSoft(io,run);
  try{if(navigator.locks&&navigator.locks.request)await navigator.locks.request('storeybook-team',{ifAvailable:true},async l=>{if(!l){run.status='paused';run.pause='other';run.why='A design team is running in another StoreyBook window.';return}await teamRun(run,io)});else await teamRun(run,io)}
  catch(e){console.error(e);run.status='paused';run.pause='bug';run.why='Something went wrong: '+String(e.message||e)}
  finally{run.whole.used=Date.now()-WHOLE.t0;TEAM.ctrl=null;AI.busy=false;AI.ctrl=null;try{aiState('')}catch(e){}}}
/* the result on the plan, as one preview. A plan changed or closed while the team worked is left alone: the result opens in a new tab */
/* soft: straight after a run, putting the plan on the page, the first look at it in 3D and the review of it are three turns, as each takes a second or so for a large building. Pressed by a person it is all done at once */
function wholeTake(run,w,soft){run=run||WHOLE.run;if(!run||teamBusy())return;const t=tabs.find(x=>x.id===run.tabId);if(t&&t!==curTab)switchTab(t);/* a change from a connected AI that came while the run was stopped: settled before the two plans are compared */if(!aicSettled()){wholeUI();return}if(roofMode)exitRoof();
  const same=!!t&&teamMark(S)===run.mark,ours=same&&aiStillPre(WHOLE.pre);let where='',pre;
  if(ours){pre=WHOLE.pre;/* and in the plan Undo goes back to */runFold(pre,run,S);AI.pending=null}
  else{if(!same){newTab(Object.assign(blankPlan(),{name:(run.tabName||'Plan')+' (whole building)'}),true);where=t?'You changed the plan while the team worked, so the result is in a new tab and your plan is as you left it.\n':'The plan the team began from is no longer open, so the result is in a new tab.\n'}pre=aiPre()}
  if(w&&!(same&&!roofMode&&w.S===S&&w.rev===PLAN_REV))w=null;const R=w?w.plan:clone(run.plan);R.pid=S.pid=S.pid||uid();if(!same)R.name=S.name;else if(!w)runKeep(R,run);blkRunTake(R,same);const C=teamCount(pre.S,R);
  /* the bill is known already: the panel need not measure it again */if(w){const K=WHOLE_KEPT=Object.assign({},w.K,{S:R});Promise.resolve().then(()=>{if(WHOLE_KEPT===K)WHOLE_KEPT=null})}
  ensureBld(R);S=R;curTab.S=S;syncFloorIn(S);$('#pname').value=S.name;PLAN_REV++;clashDirty=svcClashDirty=true;svcDropRebase();RS=null;markDirty();
  /* the outside, last of all: nothing the team laid out is laid out differently for it (483-look.js) */WHOLE.look=w?w.look:run.whole&&run.whole.look?lookPut(run.whole.look):null;
  drvTaken(run,pre);
  /* the set of the detailed design, unless the person has chosen one */if(!S.sheets)S.sheets=shNorm({stage:2,size:'A1'});
  /* the card and the record are made on the result itself, before it is shown: Undo takes them away with it */if(w)WHOLE.done=w.D;else{WHOLE.done=wholeSum(run);WHOLE.done.sheets=wholeSheets();try{WHOLE.done.card=wholeCard(WHOLE.done)}catch(e){console.error(e)}try{S.design=wholeKeep(WHOLE.done,WHOLE.c)}catch(e){console.error(e)}}
  const words=where+wholeReply(run);if(!C.n){aiAddMsg('ai',words+'\nNothing on the plan was changed.')}
  else{/* made by the app itself: a preview, not an AI preview (579) */AI.nextOwn=true;aiShow(pre,words,[wholeSay(run)],[],run.brief.prompt,null,0);AI.pending.n=C.n;AI.pending.issues=teamMust(run.issues).map(i=>i.text);AI.pending.say=wholeSay(run);aiBar();render();WHOLE.pend=AI.pending;WHOLE.kept=false;if(!soft)wholeLook();}
  /* a building just made opens in the Building view, so the plan behind it was never framed: the first time 2D is opened, it is */const fit2=()=>{WHOLE.fit=C.n&&run.whole&&run.whole.ao&&is3D?S.pid:null},/* framed again now that the windows and bars stand where they will: only the camera moves */frame=()=>{if(is3D&&bldView&&T3&&T3.framed)frame3D('persp')};fit2();
  WHOLE.last=run;{const c=WHOLE.c;if(c){c.stage='done';c.ways=c.ways||[];c.pend=AI.pending;try{ivKeep();ivDraw(true)}catch(e){}}}
  WHOLE.pre=null;if(TEAM.run===run)teamDrop();WHOLE.run=null;WHOLE.shown=true;WHOLE.rev=PLAN_REV;/* the team's last review was of its own copy: done once on the plan itself, or the Review tab says the plan has changed when nobody touched it */const v0=is3D+'|'+bldView,mine=soft?DRV.soon={S}:null;try{drvPanel();drvBadge()}catch(e){console.error(e)}wholeUI();
  const review=()=>drvSoon(true).catch(e=>console.error(e));if(!soft){review();frame();return}
  setTimeout(()=>{/* another plan was opened meanwhile */const here=()=>S===R&&curTab.S===R;try{if(here()&&C.n){/* the person has turned to another view in that moment: theirs stays */if(v0===is3D+'|'+bldView&&!WALK.on){wholeLook();fit2();frame()}else wholeLook(true)}}catch(e){console.error(e)}setTimeout(()=>{if(DRV.soon===mine)DRV.soon=null;if(here())review()},60)},25)}
/* once, and only for that building: a view the person has set afterwards is never moved, nor is the view of a plan that was already drawn */
{const s3=set3D;set3D=function(on){const r=s3.apply(this,arguments);if(!is3D&&WHOLE.fit){const mine=WHOLE.fit===S.pid;WHOLE.fit=null;if(mine&&S.objs.some(o=>o.t==='room')){/* the plan was hidden: its size on the screen first, or the floor is fitted to a width that is not there */resize();fit()}}return r}}
/* Stop: what is finished is kept on the run. Show what is done puts it on the plan the same way; Discard keeps the plan as the interview left it */
function wholeStop(){WHOLE.halt=TEAM.run;if(TEAM.ctrl)TEAM.ctrl.abort();else if(WHOLE.at.arch&&!WHOLE.at.arch.t1&&AI.ctrl)AI.ctrl.abort()}
function wholeDrop(){const run=WHOLE.run;if(teamBusy())return;if(run&&aiStillPre(WHOLE.pre))runFold(WHOLE.pre,run,S);if(run&&TEAM.run===run)teamDrop();WHOLE.run=null;WHOLE.pre=null;WHOLE.done=null;wholeHide()}
/* the run in numbers: kept after the run itself is gone, for the panel's last view and the report */
function wholeSum(run){const s=teamSum(run);return Object.assign(s,{ms:(WHOLE.end||Date.now())-WHOLE.t0,iv:WHOLE.ivMs,tenant:!!WHOLE.tenant,desks:WHOLE.desks||null,first:run.first||{must:0,should:0},end:run.end||'',brief:run.brief,
  open:run.issues.filter(i=>i.sev!=='note').map(i=>({disc:i.disc,sev:i.sev,floor:i.floor||'',text:aiPlain(i.text)})).slice(0,80),
  steps:run.steps.map(x=>({id:x.id,disc:x.disc,stage:x.stage,label:x.label,state:x.state,n:x.n,ms:(WHOLE.at[x.id]&&WHOLE.at[x.id].t1||0)-(WHOLE.at[x.id]&&WHOLE.at[x.id].t0||0)}))})}
const wholeSec=ms=>{if(ms<500)return'under 1 s';const s=Math.round(ms/1000);return s<60?s+' s':Math.floor(s/60)+' min '+String(s%60).padStart(2,'0')+' s'};
function wholeReply(run){const s=teamSum(run),few=wholeFew(run),L=[...(few?[few]:[]),`The whole ${WHOLE.tenant?'floor':'building'} has been designed, stage 1 and stage 2, with no AI, in ${wholeSec((WHOLE.end||Date.now())-WHOLE.t0)}.`,
  (WHOLE.at.arch&&WHOLE.at.arch.kept?'Architecture: the floors and rooms you had drawn, kept as they were.':WHOLE.tenant?'Architecture: the rooms from your brief.':'Architecture: the service core, then the floors and rooms from your brief.'+(WHOLE.again?' '+WHOLE_AGAIN:''))+(WHOLE.tenant?' Then the air-conditioning, water and electrical'+(COST_AI?' and cost':', and the quantities'):' Then structure, mechanical, plumbing, fire protection and electrical'+(COST_AI?' and cost':', and the quantities'))+', each by StoreyBook\'s own steps.',
  `Review: ${s.found} issue${s.found===1?'':'s'} found, ${s.closed} closed in ${s.rounds} round${s.rounds===1?'':'s'}. ${s.must?`${s.must} must-fix left.`:'No must-fix issue left.'} ${s.should} to look at${s.note?` and ${s.note} small note${s.note===1?'':'s'}`:''}.`];
  teamMust(run.issues).slice(0,5).forEach(i=>L.push(`• ${TEAM_NAMES[i.disc]}${i.floor?', '+i.floor:''}: ${aiPlain(i.text)}`));if(s.must>5)L.push(`• and ${s.must-5} more`);
  /* the benches moved off the columns, and the places lost */run.steps.filter(s=>s.id==='arch.desks').forEach(s=>L.push(...(s.notes||[]).filter(t=>/^(?:Benches clear|The shelving)/.test(t))));/* floor no room took (480-interview-g-fit.js) */{const a=S.bld&&S.bld.arch&&S.bld.arch.opts;if(a&&(a.snug||a.spread)&&!(WHOLE.at.arch&&WHOLE.at.arch.kept)){const N=WHOLE.c&&WHOLE.c.st?interviewBrief(WHOLE.c.st):null,t=ivLeftSay(!!(N&&N.sizeApp),!!(WHOLE.c&&WHOLE.c.st&&WHOLE.c.st.fit&&a.snug));if(t)L.push(t)}}
  /* rooms the person asked for that found no place: they are named, never dropped without a word (24 Dec 2026, a guardhouse of 100 m²) */{let R=[];try{R=(archAreas()||{rows:[]}).rows.filter(r=>r.k!=='open'&&!r.app&&r.n<r.qty)}catch(e){console.error(e)}if(R.length)L.push(`Asked for and not placed, as the floor has no room left: ${R.slice(0,12).map(r=>r.name+(r.qty>1?`, ${r.qty-r.n} of ${r.qty}`:'')).join('; ')}${R.length>12?`; and ${R.length-12} more`:''}. A larger floor, or fewer rooms, would do.`)}
  if(WHOLE.look)L.push(lookSay(WHOLE.look));
  {const x=wholeAsked(run.brief.prompt);if(x.length)L.push(wholeAskedSay(x));const m=wholeMains(run.brief.prompt);if(m)L.push(m)}
  /* the site as it was drawn, and what of it is not there */{const c=WHOLE.c,N=c&&c.st?interviewBrief(c.st):null,bad=N?ivSiteBad(N).filter(q=>!(q.id==='parking'&&N.siteplan.parking&&N.siteplan.parking.kind==='basement')):[],rows=N&&!bad.some(q=>!q.hall)?ivSiteSay(N):[];/* a hall is inside */const hall=bad.filter(q=>q.hall),out=bad.filter(q=>!q.hall);if(hall.length)L.push('Not as you asked:',...hall.map(q=>'• '+q.text),'• '+ivSiteWays(N,hall));else if(N){const h=ivSiteSay(N,true);if(h.length)L.push('Seats in the hall:',...h.map(q=>'• '+q))}if(out.length)L.push('Not as you asked, outside:',...out.map(q=>'• '+q.text));else if(rows.length)L.push('Outside:',...rows.map(q=>'• '+q));const no=N?ivShapeSay(N).concat(N.cannot||[]).filter(q=>!(q.id==='roof'&&L.some(l=>l.startsWith('Asked for and not drawn')&&/roof|garden|terrace|solar/i.test(l)))&&!(q.id==='car'&&N.siteplan.parking&&N.siteplan.parking.kind==='basement')):[];if(no.length)L.push('Not drawn yet, or not checked:',...no.map(q=>'• '+q.text))}
  L.push(askOr('Accept keeps all of it; Undo takes all of it back, to the plan before the brief was drawn.','It is in the plan as one change: Undo, at the top, takes all of it back, to the plan before the brief was drawn.'),TEAM_ADV);return L.join('\n')}
/* asked for in the sentence and not on the plan (audit, 23 Dec 2026: parking, a roof garden and a budget were dropped without a word). Each has the words that ask for it and what on the plan would answer it.
   Only named here; nothing is drawn for them */
const WHOLE_ASK=[
  {rx:/\b(?:(\d[\d,]*)\s+)?(?:(?:basement|underground|open|surface|multi-?stor(?:e?y|ied))\s+)?(?:car\s?-?parks?(?:ing)?|parking|car\s+(?:lots?|spaces?|bays?))(?:\s+(?:lots?|spaces?|bays?))?/i,site:1,park:1,made:/car ?park|parking/i,say:(m,t)=>/basement|underground/i.test(m[0])||/\bbasement (?:for|with) (?:car ?)?park/i.test(t)?m[0]+(S.bld.levels.some(l=>l.kind==='B')?' (the basement floor is there, empty)':''):m[0]},
  {rx:/\b(?:roof|sky|rooftop)[\s-]?(?:top\s+)?(?:gardens?|terraces?)\b|\bgreen roofs?\b/i,made:/garden|terrace|green roof/i,done:m=>/^green roof/i.test(m[0])&&roofOf(S.bld)==='green'},
  {rx:/\b(?:solar|pv|photovoltaic)\s+(?:panels?|modules?|roof)\b/i,made:/solar|\bpv\b/i},{rx:/\bswimming pools?\b/i,site:1,made:/pool/i},{rx:/\bloading bays?\b/i,site:1,made:/loading/i},{rx:/\blandscap(?:e|ed|ing)\b/i,site:1,made:/tree|planter|garden|shrub/i},
  {rx:/(?:\bbudget\b[^.;\d]{0,24}?)?((?:S\s?|US\s?)?\$|SGD\s?|USD\s?)\s?(\d[\d.,]*\d|\d)\s?(million|mil|mln|billion|bn|m|k)?\b|\bbudget\b/i,made:null,say:m=>m[2]?`the budget of ${m[1].replace(/\s/g,'')}${m[2]}${m[3]?(/^(k|m|bn)$/i.test(m[3])?m[3]:' '+m[3]):''} (the cost plan is not held to it)`:'the budget (the cost plan is not held to it)'}];
/* rising mains and hose reels: the app lays them out (469-fire-a-layout.js); what the rules in use call for and is still not on the plan is named (docs/rules/mechanical.md: MEC-01, MEC-02, MEC-43). '' when they are on the plan */
function wholeMains(text){const t=String(text||''),names=dsEach(O=>O.map(o=>o.t==='room'?'':[o.label,o.name,o.code].join(' '))).flat().concat((S.bld.cores||[]).map(o=>[o.label,o.name].join(' '))),has=rx=>names.some(n=>rx.test(n)),m=v=>(v/1000).toFixed(1)+' m',L=[],/* the storeys with rooms and no hose reel; all of them reads as before */hr=dsEach((O,f)=>O.some(o=>o.t==='room')?[f,O.some(o=>o.t!=='room'&&/hose ?reel/i.test([o.label,o.name].join(' ')))]:null).filter(Boolean),no=hr.filter(q=>!q[1]).map(q=>q[0]),reel=hr.length?no.length>0:!has(/hose ?reel/i),main=!has(/\b(dry|wet) ?(riser|rising main)\b/i),
    small=/\bguard ?(house|post)|bin cent(re|er)/i.test(t)?', unless this is the kind of small standalone building that rule exempts, such as a guardhouse or a bin centre':'';if(reel)L.push(`hose reels on ${no.length<hr.length?no.join(', '):'every storey'} (rule MEC-43${small})`);
  if(WHOLE.tenant)return[reel?`Not drawn: ${L[0]}. The building may have them already.`:'',main?'Whether it needs a rising main (rules MEC-01 and MEC-02) depends on the height of the building, which is not known here.':''].filter(Boolean).join(' ');
  const lv=S.bld.levels,up=lv.filter(l=>l.kind!=='B').length,bs=lv.length-up,top=up?plantTop({storeys:up}):0,/* purpose group I, a house, is outside MEC-01 */house=/\b(bungalow|semi-?detached|terraced? house|landed house|villa)\b/i.test(t);let say='';
  if(main){if(top>60000)L.push(`a wet rising main, as the top storey is ${m(top)} up, over 60 m (rule MEC-02)`);else if(top>10000&&!house)L.push(`a dry rising main, as the top storey is ${m(top)} up, over 10 m and not over 60 m (rule MEC-01)`);if(bs&&!house&&!(top>10000&&top<=60000))L.push('a dry rising main for the basement (rule MEC-01)');
    if(up>1)say=top>10000||house?' That height is':` No rule in use asks for a rising main ${bs?'above ground ':''}at ${m(top)}, the height of the top storey, as it is not over 10 m (rule MEC-01). That height is`;if(say)say+=' measured from the first storey\'s floor: the rule counts from the level of the fire engine accessway, which is not known here.'}
  return L.length?`Called for by the rules in use and not drawn: ${L.join('; ')}.${say}`:say.trim()}
function wholeAsked(text){const t=String(text||'').replace(/\s+/g,' '),names=[];if(!t)return[];ensureBld(S);syncFloorOut(S);S.bld.levels.forEach(l=>(floorObjsOf(S,l.id)||[]).forEach(o=>names.push(o.t==='text'?o.text:o.label||o.name)));(S.bld.roofFit||[]).concat(S.bld.cores||[]).forEach(o=>names.push(o.t==='text'?o.text:o.label||o.name));
  /* what stands outside is answered by the site rows when the interview settled it */const sp=S.bld&&S.bld.siteplan,under=q=>!!(q.park&&sp&&sp.parking&&sp.parking.kind==='basement'),/* lots under the building are a floor with a name on and no lots: not drawn */site=q=>!!sp&&!!q.site&&!under(q);return WHOLE_ASK.flatMap(q=>{const m=q.rx.exec(t);if(!m||site(q)||q.done&&q.done(m)||/(?:\bno|\bwithout(?: an?| any)?|\bnot? need(?: an?| any)?|\bexisting|\bexcluding)\s+(?:\w+\s+)?$/i.test(t.slice(0,m.index))||/^\s*(?:is |are )?(?:already there|not needed)/i.test(t.slice(m.index+m[0].length))||q.made&&!under(q)&&names.some(n=>q.made.test(n||'')))return[];return[(q.say?q.say(m,t):m[0]).trim()]})}
const wholeAskedSay=L=>`Asked for and not drawn: ${L.join('; ')}. The app does not design ${L.length>1?'these':'this'} yet, so nothing on the plan stands for ${L.length>1?'them':'it'}.`;
/* owner, 23 Dec 2026 (R2): rooms previewed and not accepted are planned again, and the app says so */
const WHOLE_AGAIN='The rooms you had were planned again from the same brief, round their core, so some may have moved.';
/* what the preview is, in words a person can check: not a count of pieces */
function wholeSay(run){const n=S.bld.levels.length,rooms=dsEach(O=>O.filter(o=>o.t==='room').length).reduce((a,v)=>a+v,0),k=ds=>run.steps.some(s=>ds.includes(s.disc)&&s.state==='done'&&s.n>0),L=[`${n} floor${n===1?'':'s'}`,`${fmt(rooms)} room${rooms===1?'':'s'}`];if(k(['struct']))L.push('structure');if(k(['mech','plumb','fire','elec']))L.push('services');
  return`${run.status!=='done'?'Part of the design':WHOLE.tenant?'A whole floor':'A whole building'}: ${L.join(', ')}`}
/* how the result is first seen: the building itself, and in 2D the architecture alone. Drawn all together, the services hide the rooms. A place on one floor of a building
   has no outside of its own, so it opens on its plan */
function wholeLook(stay){if(cmp&&cmp.snapId==null)cmpClear();DISC_VIEW='';discSet('arch');if(stay)return;/* never by way of a question: a building too full for 3D here stays on its plan */if(S.bld.levels.length>1&&!WHOLE.tenant&&!d3Over('bld'))setView('bld');else if(is3D)setView('2d');const t=$('#toast');if(t)t.hidden=true}
const wholeWhere=()=>'In 2D the plan shows the architecture. For lights, sockets, ducts, pipes and the rest, choose one in the Show box.';
/* the plan with one consultant's work on show */
function wholeShow(d){if(PHONE()){WHOLE.open=false;if(!$('#ai-panel').hidden)aiClose()}if(d==='cost'){showTab('sch',true);costShow();if(!COST_AI&&costCalc().total==null&&!((S.cost||{}).plan&&cpTyped()))costGo('rate');return}if(d==='rev'){showTab('notes',true);return}if(is3D)setView('2d');discSet(d);wholeUI()}
/* Undo or Redo of a kept building: with the building gone from the plan, the panel has nothing to say */
function wholeBack(){if(WHOLE.done&&WHOLE.kept&&!S.design&&!AI.pending){wholeHide();/* and the plan is seen whole again, as after Undo of its preview */if(is3D)setView('2d');discSet('')}}
/* Accept and Undo of the whole building: the panel says which, and after Undo there is nothing left to say */
{const a=aiAccept,r=aiReject;aiAccept=function(){const mine=!!AI.pending&&AI.pending===WHOLE.pend;a.apply(this,arguments);if(mine){WHOLE.pend=null;WHOLE.kept=true;wholeMark();if(WHOLE.done)wholeUI();toast('Kept. '+wholeWhere())}};
  aiReject=function(){const mine=!!AI.pending&&AI.pending===WHOLE.pend;r.apply(this,arguments);if(mine){WHOLE.pend=null;wholeHide();if(is3D)setView('2d');discSet('')}}}
/* the next steps offered after Accept (579): with the whole building drawn, its drawings and its card in place of the hand-over to the team; with rooms only, the whole building */
{const base=wordsNext;wordsNext=function(){const out=base.apply(this,arguments),m=AI.log.slice().reverse().find(x=>x.next&&x.act);if(!m)return out;let runs=false;try{runs=dsEach(L=>L.some(svcRun)).some(Boolean)}catch(e){}
  const L=m.act.filter(a=>!/^Hand it to the design team$/.test(a.label));if(S.design&&runs)L.push({label:'Open the drawings',keep:true,run:()=>shOpen()},{label:'Report card',keep:true,run:()=>wholeCardOpen()});
  else{const c=ivNow();if(c)L.push({label:'Design the whole building',run:()=>wholeStart(c)});else L.push(...m.act.filter(a=>/^Hand it/.test(a.label)))}
  m.act=L.slice(-4);aiRenderLog();if(wordsStripOn())wordsStrip('next');return out}}
