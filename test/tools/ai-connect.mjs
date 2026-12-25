/* The one way every suite connects the app to the shared AI (consult, interview, ref-ai, spec, team). The newer chat keeps the list of AIs and the settings behind
   a menu, so a mouse click on them waits for ever; here the app's own buttons are pressed from inside the page, which works on the old chat and the new one. When the
   chat changes again this is the one place to put right.
   The passcode is a placeholder: the real one is added by the network of an approved run, never here.

     node test/tools/ai-connect.mjs try <out dir> [spec ref team interview]
        runs each suite's real command against a copy of the web build on this machine (deploy/, made by: node build.js --web) with a stand-in for the AI service.
        Free: nothing leaves this machine. It says whether each suite gets through, not how good an answer is
     node test/tools/ai-connect.mjs serve          only the site with its stand-in, for a look by hand */
import fs from 'fs';import http from 'http';import path from 'path';import {spawn} from 'child_process';import {fileURLToPath} from 'url';

export async function connectShared(pg,{tries=40,ask=false}={}){
  await pg.waitForSelector('#ai-dot,#b-ai',{state:'attached',timeout:30000});
  const miss=await pg.evaluate(async keep=>{const q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t)),till=async s=>{for(let i=0;i<40;i++){const e=q(s);if(e)return e;await w(100)}return null};
    const p=await till('#ai-panel');if(!p)return'#ai-panel';if(p.hidden)(q('#ai-dot')||q('#b-ai')).click();await w(700);
    const tab=await till('#ai-tabs [data-prov=claude]');if(!tab)return'the Claude tab';tab.click();await w(300);
    let pass=q('#ai-pass');if(!pass){const s=q('#ai-panel [data-ai=set]');if(s)s.click();pass=await till('#ai-pass')}if(!pass)return'the passcode box';pass.value='proxy-injected';for(const e of['input','change'])pass.dispatchEvent(new Event(e,{bubbles:true}));await w(200);
    /* the request is to be built at once, not asked about first (577-ai-interview.js), unless the suite is there for the questions (ask: true) */const a=q('#ai-ask');if(!keep&&a&&a.checked)a.click();
    const t=q('#ai-panel [data-ai=test]');/* greyed out once connected */if(t&&!t.disabled)t.click();await w(400);const g=q('.ai-set'),d=q('#ai-panel [data-ai=setdone]');if(d&&(!g||g.open))d.click();return''},ask);
  if(miss)throw new Error('the app\'s way to connect has changed: no '+miss+' (test/tools/ai-connect.mjs)');
  let conn='';for(let i=0;i<tries;i++){conn=(await pg.textContent('#ai-conn')||'').trim();if(/Connected/.test(conn))break;await pg.waitForTimeout(500)}return conn}

/* ---- the stand-in ---- */
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),MODELS=['claude-haiku-5-5','claude-sonnet-5-5','claude-opus-5-5'];
/* what it answers: a small room where commands are asked for, words where words are */
export function standInSse(B){const tool=(B.tools||[]).find(t=>t.name==='apply_commands')||null,json={reply:'Built it.',commands:[{do:'room',name:'Stand-in room',x:0,y:0,w:12000,h:8000}]},ev=[{type:'message_start',message:{id:'m1',role:'assistant',model:B.model,content:[],usage:{input_tokens:100,output_tokens:1}}}],text=tool?JSON.stringify(json):'A stand-in answered. No figure is given.';
  ev.push({type:'content_block_start',index:0,content_block:tool?{type:'tool_use',id:'t1',name:tool.name,input:{}}:{type:'text',text:''}},{type:'content_block_delta',index:0,delta:tool?{type:'input_json_delta',partial_json:text}:{type:'text_delta',text}},{type:'content_block_stop',index:0},{type:'message_delta',delta:{stop_reason:tool?'tool_use':'end_turn'},usage:{output_tokens:50}},{type:'message_stop'});
  return ev.map(j=>`event: ${j.type}\ndata: ${JSON.stringify(j)}\n\n`).join('')}
