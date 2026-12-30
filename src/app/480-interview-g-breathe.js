/* ================= long work in small parts, with the page alive (25 Dec 2026) =================
   Planning a large building takes many seconds. It used to hold the page for all of it, so that a person thought it had crashed. Here the planner's search (archPlanG, 468) and the tries of
   floor sizes (ivRunG, 480-interview-g-fit.js) are worked a few hundredths of a second at a time, and the page draws, scrolls and hears Stop in between.
   HOW. breathe() steps a generator inside teamIn (476), so the plan on screen is put aside only while a part runs and is back before anything else can happen: the work is done on a copy, and a
   person may edit, press Undo or go to another tab meanwhile. What comes of it is handed back as a plan, and only the caller puts it on screen.
   breathRun is aiRun for such a copy. aiRun cannot stop half way, so when a command needs floors planned it gives up there (BREATH.want), the planning is done in parts, and the commands are
   run again from the start with the answer ready. The same commands on the same copy give the same plan. */
let BREATH=null;
/* STARTING VALUES: ms of one part while the page shows, and while it does not */
const BREATH_MS={show:40,hide:200,/* work that is run again after each turn, and the review, which works some things out anew each time */turn:250,/* the same inside a part: giving up there costs what was done of it between its own parts */deep:600};
const breathKey=(F,o,c,saved)=>JSON.stringify([F.map(f=>[f.name,f.poly]),o,!!c,saved||null,P.wall]);
function breathPlan(floors,o,coreOnly,saved){const B=BREATH,key=breathKey(floors,o,coreOnly,saved),h=B.got[B.i];if(h&&h.key===key){B.i++;if(h.err)throw h.err;return structuredClone(h.out)}
  if(B.ready)return archAll(archPlanW(floors,o,coreOnly,saved));const plan=clone(S),at=floors.map(f=>S.bld.levels.indexOf(f.l));B.got.length=B.i;B.want={key,plan,args:[floors.map((f,i)=>({l:plan.bld.levels[at[i]],name:f.name,poly:clone(f.poly)})),clone(o),coreOnly,saved&&clone(saved)]};throw new Error('planned in parts')}
/* S must be a copy that nothing else holds: it is changed */
function* breathRun(cmds,got){const s1=clone(S);got=got||[];got.parts=got.parts||[];for(;;){const B={got,i:0,want:null,parts:got.parts,n:0,t:performance.now()},was=BREATH;let r;BREATH=B;try{r=aiRun(cmds)}finally{BREATH=was}yield;if(B.more){ivPlan(clone(s1));yield;continue}if(!B.want)return r;
    const w=B.want,res={key:w.key};ivPlan(w.plan);archWalkKept.clear();try{const g=archPlanW(...w.args);for(;;){const q=g.next();if(q.done){res.out=q.value;break}yield}}catch(e){res.err=e}got.push(res);ivPlan(clone(s1));yield}}
/* the same for work that has parts of its own: a run of duct or pipe found on a floor, a system laid out on it. What a part gave is kept; when a turn has lasted BREATH_MS.turn and has done
   something new, the work gives up, the page has its turn, and the work is run again from the start with those parts ready. keep and back: what the part did to the plan besides what it gives. same: what it gave is only read, so it need not be copied */
function breathPart(name,fn,keep,back,same){const B=BREATH;if(!B||!B.parts)return fn();const h=B.parts[B.n];if(h&&h.name===name&&h.whole){B.n++;const q=same?h.out:structuredClone(h.out);if(back)back(structuredClone(h.kept),q);/* going through what is ready does not use up the turn, up to one turn more: late in a long piece of work it took all of it, and every turn gave one new part */if(!B.new&&B.t){B.t0=B.t0||B.t;B.t=Math.min(performance.now(),B.t0+BREATH_MS.turn)}return q}
  if(B.more||B.new&&!B.ready&&performance.now()-B.t>(B.deep?BREATH_MS.deep:BREATH_MS.turn)){B.more=true;throw new Error('worked in parts')}
  const at=B.n;let out;B.deep=(B.deep||0)+1;try{out=fn()}finally{B.deep--}if(B.more)throw new Error('worked in parts');/* the parts inside it are no longer needed */B.parts.length=at;B.parts.push({name,whole:true,out:same?out:structuredClone(out),kept:keep?structuredClone(keep()):null});B.n=at+1;B.new=true;return out}
