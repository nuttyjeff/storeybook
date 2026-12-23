/* ================= the architect's interview: the AI side =================
   The interview itself (what is understood, what is asked, the brief) is the app's own and needs no AI: 480-interview-*.js. This file is what the AI adds
   when it is connected (owner, 22 Dec 2026):
     interviewWanted(q)            does this message describe a place to design, rather than an edit, a question or a copy of a real building?
     INTERVIEW_AI.follow(state)    one request to the cheapest chat model: the questions that matter here and the fixed list misses. Fills state.extra and state.drop
     INTERVIEW_AI.design(state,b)  the architect agent on the Claude platform designs to the agreed brief with the floor planner. Preview sites only until it is scored
   Both are held (AIN, 490): an ordinary page asks and designs without AI until the owner has seen the scores. Neither ever throws, and neither touches the plan:
   the design is tried on a copy and handed back as commands. */
var INTERVIEW_AI=INTERVIEW_AI||{};
/* ---- is it a requirement? Sure of it, or it goes to the assistant as before ---- */
const IV_NOT=/\b(fa[cç]ades?|curtain wall|clad(ding)?|roof|sloping|slanted|twist\w*|curved|courtyard|atrium|tower|podium|plot|site|boundary|3d|render\w*|terrain|landscap\w*|import|trace|tracing|attached|drawing)\b/i;
const IV_EDIT=/^(add|move|delete|remove|erase|rename|rotate|turn|swap|replace|change|increase|decrease|reduce|enlarge|extend|widen|shrink|resize|shift|align|copy|duplicate|paint|colou?r|set|put|place|insert|draw|connect|fix|check|review|export|save|show|hide|open|close|undo|redo|select|furnish|label|number|make)\b/i;
const IV_ASK=/^(what|which|why|how|when|where|who|is|are|does|do|did|was|were|should|will|has|have (you|we got)|tell|explain|list|count|compare|estimate|calculate|summari[sz]e)\b/i;
const IV_WHOLE=/\b(offices?|workplace|headquarters|clinics?|medical cent(er|re)|schools?|tuition cent(er|re)|kindergarten|hotel|shops?|showroom|retail|warehouse|factory|workshop|co-?working|studio|place|space|premises|unit|floor|storeys?|building)\b/i;
const IV_NEED=/\b(i|we|my (boss|client|company|team)|our (client|company|team)|they|client|company) .{0,24}\b(have|has|need|needs|want|wants|got|would like|am looking|are looking|require|must|plan|planning|moving|taking|leas\w+|rent\w*)\b|\bi'?(m|d|ve)\b|\bwe'?(re|d|ve)\b|\b(looking for|need to fit|to fit|fit in|fit out|requirements?|must have|move into|moving into)\b/i;
const IV_DO=/\b(design|plan|lay ?out|build|create|generate|propose|fit ?out|set up|come up with|do up)\b/i;
function interviewFacts(q){const s=' '+String(q||'').toLowerCase().replace(/(\d),(\d{3})(?!\d)/g,'$1$2')+' ',n=[];
  const pax=[...s.matchAll(/(\d+)\s*(?:-|\s)?\s*(?:people|persons?|pax|staff|occupants|workers|employees|desks|workstations|headcount|patients|students|pupils|guests|of us)\b/g)].some(m=>+m[1]>=5&&!/^\s*(meeting|room|each)/.test(s.slice(m.index+m[0].length)))||/\b(?:team|staff|headcount|company) of (?:about |around )?\d+/.test(s);
  const area=[...s.matchAll(/(\d+(?:\.\d+)?)\s*(?:m2|m²|sq\.? ?m(?:et(?:er|re)s?)?|sqm|square met(?:er|re)s?|sq\.? ?f(?:ee)?t|square f(?:ee|oo)t|sqft)(?![a-z])/g)].some(m=>+m[1]>=60);
  const st=/\b(\d+|two|three|four|five|six|seven|eight|nine|ten|twelve|single)[- ]?(?:storeys?|stor(?:y|ies)|floors?|levels)\b/.test(s),size=[...s.matchAll(/(\d+(?:\.\d+)?)\s*(?:m|metres?|meters?)?\s*(?:x|×|by)\s*(\d+(?:\.\d+)?)\s*(?:m|metres?|meters?)\b/g)].some(m=>+m[1]>=8&&+m[2]>=8);
  const rooms=new Set((s.match(/\b(meeting|conference|board|consult\w*|treatment|class|training|server|store|storage|store ?rooms?|reception|pantry|pantries|kitchen|toilets?|washrooms?|cabins?|open office|open plan|manager'?s?|director'?s?|quiet|phone booths?|gym|nursing|waiting|lab(?:oratory)?|library|prayer|wellness|breakout|lounge|studios?|canteen|staff rooms?)\b/g)||[]).map(w=>w.replace(/s$/,'')));
  if(pax)n.push('people');if(area)n.push('area');if(st)n.push('storeys');if(size)n.push('size');return{n,rooms:rooms.size,whole:IV_WHOLE.test(s)}}