export async function serveStandIn(){const {serveDeploy}=await import('../release/serve-deploy.mjs');if(!fs.existsSync(path.join(ROOT,'deploy','_headers')))throw new Error('no web build: run node build.js --web first');const D=await serveDeploy(),got=[];
  const s=http.createServer((q,r)=>{const u=new URL(q.url,'http://x').pathname;if(!u.startsWith('/api/')){http.get(D.url+q.url,x=>{r.writeHead(x.statusCode,x.headers);x.pipe(r)}).on('error',()=>{r.statusCode=502;r.end()});return}
    let b='';q.on('data',d=>b+=d);q.on('end',()=>{got.push(u);const J=(c,o)=>{r.writeHead(c,{'content-type':'application/json'});r.end(JSON.stringify(o))};if(/\/api\/ai\/check$/.test(u))return J(200,{ok:true,models:MODELS,specialists:['arch','elec','mech','cns','qs'],left:{quick:300,import:10}});
      if(/\/v1\/messages$/.test(u)){/* a suite that asks without end is stopped here, before it can do so on a real site */if(got.filter(u=>/messages$/.test(u)).length>+(process.env.TRY_MAX||150))return J(400,{error:{type:'invalid_request_error',message:'the stand-in stops here: too many requests'}});let B={};try{B=JSON.parse(b)}catch(e){}r.writeHead(200,{'content-type':'text/event-stream','x-limit-remaining':'299'});return r.end(standInSse(B))}J(404,{error:{message:'the stand-in has no such service'}})})});
  await new Promise(k=>s.listen(0,'127.0.0.1',k));return{url:'http://127.0.0.1:'+s.address().port,got,close:()=>{s.closeAllConnections&&s.closeAllConnections();s.close();D.close()}}}

if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){const[cmd,out,...want]=process.argv.slice(2);
  if(cmd==='serve'){const s=await serveStandIn();console.log(s.url)}
  else if(cmd==='try'&&out){const s=await serveStandIn();fs.mkdirSync(out,{recursive:true});const T=f=>path.join(ROOT,'test/tools',f),env={...process.env,SPEC_NOPROXY:'1',SB_AINEXT:'1',TEAM_ROUNDS:'1',TEAM_REQUESTS:'12'};for(const k of Object.keys(env))if(/^https?_proxy$/i.test(k))delete env[k];
    const JOBS={spec:[T('spec-suite.mjs'),s.url,out+'/spec','--disc=arch','--only=arch-1','--mode=on'],ref:[T('ref-ai.mjs'),s.url,out+'/ref','Add a room of 12 by 8 m'],team:[T('team-suite.mjs'),s.url,out+'/team'],interview:[T('interview-suite.mjs'),s.url,out+'/interview','owner']};let bad=0;
    {const c=JSON.parse(fs.readFileSync(T('refs/spec-arch.json'),'utf8')).cases[0].id;JOBS.spec[4]='--only='+c;JOBS.team.push(JSON.parse(fs.readFileSync(T('team-cases.json'),'utf8')).cases?.[0]?.name||'')}
    for(const k of want.length?want:Object.keys(JOBS)){const n=s.got.length;let log='';const code=await new Promise(res=>{const p=spawn('node',JOBS[k].filter(Boolean),{env,cwd:ROOT}),t=setTimeout(()=>p.kill(),+(process.env.TRY_MS||240000));for(const o of[p.stdout,p.stderr])o.on('data',d=>{log+=d});p.on('close',c=>{clearTimeout(t);res(c)})});fs.writeFileSync(path.join(out,k+'.log'),log);
      const G=s.got.slice(n),asked=G.filter(u=>/messages$/.test(u)).length,/* the suite must get as far as its own work, not only connect */ok=G.some(u=>/check$/.test(u))&&asked>0&&asked<=+(process.env.TRY_MAX||150)&&!/did not start|^not run/m.test(log);if(!ok)bad++;console.log(`${ok?'PASS':'FAIL'}  ${k}: ${G.some(u=>/check$/.test(u))?'connected':'did not connect'}, ${asked} requests answered by the stand-in, ended with ${code}`);if(!ok||code)console.log(log.split('\n').slice(-8).map(l=>'      '+l.slice(0,240)).join('\n'))}
    s.close();process.exit(bad?1:0)}
  else{console.error('usage: ai-connect.mjs try <out dir> [spec ref team interview] | serve');process.exit(2)}}
