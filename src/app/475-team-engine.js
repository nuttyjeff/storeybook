/* ================= the AI design team: the run engine =================
   One prompt to one coordinated building (goal, 18 Dec 2026). The brief first, then the steps of stage 1 (schematic design) and stage 2 (detailed
   design), then review rounds until no "must" issue is left or the rounds are used up. This file knows nothing about the plan, the page or the AI:
   everything it needs comes in as io, so every path is tested with stubs (test/release/checks/smoke/team.mjs). 476-team-agents.js is the StoreyBook
   side of io, 477-team-view.js the window.

   DESIGN_STEPS.push({id:'<disc>.<what>',disc,stage:1|2,label,needs:[ids],plan(ctx)->{cmds:[...],notes:[...]}}): any stream registers its own steps.
     ctx: {brief, request, stage, step, plan, S, issues, run}. ctx.brief: {use, storeys, basements, size:[w,d] m, area and people of EACH floor, area_m2 and people_total in all, site_w, site_d, text}.
   REVIEW_CHECKS is the same idea for the review (474). Both lists are var on purpose: whichever file loads first makes the list.

   How a run goes
     wave      the steps that can go next together: their needs are done, and they share a stage and a group (architecture; then structure; then the four
               services disciplines side by side; then cost). Every step of a wave sees the same snapshot of the plan. Their commands are then run one
               discipline after another in the fixed order TEAM_ORDER, and io.apply refuses what is not that discipline's to touch (a conflict).
     round     io.review() lists the issues. Each discipline with a "must" issue gets only its own, all at once; the corrections are run in the same
               fixed order. A round that leaves more "must" issues than it found is taken back.
   With no AI a step's commands are its plan(ctx) and a correction is the review's own fix. With AI the discipline's agent answers instead, starting
   from the same proposal; when an agent's answer cannot be used, the proposal or the fix stands in and the run says so.
   A lost connection, a refused passcode, a used-up allowance or the user's own limit pauses the run: answers already received are kept (run.hold)
   and nothing already done is asked for or paid for twice. */
var DESIGN_STEPS=DESIGN_STEPS||[];
var REVIEW_CHECKS=REVIEW_CHECKS||[];
const TEAM_ORDER=['arch','struct','mech','plumb','fire','elec','cost'];
const TEAM_NAMES={arch:'Architecture',struct:'Structure',mech:'Mechanical',plumb:'Plumbing',fire:'Fire protection',elec:'Electrical',cost:'Cost'};
const TEAM_GROUP={arch:0,struct:1,mech:2,plumb:2,fire:2,elec:2,cost:3};
const teamRank=d=>{const i=TEAM_ORDER.indexOf(d);return i<0?TEAM_ORDER.length:i};
/* limits: starting values, not rules; the user sets them in the window */
const TEAM_LIMITS={rounds:4,usd:4,requests:40};
/* a run's record: plain data, so it can be stored after every step and picked up after a reload */
function teamNew(steps,o){o=o||{};const L=Object.assign({},TEAM_LIMITS,o.limits||{}),top=o.stages===1?1:2,seen=new Set();
  return{v:1,id:o.id||String(Date.now()),mode:o.mode==='ai'?'ai':'auto',stages:top,brief:o.brief||{},limits:L,status:'new',why:'',phase:'steps',wave:0,
    steps:steps.filter(s=>s&&s.id&&TEAM_ORDER.includes(s.disc)&&(+s.stage||1)<=top&&!seen.has(s.id)&&seen.add(s.id)).map(s=>({id:s.id,disc:s.disc,stage:+s.stage===2?2:1,label:String(s.label||s.id),needs:(s.needs||[]).slice(),state:'wait',by:'',n:0,notes:[],err:[]})),
    rounds:[],issues:[],closed:0,seen:{},conflicts:[],log:[],hold:null,
    usage:{requests:0,input:0,output:0,cache_read:0,cache_write:0,usd:0,guessed:0}}}
