/* smoke checks: the agents on the Claude platform, against a stand-in for the platform account kept in this process. Nothing leaves this machine.
   s-agent-site   a preview site never changes the live site's agent. LIVE_TEXT is the sha256 of the live site's agent as it stood on 22 Dec 2026 (name,
                  model, instructions and tools, as sent): if the live agent is changed on purpose, change the number in the same commit and say so
   s-agent-chat   on a preview a design starts from the brief agreed in the chat, with no file; the live site refuses it as it always did */
import fs from 'node:fs';import {createHash} from 'node:crypto';
const SVC=new URL('../../../../functions/api/ai/[[path]].js',import.meta.url);
const LIVE='https://storeybook.pages.dev',PREV='https://main.storeybook.pages.dev';
const LIVE_TEXT='88a9d30faf42ffc5',LIVE_HASH='b214d436885a370d',LIVE_NAME='StoreyBook design agent';
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0,16);
/* the platform account: agents and sandboxes found by name, updated by id, sessions that only start */
export function fakeAccount(){const A={agents:[],envs:[],sessions:[],calls:[]};let n=0;const J=(o,st)=>new Response(JSON.stringify(o),{status:st||200,headers:{'content-type':'application/json'}});
  A.add=(kind,id,b)=>{const o=Object.assign({},b,{id,version:1});A[kind].push(o);return o};
  A.fetch=async(u,o={})=>{const url=new URL(String(u)),p=url.pathname,m=o.method||'GET',b=typeof o.body==='string'?JSON.parse(o.body):null;if(url.hostname!=='api.anthropic.com')throw new Error('a call left the test: '+url.hostname);A.calls.push({p,m,b});
    const list=/^\/v1\/(agents|environments)$/.exec(p),one=/^\/v1\/(agents|environments)\/(\w+)$/.exec(p),K={agents:'agents',environments:'envs'};
    if(list&&m==='GET')return J({data:A[K[list[1]]]});if(list)return J(A.add(K[list[1]],(list[1]==='agents'?'agent_n':'env_n')+(++n),b));
    if(one){const x=A[K[one[1]]].find(x=>x.id===one[2]);if(!x)return J({error:{message:'not found'}},404);if(b)Object.assign(x,b,{version:x.version+1});return J(x)}
    if(p==='/v1/sessions'&&m==='POST'){const s=Object.assign({},b,{id:'sesn_acc'+String(++n).padStart(4,'0')});A.sessions.push(s);return J(s)}
    return J({error:{message:'not in the stand-in: '+p}},404)};return A}
export const fakeKV=()=>{const m=new Map();return{m,get:async(k,t)=>{const v=m.get(k);return v==null?null:t==='json'?JSON.parse(v):v},put:async(k,v)=>{m.set(k,String(v))}}};
let IP=0;
/* one request to the service as Cloudflare would pass it on, its calls to the platform answered by the stand-in: the service gets a fetch of its own, so checks
   that run at the same time are not disturbed */
const service=A=>A.svc||(A.svc=(globalThis.__sbAcc=globalThis.__sbAcc||[],globalThis.__sbAcc.push(A),import('data:text/javascript;base64,'+Buffer.from(`const fetch=(...a)=>globalThis.__sbAcc[${globalThis.__sbAcc.length-1}].fetch(...a);\n`+fs.readFileSync(SVC,'utf8')).toString('base64'))));
export async function askSite(A,kv,host,path,body,set){const W=await service(A),env={ANTHROPIC_API_KEY:'sk-test',APP_PASS:'letmein',LIMITS:kv};if(set)env.SB_DEPLOYMENT=set;
  const r=await W.onRequest({env,params:{},request:new Request(host+'/api/ai'+path,{method:'POST',headers:{'content-type':'application/json','x-app-pass':'letmein',origin:host,'cf-connecting-ip':'198.51.100.'+(++IP)},body:JSON.stringify(body)})});return{st:r.status,j:await r.json()}}
