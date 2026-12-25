/* The one way every suite connects the app to the shared AI (consult, interview, ref-ai, spec, team, and the check s-ai-places), by the page's own controls. When the assistant
   changes again this is the one place to put right. It knows three layouts, so that the live site can still be compared with the preview: the three places of 25 Dec 2026
   (Chat, Consultants, Connection: Claude's settings stand in its card under Connection); the chat before that, with the list "Who answers" and Settings behind menus; and the
   first one, with a row of AIs over the chat.
     await connectShared(pg)              opens the assistant, connects, comes back to the chat and gives the line of state. A request is then built at once, not asked about first
     await connectShared(pg,{ask:true})   the same, and the app may still ask its questions first (577-ai-interview.js)
     await openTeam(pg)                   presses Design team, wherever it stands
   The passcode is a placeholder: the real one is added by the network of an approved run, never here.

     node test/tools/ai-connect.mjs try <out dir> [spec ref team interview]
        runs each suite's real command against a copy of the web build on this machine (deploy/, made by: node build.js --web) with a stand-in for the AI service.
        Free: nothing leaves this machine. It says whether each suite gets through, not how good an answer is
     node test/tools/ai-connect.mjs serve          only the site with its stand-in, for a look by hand */
import fs from 'fs';import http from 'http';import path from 'path';import {spawn} from 'child_process';import {fileURLToPath} from 'url';

const there=async(pg,s)=>!!(await pg.$(s)),shown=(pg,s)=>pg.isVisible(s).catch(()=>false);
export async function connectShared(pg,{tries=40,ask=false}={}){let at='';const press=async(s,what)=>{at=what;await pg.click(s,{timeout:10000})};
  try{at='the assistant\'s button';await pg.waitForSelector('#ai-dot,#b-ai',{state:'attached',timeout:30000});if(!await shown(pg,'#ai-panel .ai-panel'))await press('#ai-dot',at);await pg.waitForTimeout(800);
    const places=await there(pg,'[data-ncp=conn]');
    if(places){await press('[data-ncp=conn]','Connection');await pg.waitForTimeout(300);if(!await shown(pg,'#ai-pass'))await press('[data-ncpc=claude]','the Claude card')}
    else{if(await there(pg,'#nc-who'))await press('#nc-who','the list Who answers');await press('#ai-tabs [data-prov=claude]','the Claude tab');await pg.waitForTimeout(300);
      if(!await shown(pg,'#ai-pass')){if(await there(pg,'#nc-more'))await press('#nc-more','the menu');await press('#ai-panel [data-ai=set]','Settings')}}
    await pg.waitForTimeout(300);at='the passcode box';await pg.fill('#ai-pass','proxy-injected',{timeout:10000});await pg.dispatchEvent('#ai-pass','change');await pg.waitForTimeout(200);
    if(!ask){const a=await pg.$('#ai-ask');if(a&&await a.isChecked()){at='the box that lets it ask first';await a.click({timeout:10000})}}
    {/* greyed out once connected */const t=await pg.$('#ai-panel [data-ai=test]');if(t&&await t.isEnabled()){at='the button that connects';await t.click({timeout:10000})}}
    let conn='';for(let i=0;i<tries;i++){conn=(await pg.textContent('#ai-conn')||'').trim();if(/^Connected/.test(conn))break;await pg.waitForTimeout(500)}
    if(places){await press('[data-ncp=chat]','Chat');await pg.waitForTimeout(300)}else if(await shown(pg,'#ai-panel [data-ai=setdone]'))await press('#ai-panel [data-ai=setdone]','Done');
    return conn}
  catch(e){throw new Error(`the app's way to connect has changed: ${at} could not be used (test/tools/ai-connect.mjs). ${String(e.message||e).split('\n')[0]}`)}}
export async function openTeam(pg){if(!await shown(pg,'#ai-panel [data-ai=team]')&&await there(pg,'#nc-plus'))await pg.click('#nc-plus',{timeout:10000});await pg.click('#ai-panel [data-ai=team]',{timeout:10000})}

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