/* the steps that go next, or []: all with their needs met, of the lowest stage and group among those */
function teamNext(run){const S=run.steps,by=new Map(S.map(s=>[s.id,s])),wait=S.filter(s=>s.state==='wait'||s.state==='work');if(!wait.length)return[];
  const over=s=>s.state==='done'||s.state==='skip'||s.state==='fail',key=s=>s.stage*10+TEAM_GROUP[s.disc];
  let ready=wait.filter(s=>s.needs.every(n=>!by.has(n)||over(by.get(n))));
  if(!ready.length){/* steps that wait for each other: the earliest goes first, and says so */const f=wait.slice().sort((a,b)=>key(a)-key(b)||teamRank(a.disc)-teamRank(b.disc))[0];f.notes.push('Its needs wait for each other, so it went first.');ready=[f]}
  const k=Math.min(...ready.map(key));return ready.filter(s=>key(s)===k).sort((a,b)=>teamRank(a.disc)-teamRank(b.disc))}
/* one issue known again in the next review: its own id is used when the check says it is stable; otherwise what it is about */
const teamKey=i=>i.key||[i.disc,i.rule||'',i.floor||'',(i.ids||[]).length?(i.ids||[]).slice().sort().join('+'):String(i.text||'').replace(/[\d.,]+/g,'#')].join('|');
const teamMust=L=>L.filter(i=>i.sev==='must');
/* what went wrong with a request: 'stop' the user, 'net' the line, 'busy' the service, 'refused' a passcode, an allowance or a setting, 'bad' the answer */
function teamErrKind(e){if(e&&e.kind)return e.kind;if(e&&e.name==='AbortError')return'stop';const m=String(e&&e.message||e);
  if(/passcode|\b40[13]\b|used today|daily|API key|Pick a model|not set up|cannot use the shared|credit/i.test(m))return'refused';
  if(/overloaded|\b(429|500|502|503|529)\b|rate.?limit/i.test(m))return'busy';
  if(/Failed to fetch|NetworkError|Load failed|connection dropped|network|could not reach|offline/i.test(m))return'net';return'bad'}
class TeamPause extends Error{constructor(kind,why){super(why);this.kind=kind}}
/* run it, or carry on with one that stopped. Gives back the same record with status done, paused or stopped; never throws.
   io: plan(step,run)->{cmds,notes} · ask(disc,job,run)->Promise{commands,reply,usage} · guess(disc,job,run)->{usd} (the most the request can cost)
       agents(disc)->true when an AI agent does this discipline · apply(disc,cmds,meta)->{n,err,conflicts} · review(run)->{issues} · snap()->token,
       back(token) · save(run) · show(run) · stopped()->bool · sleep(ms) */
