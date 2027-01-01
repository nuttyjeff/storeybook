/* ---- design from requirements on the shared credits (Jeff, 8 Dec 2026): the requirements files go to the design agent (Opus 5.5 with a Python
   sandbox), which reads them, asks in the chat when something that changes the design is missing, and answers with a brief and the building in
   StoreyBook's commands. StoreyBook runs them as a preview, checks them against the brief and its rules, and sends problems back for fixes */
AI.design=null;
const aiJobFetch=async(path,body)=>{/* a look at how far a job is carries only its number */if(path!=='/design/status')aiMayOut();const c=aiCfg(),r=await fetch(aiPurl(c)+path,{method:'POST',headers:aiCHead(c),body:JSON.stringify(body),signal:AI.ctrl&&AI.ctrl.signal});let j=null;try{j=await r.json()}catch(e){}
  /* a reply counts as one request of the day (owner, 31 Dec 2026); .limit: it was refused for that, and nothing was sent */if(!r.ok)throw Object.assign(new Error(r.status===401?aiC401(c):(j&&j.error&&j.error.message)||`The shared AI said ${r.status}`),{limit:!!(j&&j.error&&/^(daily_limit|limit_unavailable)$/.test(j.error.type))});if(path==='/design/reply'){const lf=r.headers.get('x-limit-remaining');if(lf!=null&&AI.left)AI.left.quick=+lf}return j};
async function aiDesignWait(){const D=AI.design;for(;;){await new Promise((res,rej)=>{const t=setTimeout(res,4000);AI.ctrl.signal.addEventListener('abort',()=>{clearTimeout(t);rej(Object.assign(new Error('stopped'),{name:'AbortError'}))},{once:true})});
    const k=await aiJobFetch('/design/status',{job:D.job});if(k.status==='running'){aiState(`The design agent is reading and designing… ${Math.round((Date.now()-D.t0)/1000)} s`);continue}if(k.status==='failed')throw new Error(k.message||'The design agent stopped.');return k.answer||{}}}
function aiDesignBar(){let b=$('#ai-dq');const D=AI.design,on=!!(D&&D.awaiting);if(!on){if(b)b.remove();$('#ai-in').placeholder=$('#ai-in').dataset.ph||$('#ai-in').placeholder;return}
  if(!b){b=document.createElement('div');b.id='ai-dq';b.className='ai-dq';$('#ai-in').before(b)}if(!$('#ai-in').dataset.ph)$('#ai-in').dataset.ph=$('#ai-in').placeholder;$('#ai-in').placeholder='Answer the design agent here…';
  b.innerHTML='<span>The design agent is waiting for your answers.</span><button class="btn sm" type="button" data-ai="dqgo">Use its assumptions</button><button class="btn sm ghost" type="button" data-ai="dqstop">Cancel</button>'}
function aiDesignEnd(msg){const D=AI.design;if(D&&D.job&&!D.done)fetch(aiPurl(aiCfg())+'/import/stop',{method:'POST',headers:aiCHead(aiCfg()),body:JSON.stringify({job:D.job})}).catch(()=>{});AI.design=null;aiDesignBar();if(msg)aiAddMsg('ai',msg)}
async function aiDesignTurn(fn){AI.busy=true;AI.tab=curTab;AI.ctrl=new AbortController();aiState('The design agent is reading and designing…');let pre=null;
  try{const ans=await fn();await aiDesignAnswer(ans,p=>{pre=p});pre=null}
  catch(e){if(pre)aiRestore(pre);if(e.name==='AbortError'){aiDesignEnd('Stopped.')}else{aiDesignEnd(null);aiAddMsg('ai',aiErrText(e))}}
  finally{AI.busy=false;AI.ctrl=null;AI.tab=null;aiState('');$('#ai-send').hidden=false;$('#ai-stop').hidden=true;aiDesignBar()}}
async function aiDesignStart(o){if(AI.busy)return;const c=aiCfg(),ta=$('#ai-in');ta.value='';const fs=o.files;AI.files=[];aiFilesUI();aiAddMsg('me',(o.q||'Design the building these requirements describe.')+'\n📎 '+fs.map(f=>f.name).join(', '));
  AI.design={t0:Date.now(),q:o.q||'Design from requirements',names:fs.map(f=>f.name)};
  await aiDesignTurn(async()=>{const need=aiCNeed(c);if(need)throw new Error(need);aiMayOut();aiState('Sending your requirements to the design agent…');const up=[];
    for(const f of fs){const blob=f.raw||new Blob([f.text||''],{type:'text/plain'}),name=f.raw?f.name:String(f.name).replace(/\.[^.]*$/,'')+'.txt';
      const r=await fetch(aiPurl(c)+'/upload?'+new URLSearchParams({name}),{method:'POST',headers:Object.assign(aiCHead(c),{'content-type':blob.type||'application/octet-stream'}),body:blob,signal:AI.ctrl.signal});let j=null;try{j=await r.json()}catch(e){}
      if(!r.ok)throw new Error(r.status===401?aiC401(c):(j&&j.error&&j.error.message)||`The shared AI said ${r.status}`);up.push({file:j.file,name})}
    const rules=aiSystem()+`\n\nCurrent plan:\n${JSON.stringify(aiPlanSummary())}`;
    const r=await fetch(aiPurl(c)+'/design',{method:'POST',headers:aiCHead(c),body:JSON.stringify({files:up,text:o.q||'',rules}),signal:AI.ctrl.signal});let j=null;try{j=await r.json()}catch(e){}
    if(!r.ok)throw new Error(r.status===401?aiC401(c):(j&&j.error&&j.error.message)||`The shared AI said ${r.status}`);{const lf=r.headers.get('x-limit-remaining');if(lf!=null&&AI.left)AI.left.import=+lf}
    AI.design.job=j.job;return aiDesignWait()})}