function interviewWanted(q){if(aiIsP()||aiCfg().ask===false||AI.files.length||(AI.design&&AI.design.awaiting))return false;let t=String(q||'').trim();if(t.length<12||t.length>6000)return false;
  t=t.replace(/^(hi|hello|hey|ok(ay)?|good (morning|afternoon|evening)|claude|architect)[ ,.!:]+/i,'').replace(/^(please |kindly |can (you|we|i) |could (you|we|i) |would you |will you |help (me |us )?(to )?|i('d| would) like you to |i (want|need) you to )+/i,'').trim();
  /* a copy of a real building, a shape, a facade or a plot is the assistant's own work */if(AI_REF_WORDS.test(t))return false;/* the size of a site is part of a brief (23 Dec 2026): "on a 60 x 40 m site" is read as the space the building must fit (480). A site said any other way is still the assistant's */t=teamNoSite(t);if(IV_NOT.test(t))return false;
  if(IV_EDIT.test(t)||(IV_ASK.test(t)&&!IV_DO.test(t.split(/[.?!]/)[0])))return false;
  const F=interviewFacts(t),said=IV_DO.test(t)||IV_NEED.test(t);
  /* a room or two for a plan that is there is an edit in other words, whatever verb it starts with */if(!F.n.length&&F.rooms<3)return IV_DO.test(t)&&/\b(an?|my|our|the|new) (new |small |large |whole |entire )?(offices?|workplace|headquarters|clinic|school|building|shop|hotel|warehouse|factory)\b/i.test(t)&&F.whole&&!/\b(L\d+|level \d+|on (this|the) (floor|plan)|for (the |a )?(director|manager|boss|ceo))\b/i.test(t);
  if(/\b(to|on|at|in) (the )?(L\d+|level \d+|(second|third|fourth|fifth|ground|top) floor)\b/i.test(t)&&!F.n.includes('people')&&!F.n.includes('area'))return false;
  return F.n.length>=2||(said&&(F.whole||F.rooms>=2))||(F.whole&&F.rooms>=2)}
/* ---- what the AI may ask and answer with: cleaned, so nothing it writes reaches the planner or the screen unchecked ---- */
const ivS=(v,n)=>String(v==null?'':v).replace(/[\u0000-\u001f<>]+/g,' ').replace(/\s*[—–]\s*/g,', ').replace(/\s+/g,' ').trim().slice(0,n);
/* the changes an answer makes to the brief, in the planner's own option names (archOpts, 468, checks each value) */
const IV_YN=['tenant','toilets'];
function ivSet(s){if(!s||typeof s!=='object'||Array.isArray(s))return{};const q={};['storeys','area','people','total','size','use','sprinklers','lifts','stairs','corridor','front','rooms','furniture'].forEach(k=>{if(s[k]!=null)q[k]=s[k]});const o=Object.keys(q).length?archOpts(q,true):{};/* an existing floor, and whether its toilets are part of the job: yes or no only */IV_YN.forEach(k=>{if(typeof s[k]==='boolean')o[k]=s[k]});if(o.rooms)o.rooms=o.rooms.slice(0,12).map(r=>Object.assign(r,{name:ivS(r.name,60)||'Room'}));return o}
const SPR_WORD=/\bsprinkler/i;
const IV_LAW=/\b(code|regulation|by-?laws?|statutory|legal(ly)?|comply|complies|compliance|SCDF|BCA|URA|NEA|PUB|SS ?\d{2,}|standard requires|at least [\d.]+ ?(m2|m²|sqm) (per|each|a) )/i;
function ivQuestions(L,have,most){const ids=new Set(have.map(q=>q.id)),said=new Set(have.map(q=>ivS(q.ask,200).toLowerCase())),out=[];(Array.isArray(L)?L:[]).forEach((q,i)=>{if(!q||typeof q!=='object'||out.length>=(most||5))return;const ask=ivS(q.ask||q.question,200),why=ivS(q.why,200);
    const id='ai.'+(ivS(q.id,30).toLowerCase().replace(/^ai\./,'').replace(/[^a-z0-9-]+/g,'-').replace(/^-|-$/g,'')||'q'+(i+1));if(ask.length<6||ids.has(id)||said.has(ask.toLowerCase())||/* the rules settle them (owner, 22 Dec 2026) */SPR_WORD.test(ask)||IV_LAW.test(ask+' '+why))return;
    let op=(Array.isArray(q.options)?q.options:[]).map(o=>typeof o==='string'?{label:o}:o).filter(o=>o&&typeof o==='object').map(o=>({label:ivS(o.label||o.value,60),value:ivS(o.value||o.label,120),assumed:o.assumed===true,set:ivSet(o.set)})).filter(o=>o.label&&!IV_LAW.test(o.label));
    op=op.filter((o,k)=>op.findIndex(z=>z.label.toLowerCase()===o.label.toLowerCase())===k).slice(0,4);if(op.length<2)return;const a=Math.max(0,op.findIndex(o=>o.assumed));op.forEach((o,k)=>o.assumed=k===a);
    ids.add(id);said.add(ask.toLowerCase());out.push({id,disc:TEAM_ORDER.includes(q.disc)?q.disc:'arch',ask,why,options:op,free:true,weight:Math.max(1,Math.min(100,Math.round(+q.weight||70)))})});return out}
/* ---- one job at a time, with the assistant's own Stop button ---- */
async function ivWork(say,fn){if(AI.busy)return null;AI.busy=true;AI.tab=curTab;AI.ctrl=new AbortController();aiState(say);$('#ai-send').hidden=true;$('#ai-stop').hidden=false;
  try{return await fn(AI.ctrl.signal)}finally{AI.busy=false;AI.ctrl=null;AI.tab=null;aiState('');$('#ai-send').hidden=false;$('#ai-stop').hidden=true}}
const ivOn=()=>!!AIN('1','')&&teamLinkOk();
/* the rules an architect's plan rests on, approved and read at source; none when they cannot be loaded, and then none may be quoted */
const ivRules=async()=>{try{return await teamRulesOf('arch')}catch(e){return''}};
/* the cheapest of the models every site has */const IV_CHAT=PROXY_MODELS[0];
const ivPrice=m=>TEAM_PRICE[CLAUDE_MODELS.indexOf(m)]||TEAM_PRICE[0];
const IV_SCHEMA={type:'object',properties:{reply:{type:'string'},questions:{type:'array',maxItems:5,items:{type:'object',properties:{id:{type:'string'},disc:{type:'string',enum:['arch','struct','mech','plumb','fire','elec','cost']},ask:{type:'string'},why:{type:'string'},weight:{type:'number'},options:{type:'array',minItems:2,maxItems:4,items:{type:'object',properties:{label:{type:'string'},value:{type:'string'},assumed:{type:'boolean'},set:{type:'object'}},required:['label','assumed']}}},required:['id','ask','why','options']}},drop:{type:'array',items:{type:'string'}}},required:['reply','questions','drop']};
const IV_SYS=()=>AIN(`You help an architect interview a client in StoreyBook, a floor plan app, before a floor is planned. The app has read the client's words and has a fixed list of questions. You see the words, what the app understood, and the questions it is about to ask. Find what the fixed list misses.
- questions: at most three more, and none is a good answer. Only what would change the plan: which rooms, how many, how large, next to what, who must be kept apart, what is there already. Never ask what the client's words or the understood list already say, what the app's own questions cover, or anything about colours, budget, brands or finishes.
- Each question: id, a short name. ask, one plain sentence without jargon. why, one sentence on what the answer changes in the plan. weight, 1 to 100, how much it changes. options, two to four short answers, exactly one with assumed true: the one a sensible architect would take if the client does not say.
- set on an option is what choosing it adds to the brief, only with these keys: people (on each floor), total (in the whole building), storeys, area (m2 of one floor), size [w,d] in metres, use (office, clinic, school, hotel, shop, industrial, public), lifts, front (north, south, east, west), rooms [{"name","qty","area","seats","per":"floor or building"}]. Leave set out when the answer is only a wish.
- drop: ids of the app's own questions that the client's words already answer, or that cannot matter here.
- Never ask about sprinklers: the app works them out from the fire rules.
- Never state a code requirement or a space standard. Do not write room sizes as if they were rules.
- reply: one short sentence, or empty.
Write in the language of plain Singapore English. No emojis and no long dashes.`,'');
/* the extra questions. Fills state.extra and state.drop; true when it asked the AI */
INTERVIEW_AI.follow=async state=>{try{const sys=IV_SYS();if(!sys||!state||!ivOn())return false;const N=(INTERVIEW_AI.next||interviewNext)(state)||{},app=(N.questions||[]).map(q=>({id:q.id,ask:q.ask,options:(q.options||[]).map(o=>o.label)}));
    const text=`The client's words: ${String(state.text||'').slice(0,4000)}\n\nUnderstood by the app: ${JSON.stringify(N.understood||[]).slice(0,3000)}\n\nThe app's own questions, about to be asked: ${JSON.stringify(app).slice(0,6000)}`,use={input:0,output:0,cache_read:0,cache_write:0};
    const out=await ivWork('Reading your requirement…',()=>aiChatClaude(Object.assign({},aiCfg(),{cmodel:IV_CHAT}),[{role:'system',content:sys},{role:'user',content:text}],null,IV_SCHEMA,{onUsage:(t,u)=>{if(t==='message_start'){use.input+=u.input_tokens||0;use.cache_read+=u.cache_read_input_tokens||0;use.cache_write+=u.cache_creation_input_tokens||0}else use.output=Math.max(use.output,u.output_tokens||0)}}));if(!out)return false;
    const j=aiParse(out),own=new Set(app.map(q=>q.id));state.extra=ivQuestions(j.questions,app).slice(0,3);state.drop=(Array.isArray(j.drop)?j.drop:[]).map(String).filter(x=>own.has(x)).slice(0,10);
    state.usd=(+state.usd||0)+teamUsd(use,ivPrice(IV_CHAT));return true}
  catch(e){if(e&&e.name!=='AbortError')console.warn('interview questions',e);return false}};
/* ---- the design ---- */
/* the planner's line of the assistant's instructions: what plan_floor takes. The agent gets this and not the other commands, so it cannot place rooms by hand */
const ivPlanner=()=>(aiSystem(true).split('\n').filter(l=>l.startsWith('- {"do":"plan_floor"'))[0]||'');
/* the brief as the agent and the client read it: what was said, then each assumption marked as one */
function ivBriefText(b){const o=b&&b.options||{},A=(b&&b.assumptions||[]).map(a=>typeof a==='string'?a:a&&(a.text||[a.label||a.ask||a.id,a.value].filter(Boolean).join(': '))).filter(Boolean),N=(b&&Array.isArray(b.notes)?b.notes:[]).filter(Boolean).slice(0,12);
  return`As plan_floor options: ${JSON.stringify(Object.assign({},o,{text:undefined}))}\nAssumptions, not said by the client:\n${A.length?A.map(a=>'- '+ivS(a,300)).join('\n'):'- none'}${b&&b.worked&&b.worked.length?`\nWorked out from the rules in use:\n- ${b.worked.map(a=>ivS(a,400)).join('\n- ')}`:''}${N.length?`\nSaid by the client in their own words, which the options cannot hold:\n${N.map(a=>'- '+ivS(a,300)).join('\n')}`:''}`}
/* only the planner's command, with the brief's own answers where the agent left them out. Anything else is refused and said back */
function ivCmds(L,b){const o=b&&b.options||{},no=[];const cmds=(Array.isArray(L)?L:[]).filter(c=>{const ok=c&&typeof c==='object'&&/^plan_floors?$/.test(String(c.do||''));if(!ok)no.push(`${ivS(c&&c.do,30)||'a command'}: only plan_floor is run here`);return ok}).slice(0,6).map(c=>{c=Object.assign({},c);/* only the client's own words ask for sprinklers: the rules do the rest */delete c.sprinklers;
    ['sprinklers',...IV_YN].forEach(k=>{if(typeof o[k]==='boolean')c[k]=o[k]});if(o.front&&!c.front)c.front=o.front;if(o.use&&!c.use)c.use=o.use;if(!c.people&&!c.total&&!c.brief){if(o.people)c.people=o.people;else if(o.total)c.total=o.total}if(!c.size&&!c.area&&!c.area_m2){if(o.size)c.size=o.size.map(v=>v>=1000?v/1000:v);else if(o.area)c.area=o.area}if(o.storeys&&!c.storeys&&!c.floors)c.storeys=o.storeys;if(o.replace===true)c.replace=true;/* where a room stands and whether it is closed off are the brief's own words */if(Array.isArray(c.rooms)&&Array.isArray(o.rooms))c.rooms=c.rooms.map(r=>{const q=r&&o.rooms.find(z=>(z.zone||z.closed)&&String(z.name).toLowerCase()===String(r.name).toLowerCase());return q?Object.assign({},r,q.zone?{zone:q.zone}:{},q.closed?{closed:true}:{}):r});delete c.text;return c});return{cmds,no}}
/* run on a copy of the plan: what the planner said, what it refused, and how much is missing (0: all of it was drawn) */
function ivTry(cmds){syncFloorOut(S);const r=teamIn({plan:clone(S)},()=>aiRun(cmds)),info=r.info||[],miss=info.filter(t=>/^(Not placed|Not every desk fits)/.test(t));
  /* desks short count one each, a room left out ten */const n=miss.reduce((a,t)=>a+(t.startsWith('Not placed')?10*(t.split(';').length):[...t.matchAll(/(\d+) of (\d+) desks/g)].reduce((x,m)=>x+(+m[2]-+m[1]),0)),0);return{ok:r.log.length>0,err:r.err,info,miss,short:n+r.err.length*100}}
const ivWait=async(job,sig,t0)=>{for(;;){await new Promise((res,rej)=>{const t=setTimeout(res,INTERVIEW_AI.poll||4000);sig.addEventListener('abort',()=>{clearTimeout(t);rej(Object.assign(new Error('stopped'),{name:'AbortError'}))},{once:true})});
    const k=await aiJobFetch('/design/status',{job});if(k.status==='running'){aiState(`The architect is designing… ${Math.round((Date.now()-t0)/1000)} s`);continue}if(k.status==='failed')throw new Error(k.message||'The design agent stopped.');if(k.cost&&k.cost.amount!=null)INTERVIEW_AI.spent=(+k.cost.amount||0)/100;return k.answer||{}}};
INTERVIEW_AI.can=()=>ivOn()&&!aiDirect(aiCfg())&&AI.chatDesign===true;
INTERVIEW_AI.design=async(state,b)=>{if(!b)return null;/* a passcode saved from before is checked first: the check says whether this site has the architect */if(AI.chatDesign==null&&ivOn()&&!AI.busy)try{await aiTest()}catch(e){}if(!INTERVIEW_AI.can())return null;let job='',done=false;
  try{return await ivWork('The architect is reading the brief…',async sig=>{const t0=Date.now(),rules=await ivRules();INTERVIEW_AI.spent=0;
      const body={brief:ivBriefText(b),text:String(state&&state.text||'').slice(0,4000),rules:`APPROVED ARCHITECTURE RULES${rules?'':': none could be loaded, so quote none'}\n${rules}\n\nCOMMAND\n${ivPlanner()}\n\nThe plan that is open:\n${JSON.stringify(aiPlanSummary()).slice(0,60000)}`};
      job=(await aiJobFetch('/design',body)).job;let a=await ivWait(job,sig,t0);const asked=[];
      /* the interview has had its rounds: a question now is answered with the agent's own assumption, and told to the user */
      if(a.kind==='questions'){const Q=ivQuestions(a.questions,[]);Q.forEach(q=>asked.push(`${q.ask} I took: ${q.options.find(o=>o.assumed).label}.`));await aiJobFetch('/design/reply',{job,text:`The client wants you to use your judgement.${Q.length?' Take these: '+Q.map(q=>`${q.id.slice(3)}: ${q.options.find(o=>o.assumed).value}`).join('; ')+'.':''} Answer with the design now, in the "design" form.`});a=await ivWait(job,sig,t0)}
      const take=x=>{if(!x||x.kind!=='design')return null;const c=ivCmds(x.commands,b);return c.cmds.length?{a:x,c,t:ivTry(c.cmds)}:null};
      let best=take(a);
      /* one look back: what was drawn against what was asked. The better of the two answers is kept */
      if(!best||best.t.short){const said=best?[`StoreyBook ran your commands on a copy of the plan.`,...best.t.info,...best.t.err.map(e=>'Refused: '+e),...best.c.no]:['Nothing could be run: answer in the "design" form, with plan_floor commands.'];
        aiState('The architect is checking what did not fit…');await aiJobFetch('/design/reply',{job,text:said.join('\n').slice(0,8000)});const n=take(await ivWait(job,sig,t0));if(n&&(!best||n.t.short<=best.t.short))best=n}
      done=true;if(!best||!best.t.ok)return null;
      const alt=(Array.isArray(best.a.alternatives)?best.a.alternatives:[]).slice(0,2).map(x=>x&&typeof x==='object'?{label:ivS(x.label,60),why:ivS(x.why,240),commands:ivCmds(x.commands,b).cmds}:null).filter(x=>x&&x.label&&x.commands.length&&ivTry(x.commands).ok);
      return{commands:best.c.cmds,reply:[ivS(best.a.reply,900),...asked].filter(Boolean).join('\n'),alternatives:alt,usd:INTERVIEW_AI.spent||0}})}
  catch(e){if(e&&e.name==='AbortError')return{stopped:true};console.warn('interview design',e);INTERVIEW_AI.err=aiErrText(e);return null}
  finally{if(job&&!done)fetch(aiPurl(aiCfg())+'/import/stop',{method:'POST',headers:aiCHead(aiCfg()),body:JSON.stringify({job})}).catch(()=>{})}};
/* ---- the setting, beside the assistant's others ---- */
(()=>{const l=$('#ai-loop'),row=l&&l.closest('label');if(!row||$('#ai-ask'))return;const e=document.createElement('label');e.className=row.className;e.innerHTML='<input type="checkbox" id="ai-ask"> <span>Ask about my requirements before designing</span>';row.after(e);const i=$('#ai-ask');i.checked=aiCfg().ask!==false;
  i.addEventListener('change',()=>{P.ai=Object.assign(aiCfg(),{ask:i.checked});savePrefs()})})();