const DESIGN={files:[{file:'file_a1',name:'brief.txt'}],text:'An office',rules:'commands'},DRAW={sheets:[{file:'file_b1',w:1000,h:700}]};
export const checks=[
{id:'s-agent-site',name:'AI service: a preview site has its own agent, sandbox and saved ids on the Claude platform and never changes the live site\'s; the live agent\'s name, saved id and text are what they have always been, and a live site with its agent saved makes no change to it',
 open:false,timeout:60000,run:async()=>{const d={};try{
  /* a live site's first job makes its agent: the name and the text */
  const A=fakeAccount(),kv=fakeKV();d.live1=(await askSite(A,kv,LIVE,'/design',DESIGN)).st;const L=A.agents[0],{id,version,...sent}=L;d.liveName=L.name;d.liveText=sha(sent);d.saved=JSON.parse(kv.m.get('cfg:import-agent')||'{}');
  /* previews on the same account, sharing the store or with their own, known by address or by the setting, designing and reading drawings */
  const was=JSON.stringify([L,A.envs[0],kv.m.get('cfg:import-agent')]),kv2=fakeKV();d.prev=[];
  for(const [k,host,path,body,set] of [[kv,PREV,'/design',DESIGN],[kv,PREV,'/import',DRAW],[kv2,PREV,'/design',DESIGN,'preview'],[kv2,'https://abc123.storeybook.pages.dev','/import',DRAW,'preview']]){d.prev.push((await askSite(A,k,host,path,body,set)).st)}
  d.liveSame=was===JSON.stringify([L,A.envs[0],kv.m.get('cfg:import-agent')]);d.names=A.agents.map(x=>x.name);d.envNames=A.envs.map(x=>x.name);d.used=A.sessions.map(s=>[s.agent,s.environment_id]);d.prevId=A.agents[1]&&A.agents[1].id;
  /* a preview whose own store still holds the live agent's id from before does not touch it */
  const kv3=fakeKV();kv3.m.set('cfg:import-agent',JSON.stringify({agent:L.id,env:A.envs[0].id,hash:'old'}));d.old=(await askSite(A,kv3,PREV,'/design',DESIGN)).st;d.liveSame2=was===JSON.stringify([L,A.envs[0],kv.m.get('cfg:import-agent')]);
  /* the live site as it is today, its id saved before this change: it is used as it is, with no call that writes an agent */
  const kv4=fakeKV();kv4.m.set('cfg:import-agent',JSON.stringify({agent:L.id,env:A.envs[0].id,hash:LIVE_HASH}));const k=A.calls.length;d.live2=(await askSite(A,kv4,LIVE,'/design',DESIGN,'live')).st;d.live2Calls=A.calls.slice(k).map(c=>c.m+' '+c.p);d.live2Agent=A.sessions.at(-1).agent;
  const P=d.names.filter(x=>x!==LIVE_NAME);
  return{pass:d.live1===200&&d.liveName===LIVE_NAME&&d.liveText===LIVE_TEXT&&d.saved.agent===L.id&&d.saved.hash===LIVE_HASH&&d.prev.every(x=>x===200)&&d.old===200&&d.liveSame&&d.liveSame2&&P.length===1&&P[0]==='StoreyBook design agent (preview)'&&d.names.length===2&&d.envNames.length===2
    &&d.used[0][0]===L.id&&d.used.slice(1).every(u=>u[0]===d.prevId&&u[1]!==d.used[0][1])&&d.live2===200&&d.live2Calls.join()==='POST /v1/sessions'&&d.live2Agent===L.id,detail:d}}
  catch(e){d.err=String(e&&e.stack||e).slice(0,400);return{pass:false,detail:d}}}},
{id:'s-agent-chat',name:'AI service: on a preview the architect designs from a brief agreed in the chat, with no file, in the interview\'s question shape, under its own lower cap; the live site still asks for a file and its /check answer is as it was',
 open:false,timeout:60000,run:async()=>{const d={};try{const A=fakeAccount(),kv=fakeKV(),B={brief:'People: 120. Sprinklers: yes (assumed).',text:'I have a 1000 sqm place',rules:'RULES ARC-41'};
  const r=await askSite(A,kv,PREV,'/design',B);d.st=r.st;const s=A.sessions[0]||{},t=(((s.initial_events||[])[0]||{}).content||[]).map(c=>c.text||c.type).join('|');d.budget=s.budget&&s.budget.max_list_cost.amount;d.msg=t;d.res=(s.resources||[]).length;
  const sys=A.agents[0].system;d.shape=/"questions":\[\{"id":/.test(sys)&&/"assumed":true/.test(sys)&&!/"questions":\["\.\.\."\]/.test(sys);d.job3=/JOB 3: DESIGN FROM A CONVERSATION/.test(sys)&&/plan_floor/.test(sys)&&/Do not place rooms, corridors, stairs, lifts, toilets or desks by coordinates/.test(sys);
  d.none=(await askSite(A,kv,PREV,'/design',{text:'x'})).st;
  const L=fakeAccount(),lk=fakeKV(),l=await askSite(L,lk,LIVE,'/design',B);d.live=[l.st,L.agents.length,L.sessions.length];
  d.chk=[(await askSite(A,kv,PREV,'/check',{})).j.chat_design,'chat_design' in (await askSite(L,lk,LIVE,'/check',{})).j];
  return{pass:d.st===200&&d.budget==='150'&&/People: 120/.test(t)&&/1000 sqm/.test(t)&&/ARC-41/.test(t)&&/^JOB 3/.test(t)&&d.shape&&d.job3&&d.none===400&&d.live.join()==='400,0,0'&&d.chk[0]===true&&d.chk[1]===false,detail:d}}
  catch(e){d.err=String(e&&e.stack||e).slice(0,400);return{pass:false,detail:d}}}},
];