/* it asked, and another than Claude was chosen since: its answer goes nowhere by itself. True when it is held */
function aiDesignHeld(){const own=wordsBuiltIn();if(!own&&aiIsC())return false;aiAddMsg('ai',`The design agent of Claude still waits for an answer, but ${own?whoHeldName().replace(/^T/,'t'):aiIsP()?'Copy and paste':'Ollama'} is chosen, so nothing was sent. Choose Claude at the box to send it. Or press Cancel to go on without it.`);return true}
async function aiDesignContinue(text){const D=AI.design;if(!D||!D.job||AI.busy)return;D.awaiting=false;aiDesignBar();
  await aiDesignTurn(async()=>{try{await aiJobFetch('/design/reply',{job:D.job,text})}catch(e){if(!e.limit)throw e;/* the job and its questions stay, so the answer can be sent later */D.awaiting=true;const ta=$('#ai-in');if(!ta.value)ta.value=text;aiAddMsg('ai',aiErrText(e)+'\n\nYour answer was not sent. It is back in the box, and the design agent still waits for it.');return{kind:'held'}}return aiDesignWait()})}
/* a question as words, or in the interview's shape {ask, why, options} (previews, 22 Dec 2026) */
const aiQText=x=>x&&typeof x==='object'?`${x.ask||''}${Array.isArray(x.options)&&x.options.length?' ('+x.options.map(o=>o&&o.label||o).join(' / ')+')':''}${x.why?' '+x.why:''}`:x;
const aiQAssumed=x=>{const o=x&&typeof x==='object'&&Array.isArray(x.options)&&x.options.find(o=>o&&o.assumed);return o?`${x.ask} ${o.label}`:''};
/* the agent's answer: questions wait for the user; a design is run as a preview, checked, and its problems sent back */
async function aiDesignAnswer(ans,setPre){const D=AI.design;if(!D||ans.kind==='held')return;
  if(ans.kind==='questions'){const qs=(Array.isArray(ans.questions)?ans.questions:[]).slice(0,8).map((x,i)=>`${i+1}. ${aiQText(x)}`).join('\n'),as=(Array.isArray(ans.assumptions)?ans.assumptions:(Array.isArray(ans.questions)?ans.questions:[]).map(aiQAssumed).filter(Boolean)).slice(0,8).map(x=>'• '+x).join('\n');
    aiAddMsg('ai',`${ans.summary||'I have read the requirements.'}\n\nBefore I design, please tell me:\n${qs}${as?`\n\nIf you do not say, I will assume:\n${as}`:''}\n\nAnswer in the box below, or press Use its assumptions.`);D.awaiting=true;return}
  if(ans.kind!=='design'){aiAddMsg('ai',ans.reply||ans.summary||'The design agent answered without a design.');return}
  if(ans.brief&&Array.isArray(ans.brief.rooms)&&ans.brief.rooms.length)aiSetBrief(ans.brief,D.names);AI.briefOn=!!S.brief;
  /* a building on a bare plan waits for its brief: what was read is kept, the drawing is not */if(ivHeld(ans.commands,D.q)){D.done=true;AI.design=null;await aiHome();setTimeout(()=>ivAsk(D.q,{fix:[ivOfCmds(ans.commands,ans.brief)].filter(Boolean),judge:true}),0);return}
  const pre=aiPre();setPre(pre);let res=aiRun(ans.commands);const log=res.log.slice(),err=res.err.slice();let issues=log.length?aiAllIssues(pre):[],rounds=0,cut='';
  while(issues.length&&rounds<aiRounds()&&aiCfg().loop!==false){rounds++;aiState(`Check ${rounds}: ${issues.length} problem${issues.length>1?'s':''} sent back to the design agent…`);
    try{await aiJobFetch('/design/reply',{job:D.job,text:aiFixMsg(issues,res.err,res.info||[])})}catch(e){if(!e.limit)throw e;/* what is drawn stays */rounds--;cut=aiErrText(e);break}const a2=await aiDesignWait();if(!a2||a2.kind!=='design'||!(a2.commands||[]).length)break;res=aiRun(a2.commands);log.push(...res.log);err.length=0;err.push(...res.err);issues=aiAllIssues(pre)}
  /* the toilets it drew and left empty (469-wash-work.js) */const wcs=log.length?washDrawn(washHad(pre.S)):[];D.done=true;AI.design=null;await aiHome();aiShow(pre,[ans.reply||'Designed from your requirements.',...(cut?['The design is drawn, but its last problems were not sent back to be mended. '+cut]:[]),...wcs].join('\n\n'),log,err,D.q,issues,rounds)}