async function teamRun(run,io){const show=()=>{try{io.show&&io.show(run)}catch(e){console.error(e)}},save=async()=>{try{io.save&&await io.save(run)}catch(e){console.error(e)}},sleep=io.sleep||(ms=>new Promise(r=>setTimeout(r,ms)));
  const say=t=>{run.log.push(String(t));if(run.log.length>400)run.log.splice(0,run.log.length-400)},halt=()=>{if(io.stopped&&io.stopped())throw new TeamPause('stop','Stopped.')};
  run.status='running';run.why='';show();
  /* the answers of one wave or round, all asked for at once. An answer already in run.hold is not asked for again */
  const ask=async(tag,jobs)=>{if(!run.hold||run.hold.tag!==tag)run.hold={tag,got:{}};const H=run.hold,todo=jobs.filter(j=>!H.got[j.disc]);
    if(todo.length){const most=todo.reduce((a,j)=>a+Math.max(0,+((io.guess&&io.guess(j.disc,j,run))||{}).usd||0),0),u=run.usage,L=run.limits;
      if(u.requests+todo.length>L.requests)throw new TeamPause('limit',`The next ${todo.length} request${todo.length>1?'s':''} would pass your limit of ${L.requests} AI requests (${u.requests} used).`);
      if(u.usd+most>L.usd+1e-9)throw new TeamPause('limit',`The next ${todo.length} request${todo.length>1?'s':''} could cost up to US$${most.toFixed(2)}, which would pass your limit of US$${L.usd.toFixed(2)} (about US$${u.usd.toFixed(2)} used).`)}
    let stop=null;
    await Promise.all(todo.map(async j=>{run.live=run.live||{};run.live[j.disc]='asking';show();
      for(let tryN=1;;tryN++){const most=Math.max(0,+((io.guess&&io.guess(j.disc,j,run))||{}).usd||0),u=run.usage;
        /* a second try is spending too: it must fit the limits like the first */
        if(tryN>1&&(u.requests+1>run.limits.requests||u.usd+most>run.limits.usd+1e-9)){H.got[j.disc]={fail:'A second try would pass your limit.'};break}
        /* counted when it is sent, at the most it can cost, so a reload part-way never hides a request; put right when the answer says what it used */
        u.requests++;u.usd+=most;u.guessed++;await save();
        try{const a=await io.ask(j.disc,j,run),g=a&&a.usage;if(g){u.usd+=(+g.usd||0)-most;u.guessed--;['input','output','cache_read','cache_write'].forEach(k=>u[k]+=+g[k]||0)}
          if(!a||!Array.isArray(a.commands)){const e=new Error('The answer had no commands.');e.kind='bad';throw e}
          H.got[j.disc]={commands:a.commands,reply:String(a.reply||'').slice(0,600)};break}
        catch(e){const k=teamErrKind(e);if(e&&e.unsent){u.requests--;u.usd-=most;u.guessed--}else if(e&&e.usage){u.usd+=(+e.usage.usd||0)-most;u.guessed--}
          if(k==='stop'){stop=stop||new TeamPause('stop','Stopped.');break}
          if(k==='refused'){stop=new TeamPause('refused',String(e.message||e));break}
          if(k==='bad'){if(tryN<2)continue;H.got[j.disc]={fail:String(e.message||e).slice(0,200)};break}
          if(tryN<3&&!(io.stopped&&io.stopped())){run.live[j.disc]='retry';show();await sleep(1500*tryN);continue}
          if(!stop||stop.kind!=='refused')stop=new TeamPause(k,k==='net'?'The connection was lost.':'The AI service is busy.');break}}
      delete run.live[j.disc];await save();show()}));
    u0(run);if(stop)throw stop;halt();return H.got};
  const u0=r=>{r.usage.usd=Math.max(0,r.usage.usd)};
  /* one discipline's commands onto the plan */
  const put=(disc,cmds,meta)=>{let r;try{r=io.apply(disc,cmds,meta)||{}}catch(e){r={n:0,err:[String(e.message||e)],conflicts:[]}}
    (r.conflicts||[]).forEach(c=>run.conflicts.push({disc,with:c.with||'',text:String(c.text||c),at:meta.at}));return{n:r.n|0,err:r.err||[],conflicts:r.conflicts||[],left:r.left||[]}};
  /* the agent writes {"do":"use_proposal"} where the step's ready commands go; nothing is drawn twice */
  const expand=(cmds,jobs)=>{const used=new Set(),out=[];cmds.forEach(c=>{if(!c||typeof c!=='object')return;if(String(c.do||'').toLowerCase()!=='use_proposal'){out.push(c);return}
      jobs.forEach(p=>{if((c.step==null||c.step===p.id)&&!used.has(p.id)){used.add(p.id);out.push(...p.cmds)}})});return out};
  try{
    /* what only the client can say is asked once, together, before stage 1 (578). No answer from the AI: noted, and the run goes on */
    if(run.mode==='ai'&&!run.asked&&io.questions){if(!run.questions){halt();const u=run.usage;let L=[];if(u.requests+1<=run.limits.requests&&u.usd<run.limits.usd){run.at={stage:0,ask:true,discs:[]};show();u.requests++;u.guessed++;await save();
          try{const a=await io.questions(run)||{};if(a.usage){u.usd+=+a.usage.usd||0;u.guessed--;['input','output','cache_read','cache_write'].forEach(k=>u[k]+=+a.usage[k]||0)}L=a.questions||[]}
          catch(e){const k=teamErrKind(e);if(e&&e.unsent){u.requests--;u.guessed--}if(k==='stop')throw new TeamPause('stop','Stopped.');if(k==='refused')throw new TeamPause('refused',String(e.message||e));say('The questions before the start could not be asked ('+String(e.message||e).slice(0,160)+'), so the team works from the brief alone.')}}
        run.questions=L;await save()}
      if(run.questions.length&&!run.told)throw new TeamPause('ask',`The team has ${run.questions.length} question${run.questions.length>1?'s':''} before it starts.`);
      if(run.questions.length)run.brief.answers=io.answers(run);run.asked=true;await save()}
    for(;;){halt();const wave=run.phase==='steps'?teamNext(run):[];if(!wave.length)break;
      const tag='w'+run.wave,at=`stage ${wave[0].stage}`;run.at={stage:wave[0].stage,discs:[...new Set(wave.map(s=>s.disc))]};wave.forEach(s=>s.state='work');show();await sleep(0);
      /* every step plans from the same plan: all are worked out before any is run */
      const by=new Map();for(const s of wave){let p={cmds:[],notes:[]};const miss=s.needs.filter(n=>!run.steps.some(x=>x.id===n)),bad=s.needs.filter(n=>run.steps.some(x=>x.id===n&&x.state==='fail'));
        s.notes=s.notes.filter(n=>/wait for each other/.test(n));if(miss.length)s.notes.push(`${miss.join(', ')} ${miss.length>1?'are':'is'} not in this version, so it worked from the plan as it is.`);
        if(bad.length){s.state='skip';s.notes.push(`Left out: ${bad.join(', ')} did not finish.`);continue}
        if(io.breathe){await sleep(0);if(io.prime)try{await io.prime(s,run)}catch(e){console.warn(e)}halt()}try{const q=(io.plan&&io.plan(s,run))||{};p={cmds:Array.isArray(q.cmds)?q.cmds:[],notes:(q.notes||[]).map(String)}}catch(e){s.err.push(String(e.message||e));p.bad=true}
        s.notes.push(...p.notes);if(!by.has(s.disc))by.set(s.disc,[]);by.get(s.disc).push(Object.assign({id:s.id,label:s.label,step:s},p))}
      const discs=[...by.keys()].sort((a,b)=>teamRank(a)-teamRank(b)),ai=run.mode==='ai'?discs.filter(d=>io.agents&&io.agents(d)):[];
      const got=ai.length?await ask(tag,ai.map(d=>({disc:d,kind:'step',stage:wave[0].stage,steps:by.get(d).map(p=>({id:p.id,label:p.label,cmds:p.cmds,notes:p.notes}))}))):{};
      for(const d of discs){const jobs=by.get(d),a=got[d],useAI=a&&!a.fail;
        if(useAI){const cmds=expand(a.commands,jobs),r=cmds.length?put(d,cmds,{at,kind:'step'}):{n:0,err:[],conflicts:[]};jobs.forEach((p,i)=>{p.step.by='ai';p.step.state='done';if(!i){p.step.n=r.n;p.step.err.push(...r.err);if(a.reply)p.step.notes.push(a.reply);p.step.notes.push(...(r.left||[]))}});say(`${TEAM_NAMES[d]}: ${r.n} change${r.n===1?'':'s'}`)}
        else for(const p of jobs){/* io.breathe: let the page draw and hear Stop between two parts of one wave; what is not drawn yet waits (481) */if(io.breathe){show();await sleep(0);if(io.ready&&p.cmds.length)try{await io.ready(p,d)}catch(e){console.warn(e)}halt()}const r=p.cmds.length?put(d,p.cmds,{at,kind:'step',step:p.id}):{n:0,err:[],conflicts:[]},s=p.step;s.by='rules';s.n=r.n;s.err.push(...r.err);s.notes.push(...(r.left||[]));
          if(a&&a.fail)s.notes.push(`The agent's answer could not be used (${a.fail}), so ${p.cmds.length?'the ready proposal was drawn instead':'nothing was drawn'}.`);
          s.state=p.bad||(a&&a.fail&&!p.cmds.length)?'fail':'done';say(`${p.label}: ${r.n} change${r.n===1?'':'s'}`)}}
      run.hold=null;run.wave++;await save();show()}
    if(run.phase==='steps'){run.phase='review';run.at={stage:0,discs:[]};show();await sleep(0)}
    /* the review rounds */
    const look=async()=>{let L=[];const r=await io.review(run)||{};L=(r.issues||r||[]).filter(i=>i&&TEAM_ORDER.includes(i.disc)).map(i=>Object.assign({},i,{key:teamKey(i)}));const m=new Map();L.forEach(i=>{if(!m.has(i.key))m.set(i.key,i)});return[...m.values()]};
    const count=L=>({must:teamMust(L).length,should:L.filter(i=>i.sev==='should').length,note:L.filter(i=>i.sev!=='must'&&i.sev!=='should').length});
    if(run.phase==='review'){if(!run.reviewed){const L=await look();halt();run.issues=L;run.reviewed=true;run.first=count(run.issues);run.issues.forEach(i=>run.seen[i.key]=1);await save();show()}
      for(;;){halt();const must=teamMust(run.issues);if(!must.length){run.end='clear';break}
        if(run.rounds.length>=run.limits.rounds){run.end='rounds';break}
        const n=run.rounds.length+1,discs=TEAM_ORDER.filter(d=>must.some(i=>i.disc===d)),by=Object.fromEntries(discs.map(d=>[d,must.filter(i=>i.disc===d).length]));
        run.at={stage:0,round:n,discs};show();await sleep(0);
        const ai=run.mode==='ai'?discs.filter(d=>io.agents&&io.agents(d)):[],last=run.rounds[run.rounds.length-1];
        const mine=d=>run.issues.filter(i=>i.disc===d&&i.sev!=='note');
        const got=ai.length?await ask('r'+n,ai.map(d=>({disc:d,kind:'fix',round:n,last:n>=run.limits.rounds,undone:!!(last&&last.back),issues:mine(d)}))):{};
        const token=io.snap(),R={n,found:count(run.issues),by,asked:ai,made:0,closed:0,opened:0,err:[],notes:[]},nc=run.conflicts.length;
        for(const d of discs){const a=got[d],useAI=a&&!a.fail;if(a&&a.fail)R.notes.push(`${TEAM_NAMES[d]}: the agent's answer could not be used (${a.fail}); the review's own fixes were tried.`);
          const cmds=useAI?a.commands.filter(c=>c&&String(c.do||'').toLowerCase()!=='use_proposal'):must.filter(i=>i.disc===d&&i.fix&&Array.isArray(i.fix.cmds)).flatMap(i=>i.fix.cmds);
          if(!cmds.length)continue;/* as in a wave: long work is made ready in parts first */const soon='round '+n+' '+d;if(io.breathe&&io.ready){try{await io.ready({id:soon,cmds},d)}catch(e){console.warn(e)}halt()}const r=put(d,cmds,{at:'round '+n,kind:'fix',soon});R.made+=r.n;R.err.push(...r.err.map(e=>TEAM_NAMES[d]+': '+e))}
        const was=run.issues,now=await look();/* stopped before the corrections were looked at: they are taken back, so the plan and its list of issues belong together */if(io.stopped&&io.stopped()){io.back(token);run.conflicts.length=nc}halt();const K=L=>new Set(L.map(i=>i.key)),a=K(was),b=K(now);
        if(teamMust(now).length>must.length){io.back(token);run.conflicts.length=nc;R.back=true;R.notes.push(`The corrections left ${teamMust(now).length} must-fix issues instead of ${must.length}, so they were taken back.`)}
        else{R.closed=was.filter(i=>!b.has(i.key)).length;R.opened=now.filter(i=>!a.has(i.key)).length;run.closed+=R.closed;run.issues=now;now.forEach(i=>run.seen[i.key]=1)}
        R.left=count(run.issues);run.rounds.push(R);run.hold=null;say(`Round ${n}: ${R.closed} closed, ${R.left.must} must-fix left`);await save();show();
        /* the same corrections would only do the same again: without agents, a round that closed nothing or was taken back is the last. With agents, two in a row */
        const dead=x=>x&&(x.back||(!x.closed&&!x.made)||(!x.closed&&x.left.must>=x.found.must));
        if(dead(R)&&(!ai.length||dead(last))){run.end='stuck';break}}}
    run.phase='done';run.status='done';run.at=null}
  catch(e){const k=e instanceof TeamPause?e.kind:'bug';if(k==='bug')console.error(e);run.steps.forEach(s=>{if(s.state==='work')s.state='wait'});run.status=k==='stop'?'stopped':'paused';run.pause=k;run.why=k==='bug'?'Something went wrong: '+String(e.message||e).slice(0,200):e.message;run.at=null}
  run.live={};await save();show();return run}
/* the run in numbers, for the window, the reply and test/tools/team-suite.mjs */
function teamSum(run){const L=run.issues||[],m=teamMust(L).length;return{steps:run.steps.length,done:run.steps.filter(s=>s.state==='done').length,failed:run.steps.filter(s=>s.state==='fail'||s.state==='skip').length,rounds:run.rounds.length,found:Object.keys(run.seen||{}).length,closed:run.closed,must:m,should:L.filter(i=>i.sev==='should').length,note:L.filter(i=>i.sev==='note').length,conflicts:run.conflicts.length,requests:run.usage.requests,usd:Math.round(run.usage.usd*1e4)/1e4,guessed:run.usage.guessed}}
