/* ---- talking to Ollama ---- */
/* model list: Ollama's /api/tags, or Anthropic's /v1/models (falls back to the known Claude models) */
/* Claude through the StoreyBook AI proxy, a Pages Function on the site itself (functions/api/ai, setup in proxy/README.md): the owner's key
   stays in the proxy, people type a passcode, and the proxy allows Haiku and Sonnet, 16,000 tokens per answer and a daily allowance per person
   (Jeff, 7 Dec 2026). On the site, and its previews, the proxy is the site's own /api/ai */
const PROXY_URL='https://storeybook.pages.dev/api/ai',PROXY_MODELS=['claude-haiku-5-5','claude-sonnet-5-5'],PROXY_MAX=16000;
/* calls straight to Anthropic with a person's own key: a hidden developer setting (open the page with #ai-direct; #ai-proxy turns it off).
   It is left out of the website build, so the site itself never sends an API key header */
let aiDirectHead=null;
/*@dev-only*/aiDirectHead=c=>({'x-api-key':c.key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true','content-type':'application/json'});
{const h=location.hash;if(/ai-direct|ai-proxy/.test(h)){P.ai=Object.assign({},P.ai||{},{direct:/ai-direct/.test(h),okC:false});savePrefs()}}/*@end-dev-only*/
const aiDirect=c=>!!(aiDirectHead&&c.direct),
  aiPurl=c=>(c.purl||(/^https?:$/.test(location.protocol)?location.origin+'/api/ai':PROXY_URL)).replace(/\/+$/,''),
  aiCNeed=c=>aiDirect(c)?(c.key?'':'Paste your Anthropic API key in Settings'):!c.purl&&!/^https?:$/.test(location.protocol)?'A copy of StoreyBook opened from a file cannot use the shared AI. Open StoreyBook from its website, or use Ollama or Copy and paste.':(c.pass?'':'Type the passcode in Settings. Contact Jeff for the passcode.'),
  aiC401=c=>aiDirect(c)?'Anthropic rejected the API key (401). Check it in Settings.':'Wrong passcode. Contact Jeff for the passcode.',
  aiCSaid=c=>aiDirect(c)?'Anthropic said':'The shared AI said';
const aiCHead=c=>aiDirect(c)?aiDirectHead(c):{'X-App-Pass':c.pass||'','content-type':'application/json'};
/* what the proxy has left today for this person, from the last check */AI.left=null;
async function aiModels(){const c=aiCfg();
  if(aiIsC(c)){const need=aiCNeed(c);if(need)throw new Error(need);const D=aiDirect(c),r=await fetch(D?c.curl.replace(/\/+$/,'')+'/v1/models?limit=50':aiPurl(c)+'/check',D?{headers:aiCHead(c)}:{method:'POST',headers:aiCHead(c),body:'{}'});if(r.status===401)throw new Error(aiC401(c));if(!r.ok){let t='';try{const j=await r.json();t=(j.error&&j.error.message)||''}catch(e){}throw new Error(t&&!D&&r.status!==500?t:aiCSaid(c)+' '+r.status+(t?': '+t:''))}
    if(!D){const j=await r.json();AI.left=j.left||null;/* the model the service wants for buildings modelled on real ones */AI.refModel=typeof j.ref_model==='string'&&/^claude-[a-z0-9-]+$/.test(j.ref_model)?j.ref_model:null;/* the service decides which models it offers (a preview site may offer one more than the live site); the app shows what it is given */const ms=(j.models||[]).filter(m=>/^claude-[a-z0-9-]+$/.test(m));return ms.length?ms:PROXY_MODELS}
    const j=await r.json();(j.data||[]).forEach(m=>{if(m&&m.id&&m.max_tokens>0)AI_CAP[m.id]=m.max_tokens});const ms=(j.data||[]).map(m=>m.id).filter(id=>/^claude/.test(id));return ms.length?ms:CLAUDE_MODELS}
  const r=await fetch(c.url.replace(/\/+$/,'')+'/api/tags');if(!r.ok)throw new Error('HTTP '+r.status);const j=await r.json();return(j.models||[]).map(m=>m.name)}
/* the most a Claude model may write in one answer, as its model list gives it */const AI_CAP={};
const AI_SCHEMA={type:'object',properties:{reply:{type:'string'},commands:{type:'array',items:{type:'object'}}},required:['reply','commands']};
async function aiChat(messages,onTok,schema,opt){const c=aiCfg();if(!aiModel(c))throw new Error('Pick a model first (Settings in this panel)');AI.ctrl=new AbortController();
  const out=await(aiIsC(c)?aiChatClaude(c,messages,onTok,schema,opt):aiChatOllama(c,messages,onTok,schema));await aiHome();return out}
/* the answer belongs to the plan the request was sent from. If another plan is open when it arrives, it waits until the user is back on that plan */
function aiHome(){const t=AI.tab;if(!t||t===curTab)return Promise.resolve();if(!tabs.includes(t))return Promise.reject(new Error(AI_CLOSED));const nm=(t.S&&t.S.name)||'that plan';toast(`The AI has answered. Go back to “${nm}” to see it.`);aiState(`Answer ready. Go back to “${nm}” to see it.`);
  return new Promise((res,rej)=>{AI.wait={tab:t,res,rej};if(AI.ctrl)AI.ctrl.signal.addEventListener('abort',()=>{if(AI.wait&&AI.wait.tab===t)AI.wait=null;rej(new DOMException('Stopped','AbortError'))},{once:true})})}
/* stopped or failed part-way: put the plan back as it was, on the plan the request came from */
function aiRoofBack(pre){roofMode=!!pre.roof;roofRefObjs=[];if(roofMode){S.objs=clone(S.bld.roofFit||[]);try{roofRefObjs=bldObjs(topLevel()).filter(q=>(q.t==='wall'&&!q.site)||q.t==='room')}catch(e){}}}
function aiRestore(pre){const t=AI.tab||curTab;if(t!==curTab){if(tabs.includes(t)){t.S=pre.S;t.past=pre.past;t.future=pre.future;saveTabData(t,t.S)}return}
  if(cmp&&cmp.snapId==null)cmp=null;AI.pending=null;S=pre.S;curTab.S=S;aiRoofBack(pre);past=pre.past;future=pre.future;pastBytes=pre.bytes;clashDirty=true;try{syncUnder()}catch(x){}try{aiBar()}catch(x){}$('#pname').value=S.name;renderFloorUI();render();renderInspector();if(is3D)build3D()}
async function aiChatOllama(c,messages,onTok,schema){
  const body={model:c.model,messages,stream:true,format:schema||AI_SCHEMA,options:{num_ctx:c.ctx,temperature:0.2}};if(c.think===false)body.think=false;
  let r=await fetch(c.url.replace(/\/+$/,'')+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AI.ctrl.signal});
  if(r.status===400&&body.think===false){delete body.think;r=await fetch(c.url.replace(/\/+$/,'')+'/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AI.ctrl.signal})}
  if(!r.ok){let t='';try{t=(await r.json()).error||''}catch(e){}throw new Error(`Ollama said ${r.status}${t?': '+t:''}`)}
  const rd=r.body.getReader(),dec=new TextDecoder();let buf='',out='',n=0;
  for(;;){const{value,done}=await rd.read();if(done)break;buf+=dec.decode(value,{stream:true});let k;while((k=buf.indexOf('\n'))>=0){const line=buf.slice(0,k).trim();buf=buf.slice(k+1);if(!line)continue;let j;try{j=JSON.parse(line)}catch(e){continue}if(j.error)throw new Error(j.error);if(j.message&&j.message.content){out+=j.message.content;n++;onTok&&onTok(n,out)}}}
  return out}
/* Claude: the Messages API straight from the browser; the answer comes through one tool whose input is the {reply, commands} object, streamed as JSON pieces. The tool is asked for in the instructions, not forced: the current models (Sonnet 5.5, Opus 5.5 and the Fable line) answer a forced tool_choice with a 400 (found by Jeff, 7 Dec 2026) */
async function aiChatClaude(c,messages,onTok,schema,opt){const imp=opt&&opt.importTool,web=!!(opt&&opt.web)&&!aiDirect(c);{const need=aiCNeed(c);if(need)throw new Error(need)}
  const sys=messages.filter(m=>m.role==='system').map(m=>m.content).join('\n\n');const msgs=[];messages.filter(m=>m.role!=='system').forEach(m=>{const last=msgs[msgs.length-1];if(last&&last.role===m.role){last.content+='\n\n'+m.content;if(m.images)last.images=(last.images||[]).concat(m.images)}else msgs.push(Object.assign({role:m.role,content:m.content},m.images?{images:m.images}:{}))});
  /* pictures ride as image blocks ahead of the text */
  msgs.forEach(m=>{if(m.images){m.content=m.images.map(d=>({type:'image',source:{type:'base64',media_type:'image/jpeg',data:d}})).concat([{type:'text',text:m.content}]);delete m.images}});
  while(msgs.length&&msgs[0].role!=='user')msgs.shift();
  /* room for the answer: the current models think before they answer and the thinking counts against max_tokens, so 16,000 cut a whole-building answer off part-way (Jeff, 7 Dec 2026). 64,000, or the model's own limit where that is lower */
  /* a reference build on the shared service goes to the model the service names for it, whatever the picker says (owner's decision, 11 Dec 2026); its check and correction rounds too */const model=!aiDirect(c)&&AI.refNow&&AI.refModel?AI.refModel:c.cmodel;
  const body={model,max_tokens:aiDirect(c)?Math.min(64000,AI_CAP[c.cmodel]||64000):PROXY_MAX,system:sys,messages:msgs,stream:true,tools:[{name:'apply_commands',description:schema?'Send the reply for the user and the brief read from the requirements.':'Send the reply for the user and the StoreyBook commands to run.',input_schema:schema||AI_SCHEMA}],tool_choice:{type:'auto',disable_parallel_tool_use:true}};if(imp)body.tools.push(imp);/* a reference build may look a named building up first: Anthropic's own web search, run on their side (the proxy sets how many searches) */if(web){body.tools.push({type:'web_search_20260318',name:'web_search',max_uses:4,allowed_callers:['direct']});/* Anthropic refuses "one tool call at a time" together with its web search (400: disable_parallel_tool_use cannot be used with programmatic tool calling; found live, 11 Dec 2026). Without it the model could answer twice: only its first answer is read, below */body.tool_choice={type:'auto'}}body.system=(sys?sys+'\n\n':'')+(web?`You may use web_search first, a few times at most. Then answer by calling exactly one tool, once: ${imp?'the import_drawing tool when the user wants an attached floor plan drawing traced, otherwise ':''}the apply_commands tool. Put everything you want to say to the user in its fields. Do not answer in plain text outside the tool call.`:imp?'Always answer by calling exactly one tool, once: the import_drawing tool when the user wants an attached drawing built, otherwise the apply_commands tool. Put everything you want to say to the user in its fields. Do not answer in plain text outside the tool call.':'Always answer by calling the apply_commands tool, exactly once. Put everything you want to say to the user in its fields. Do not answer in plain text outside the tool call.');
  const post=()=>fetch((aiDirect(c)?c.curl.replace(/\/+$/,''):aiPurl(c))+'/v1/messages',{method:'POST',headers:aiCHead(c),body:JSON.stringify(body),signal:AI.ctrl.signal});let r=await post(),t='';
  /* an older model with a lower limit that the list did not give: once more with the old 16,000 */if(r.status===400&&body.max_tokens>16000){try{const j=await r.json();t=(j.error&&j.error.message)||''}catch(e){}if(/max_tokens/.test(t)){body.max_tokens=16000;t='';r=await post()}}
  if(!r.ok){if(!t)try{const j=await r.json();t=(j.error&&j.error.message)||''}catch(e){}throw new Error(r.status===401?aiC401(c):!aiDirect(c)&&t&&[403,413,429,502,503].includes(r.status)?t:`${aiCSaid(c)} ${r.status}${t?': '+t:''}`)}
  if(!aiDirect(c)){const lf=r.headers.get('x-limit-remaining');if(lf!=null&&AI.left)AI.left.quick=+lf}
  const rd=r.body.getReader(),dec=new TextDecoder();let buf='',out='',txt='',n=0,stop='',tname='',blk='',got=0;
  for(;;){let value,done;/* the answer had started and the line then broke (a phone that locks or changes network part-way does this): said as that, not as "could not reach" */try{({value,done}=await rd.read())}catch(e){if(e&&e.name==='AbortError')throw e;throw new Error(web?'The connection dropped while the AI was searching and answering. Keep StoreyBook open on screen until it finishes, and send it again.':'The connection dropped while the AI was answering. Send it again.')}if(done)break;buf+=dec.decode(value,{stream:true});let k;while((k=buf.indexOf('\n'))>=0){const line=buf.slice(0,k).trim();buf=buf.slice(k+1);if(!line.startsWith('data:'))continue;let j;try{j=JSON.parse(line.slice(5).trim())}catch(e){continue}
    if(j.type==='error')throw new Error((j.error&&j.error.message)||'Anthropic stream error');
    if(j.type==='content_block_start'&&j.content_block){blk=j.content_block.type;if(blk==='tool_use'){/* the first answer counts; a second tool call in the same reply is left out */got++;if(got===1)tname=j.content_block.name||'';else blk='extra'}else if(blk==='server_tool_use')aiState('Searching the web…')}
    if(j.type==='content_block_delta'&&j.delta){if(j.delta.type==='input_json_delta'){/* only the answer's own tool call: a web search's query arrives the same way */if(blk==='tool_use'){out+=j.delta.partial_json||'';n++;onTok&&onTok(n,out)}}else if(j.delta.type==='text_delta')txt+=j.delta.text||''}
    if(j.type==='message_delta'&&j.delta&&j.delta.stop_reason)stop=j.delta.stop_reason}}
  if(stop==='pause_turn'&&!out)throw new Error('The web search took too long to finish. Send it again, or attach photos of the building so no search is needed.');
  if(stop==='max_tokens')throw new Error('The answer was too long and got cut off. Ask for less at a time, e.g. one floor per request.');
  /* the model chose to import the drawing: StoreyBook starts the import job instead of running commands */
  if(tname==='import_drawing'){let inp={};try{inp=JSON.parse(out||'{}')}catch(e){}return JSON.stringify({__tool:'import_drawing',input:inp,reply:'',commands:[]})}
  /* a model that answered in plain words all the same: the words are the reply, with nothing to run */
  return out||(txt&&!schema&&txt.indexOf('{')<0?JSON.stringify({reply:txt.trim(),commands:[]}):txt)}
function aiParse(t){let s=String(t||'').trim();
  /* tidy what comes back: a bare list of commands, a single command, or one command object where a list belongs are all usable */
  const fin=j=>{if(Array.isArray(j))j={reply:'',commands:j};if(!j||typeof j!=='object')throw new Error('The model did not return JSON');if(j.do&&j.commands==null)j={reply:'',commands:[j]};if(j.commands&&!Array.isArray(j.commands)&&typeof j.commands==='object')j.commands=[j.commands];if(!Array.isArray(j.commands))j.commands=[];return j};
  const s0=s.replace(/^```(?:json)?/i,'').replace(/```$/,'').trim();if(s0[0]==='['){try{const arr=JSON.parse(s0);if(Array.isArray(arr)&&arr.every(x=>x&&typeof x==='object'))return fin(arr)}catch(e){}}
  /* start at the answer object itself, not at a brace in the chat around it */
  const m=s.search(/\{\s*["“](?:reply|commands|brief|outline|rooms|width_m|stacking)["”]/),a=m>=0?m:s.indexOf('{');if(a<0)throw new Error('The model did not return JSON');
  /* and stop where that object closes, so text after it does not matter */
  const end=b=>{let d=0,q=false,es=false;for(let i=0;i<b.length;i++){const c=b[i];if(q){if(es)es=false;else if(c==='\\')es=true;else if(c==='"')q=false}else if(c==='"')q=true;else if(c==='{'||c==='[')d++;else if(c==='}'||c===']'){d--;if(!d)return i}}return -1};
  let perr=null;const tryP=b=>{const e=end(b);if(e<0)return null;try{return JSON.parse(b.slice(0,e+1))}catch(x){perr=x;return null}};
  let j=tryP(s.slice(a));if(!j&&/[“”]/.test(s))j=tryP(s.slice(a).replace(/[“”]/g,'"'));if(j)return fin(j);
  {const e=perr||new Error('cut off');/* cut off or slightly broken: keep everything up to the last complete command */let body=s.slice(a),ok=null;for(let i=0,cut=body.length;i<400&&cut>0;i++){cut=body.lastIndexOf('}',cut-1);if(cut<0)break;const head=body.slice(0,cut+1);for(const tail of [']}','}',']}}','']){try{ok=JSON.parse(head+tail);break}catch(x){}}if(ok)break}if(!ok||typeof ok!=='object')throw new Error('The model’s answer was not valid JSON and could not be repaired ('+String(e.message).slice(0,80)+')');j=ok;j.cut=true}return fin(j)}