/* fn reads the plan and gives an answer: run in parts */
function* breathParts(fn){const parts=[];for(;;){const B={got:[],i:0,want:null,parts,n:0,t:performance.now()},was=BREATH;let r,e=null;BREATH=B;try{r=fn()}catch(x){e=x}finally{BREATH=was}if(!B.more){if(e)throw e;return r}yield}}
/* a turn for the page. Not a timer: a hidden tab gets one of those a second */
const breathRest=(()=>{let last=0,Q=[];const c=new MessageChannel();c.port1.onmessage=()=>{const L=Q;Q=[];L.forEach(f=>f())};return()=>new Promise(r=>{/* messages alone go before the page's own timers: a few times a second the turn is given to those. Not in a hidden tab, where timers come once a second */const n=performance.now();if(!document.hidden&&n-last>150){setTimeout(()=>{last=performance.now();r()},0);return}Q.push(r);c.port2.postMessage(0)})})();
/* work: a generator that works on S. plan: the copy it starts from. o: {soft: what the generator reads (wait) and says (say), say(text), stopped(), round(fn): runs each part}. Gives {out, plan, ms worked}, or null when stopped */
async function breathe(plan,work,o){const run={plan},soft=o.soft||{};let left=performance.now(),q=null,ms=0,told='';soft.wait=0;
  for(;;){/* the generator is dropped as it stands: ending it here would run its last lines on the plan on screen */if(o.stopped&&o.stopped())return null;const tab=curTab,keep=tab.S;q=null;
    try{(o.round||(f=>f()))(()=>teamIn(run,()=>{curTab.S=S;PLATES.clear();const t=performance.now(),most=document.hidden?BREATH_MS.hide:o.most||BREATH_MS.show;soft.wait+=t-left;try{do q=work.next();while(!q.done&&performance.now()-t<most)}finally{run.plan=S;left=performance.now();ms+=left-t}}))}finally{tab.S=keep;PLATES.clear()}
    if(!q)return null;if(q.done)return{out:q.value,plan:run.plan,ms};if(o.say&&soft.say&&soft.say!==told){told=soft.say;try{o.say(told)}catch(e){console.error(e)}}await breathRest()}}
/* ivPreFit with the page alive. true: gone through (or nothing to try). false: stopped. plan: another plan than the one on screen to start from */
async function ivPreSoft(c,o){const J=o.plan?teamIn({plan:clone(o.plan)},()=>ivPreJob(c)):ivPreJob(c);if(!J)return true;const soft={},cmds=teamIn({plan:clone(J.plan)},()=>briefCommands(J.b));
  try{const r=await breathe(J.plan,ivRunG(J.b,cmds,false,J.quick,soft),Object.assign({soft},o));if(!r)return false;ivPreKeep(c,J.b,r.out)}catch(e){console.error(e)}return true}
/* the architect's step of a design team run, planned in parts before the team draws it. Gives what the step then finds ready, for breathReady */
async function breathStep(run,cmds,stopped){const got=[];if(!cmds.some(c=>/^(?:plan_(?:core|floors?)|design_services|elec_lighting)$/.test(c&&c.do||'')))return got;const soft={};await breathe(clone(run.plan),breathRun(cmds,got),{soft,stopped});return got}
const breathReady=(got,fn)=>{const was=BREATH;BREATH=got&&(got.length||got.parts&&got.parts.length)?{got,i:0,want:null,ready:true,parts:got.parts,n:0}:null;try{return fn()}finally{BREATH=was}};
/* the design review in parts. plan: a copy, or a plan nobody else holds. Gives what drvRunAll gives, or null when stopped */
const breathReview=async(plan,o)=>{const r=await breathe(plan,(function*(){drvTouch();return yield*drvRunG()})(),Object.assign({most:BREATH_MS.turn},o));return r&&r.out};
/* the plan on screen looked over again without holding the page. A change to the plan or another plan on screen ends it: the Review tab then says that the plan has changed, as it has.
   A change is what drvSig sees. PLAN_REV also counts work on a copy (the marks of the brief that the Review tab shows, the consultants' notes) and pressing Accept, which change nothing: on a slow
   computer these came while it was still looking, ended it, and the tab said "the plan has changed" of a building nobody had touched (26 Dec 2026).
   wait: when the assistant is set to work meanwhile, it begins again once that is over, if the plan is still as it was. Who asks while one is going on (the consultants' notes) is given that one's
   answer: two at once took twice as long */
async function drvSoon(wait){const at=DRV.soon;if(!wait&&at&&at.S===S&&at.p&&!teamBusy()&&!AI.busy)return at.p;const me=DRV.soon={S};me.p=new Promise(r=>{me.end=r});let ok=false;try{return ok=await drvSoonIn(me,wait)}finally{me.end(ok);if(DRV.soon===me){DRV.soon=null;drvPanel()}}}
async function drvSoonIn(me,wait){const s=S,busy=()=>teamBusy()||AI.busy;for(;;){const sig=me.sig=drvSig(),cost=drvCostSig();let rev=PLAN_REV;const same=()=>{if(S!==s)return false;if(PLAN_REV!==rev){if(drvSig()!==sig)return false;rev=PLAN_REV}return true};
  const r=await breathReview(clone(S),{stopped:()=>busy()||!same(),round:f=>{const mine=WHOLE.rev===PLAN_REV;f();if(mine)WHOLE.rev=PLAN_REV;rev=PLAN_REV}});if(!same())return false;
  if(r){DRV.res=r;drvMark();/* a rate typed meanwhile: the cost lines are written again */if(DRV.cost!==cost){DRV.cost=cost;DRV.S=null}DRV.soon=null;drvPanel();drvBadge();return true}
  if(!wait)return false;me.end(false);while(busy()){await new Promise(r=>setTimeout(r,300));if(!same())return false}}}
