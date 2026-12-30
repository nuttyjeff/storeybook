/* shared by the smoke checks: the small helpers and the stand-in servers (Ollama, Anthropic, the AI proxy, the agent loop, the requirements workflow).
   smoke.mjs and the checks in this folder import them from here. Files whose name starts with _ are not check files: the folder runner skips them */
export {openApp,cutFile,row,click,to3D,to2D,scr,touch,drawn,ENGINE,devFile,SUKEYS,devices,flushShots,turn90} from "../../lib.mjs";
export const ev=(pg,fn,arg)=>pg.evaluate(fn,arg);
export const n=pg=>ev(pg,()=>window.__osp.S().objs.length);
export const C=async(pg,fx,fy)=>ev(pg,([fx,fy])=>{const r=document.querySelector('#plan').getBoundingClientRect();return [r.left+r.width*fx,r.top+r.height*fy]},[fx,fy]);
export const mdrag=async(pg,a,b,steps=8)=>{await pg.mouse.move(a[0],a[1]);await pg.mouse.down();for(let i=1;i<=steps;i++){await pg.mouse.move(a[0]+(b[0]-a[0])*i/steps,a[1]+(b[1]-a[1])*i/steps);await pg.waitForTimeout(16)}await pg.mouse.up();await pg.waitForTimeout(150)};
export const libClick=(pg,re)=>ev(pg,re=>{const rows=[...document.querySelectorAll('#lib-list .lib-row')];const r=rows.find(x=>new RegExp(re,'i').test(x.textContent));if(!r)throw new Error('no library row '+re);r.click()},re);
export const sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* the tutorial's own pauses: after a step is done it shows the green tick for 0.9 s before the next step, and a step it moved on without its check met
   waits 0.6 s. The tutorial checks walk through about 80 steps, so these pauses alone took over a minute per run. tutQuick(page) cuts those two pauses,
   and only those (a 900 or 600 ms timer set while the step is marked done), to 50 ms. What each step does, its check, and the decision to move on are
   unchanged. Call it on a page before the tutorial starts; tutQuickInit is the same as an init script, for a page about to open */
export const TUT_QUICK=()=>{if(window.__tutQuick)return;window.__tutQuick=1;const st=window.setTimeout;window.setTimeout=function(f,ms,...a){try{if((ms===900||ms===600)&&window.__osp&&window.__osp.TUT().wait)ms=50}catch(e){}return st.call(this,f,ms,...a)}};
export const tutQuick=pg=>pg.evaluate(TUT_QUICK);
/* Do it for me, as the sweeps through every step of every chapter press it. Chapter 11 stops at its first step until the AI assistant is connected, and
   Do it for me cannot connect anyone (owner, 17 Dec 2026), so on that one step the sweep gives the tutorial a stand-in connection through the test hook
   (tutAiFake, in the test build only) and the step ends by its own check. Run in the page: ev(pg,TUT_AUTO) */
export const TUT_AUTO=()=>{const o=window.__osp,T=o.TUT();if(T.ch===10&&T.i===0)o.tutAiFake(true);else o.tutAuto()};
import http from 'node:http';
import fs from 'node:fs';
import {AsyncLocalStorage} from 'node:async_hooks';
export {http,fs};
/* a stand-in for Ollama: lists one model and streams a JSON answer the way /api/chat does */
export function fakeOllama(){return new Promise(res=>{const got=[];const s=http.createServer((q,r)=>{r.setHeader('Access-Control-Allow-Origin','*');r.setHeader('Access-Control-Allow-Headers','*');if(q.method==='OPTIONS'){r.end();return}
  if(q.url==='/api/tags'){r.end(JSON.stringify({models:[{name:'qwen-test:1b'}]}));return}
  if(q.url==='/api/chat'){let b='';q.on('data',d=>b+=d);q.on('end',async()=>{got.push(JSON.parse(b));const t=JSON.stringify({reply:'Added a pantry.',commands:[{do:'room',name:'AI pantry',x:80000,y:0,w:4000,h:3000}]});r.setHeader('Content-Type','application/x-ndjson');for(let i=0;i<t.length;i+=40){r.write(JSON.stringify({message:{role:'assistant',content:t.slice(i,i+40)},done:false})+'\n');await new Promise(z=>setTimeout(z,5))}r.end(JSON.stringify({done:true})+'\n')});return}
  r.statusCode=404;r.end()});s.listen(0,'127.0.0.1',()=>res({url:'http://127.0.0.1:'+s.address().port,got,close:()=>s.close()}))})}
/* what the stand-in reads off a drawing (picture 0-1000 coordinates on a 1000 x 700 px drawing): a 24 m x 12.6 m box split down the middle,
   two columns, a door in the middle wall, a window, grid lines A-C and 1-2, and a 24 m dimension along the bottom */
export const FAKE_PLAN={dimension:{a:[100,800],b:[900,800],text:'24000',metres:24},scale_bar:null,overall:{width_m:24,depth_m:12.6},
  walls:[{a:[100,100],b:[900,100],exterior:true},{a:[900,100],b:[900,700],exterior:true},{a:[900,700],b:[100,700],exterior:true},{a:[100,700],b:[100,100],exterior:true},{a:[500,100],b:[500,700],exterior:false}],
  columns:[{at:[300,100]},{at:[700,100]}],openings:[{type:'door',at:[500,400],width_m:1},{type:'window',at:[300,100]}],
  grid:[{label:'A',axis:'x',at:100},{label:'B',axis:'x',at:500},{label:'C',axis:'x',at:900},{label:'1',axis:'y',at:100},{label:'2',axis:'y',at:700}],
  rooms:[{name:'Office',at:[300,400]},{name:'Room 2',at:[700,400]}],confidence:'high',scale_note:'The 24000 dimension along the bottom.'};
export const SESS={};/* session ids are numbered across every stand-in, so stand-ins running side by side (folder checks run three at a time) never share one */let SESSN=0;
/* a stand-in for Anthropic's Messages API: lists models and streams a forced tool call as server-sent events */
export function fakeAnthropic(){return new Promise(res=>{const got=[];const s=http.createServer((q,r)=>{r.setHeader('Access-Control-Allow-Origin','*');r.setHeader('Access-Control-Allow-Headers','*');r.setHeader('Access-Control-Allow-Methods','GET,POST,OPTIONS');if(q.method==='OPTIONS'){r.end();return}
  const key=q.headers['x-api-key'];if(key!=='sk-test'){r.statusCode=401;r.end(JSON.stringify({type:'error',error:{type:'authentication_error',message:'invalid x-api-key'}}));return}
  if(q.url.startsWith('/v1/models')){r.end(JSON.stringify({data:[{id:'claude-opus-5-5'},{id:'claude-sonnet-5-5'}]}));return}
  /* the drawing-reader agent's endpoints: one file, one agent, one environment, sessions that are done at once and answer in pixels */
  if(/^\/v1\/(files|agents|environments|sessions)/.test(q.url)){let b='';q.on('data',d=>b+=d);q.on('end',()=>{const J=x=>r.end(JSON.stringify(x));let B=null;try{B=JSON.parse(b)}catch(e){}got.push({h:q.headers,url:q.url,method:q.method,b:B});
    if(q.url==='/v1/files'&&q.method==='POST')return J({id:'file_'+got.length,type:'file'});
    if(/^\/v1\/agents\?/.test(q.url))return J({data:[]});if(q.url==='/v1/agents'&&q.method==='POST')return J({id:'agent_1',version:1});if(/^\/v1\/agents\/agent_1$/.test(q.url))return J({id:'agent_1',version:2});
    if(/^\/v1\/environments\?/.test(q.url))return J({data:[]});if(q.url==='/v1/environments'&&q.method==='POST')return J({id:'env_1'});
    if(q.url==='/v1/sessions'&&q.method==='POST'){const id='sesn_test'+String(++SESSN).padStart(4,'0');SESS[id]={b:B,said:JSON.stringify(B.initial_events),msgs:[((B.initial_events||[])[0]||{content:[{text:''}]}).content[0].text]};return J({id,status:'running'})}
    const m=q.url.match(/^\/v1\/sessions\/(sesn_[a-z0-9]+)(\/events)?/);const S2=m&&SESS[m[1]];if(!S2){r.statusCode=404;return J({type:'error',error:{message:'no session'}})}
    if(m[2]&&q.method==='POST'){const e0=(B&&B.events||[])[0]||{};if(e0.type==='user.message')S2.msgs.push(e0.content[0].text);else S2.stopped=true;return J({data:[]})}
    if(m[2]&&S2.b.metadata&&S2.b.metadata.kind==='design'){const ev=[];S2.msgs.forEach((t,i)=>{const ans=i===0?{kind:'questions',summary:'You need offices for 20 people and two meeting rooms.',questions:['How many floors?','Is there a site limit?'],assumptions:['One floor.','No site limit.']}
        :i===1?{kind:'design',reply:'Built one office floor.',brief:{title:'Agent brief',floors:1,rooms:[{name:'Agent office',qty:1,area:30},{name:'Meeting',qty:2,area:12}]},commands:[{do:'room',name:'Agent office',x:120000,y:0,w:6000,h:5000}]}:{kind:'design',reply:'Fixed.',commands:[]};
      ev.push({type:'user.message',id:'u'+i,content:[{type:'text',text:t}]},{type:'agent.message',id:'a'+i,content:[{type:'text',text:JSON.stringify(ans)}]},{type:'session.status_idle',id:'i'+i,stop_reason:{type:'end_turn'}})});return J({data:ev})}
    if(!m[2])return J({id:m[1],status:'idle',metadata:S2.b.metadata,stats:{active_seconds:42}});
    if(/sheet-2\.jpg/.test(S2.said)){const px=p=>[p[0],p[1]*0.7],P=FAKE_PLAN,box=P.walls.slice(0,4).map(w=>Object.assign({},w,{a:px(w.a),b:px(w.b)})),mid={a:px([500,100]),b:px([500,700]),exterior:false},dim=Object.assign({},P.dimension,{a:px(P.dimension.a),b:px(P.dimension.b)});
      /* L1 on sheet 1: the top wall traced twice, a window on the bottom wall and one on a column, a name outside the walls; the middle wall only after checking. L2 on sheet 2 */
      const l1=chk=>({level:'L1',title:'1ST STOREY PLAN',sheet:1,count:1,dimension:dim,overall:P.overall,walls:box.concat([{a:[300,72],b:[900,72],exterior:true}],chk?[mid]:[]),columns:[{at:px([300,100])}],openings:[{type:'door',at:[500,490],width_m:1},{type:'window',at:[700,490],width_m:1.2},{type:'window',at:px([300,100])}],grid:[],rooms:[{name:'Office',at:[300,280]},{name:'Store',at:[700,280]},{name:'Yard',at:[960,280]}],confidence:'high',scale_note:'The 24000 dimension.',issues:[]}),
        l2={level:'L2',title:'2ND STOREY PLAN',sheet:2,count:1,dimension:null,overall:{},walls:box.concat([mid]),columns:[],openings:[{type:'window',at:[100,280]}],grid:[],rooms:[{name:'Office',at:[300,280]},{name:'Meeting',at:[700,280]}],confidence:'high',scale_note:'',issues:[]};
      const capped=/cost cap test/.test(S2.said),msg=(id,o)=>({type:'agent.message',id,content:[{type:'text',text:JSON.stringify(o)}]});
      return J({data:[{type:'session.status_running',id:'e1'},msg('e2',{stage:'draft',plans:[l1(false),l2]})].concat(capped?[]:[msg('e3',{stage:'checked',plans:[l1(true),l2],issues:[]})],[{type:'session.status_idle',id:'e4',stop_reason:{type:capped?'budget_reached':'end_turn'}}])})}
    const px=p=>[p[0],p[1]*0.7],P=FAKE_PLAN,plan=/blank page/.test(S2.said)?Object.assign({},P,{walls:[]}):Object.assign({},P,{dimension:Object.assign({},P.dimension,{a:px(P.dimension.a),b:px(P.dimension.b)}),walls:P.walls.map(w=>Object.assign({},w,{a:px(w.a),b:px(w.b)})),columns:P.columns.map(c=>({at:px(c.at)})),openings:P.openings.map(o=>Object.assign({},o,{at:px(o.at)})),rooms:P.rooms.map(o=>Object.assign({},o,{at:px(o.at)})),grid:P.grid.map(g=>Object.assign({},g,{at:g.axis==='y'?g.at*0.7:g.at})),issues:['Room 2 looks small for an office.']});
    return J({data:[{type:'session.status_running',id:'e1'},{type:'agent.message',id:'e2',content:[{type:'text',text:JSON.stringify(plan)}]},{type:'session.status_idle',id:'e3',stop_reason:{type:'end_turn'}}]})});return}
  if(q.url==='/v1/messages'){let b='';q.on('data',d=>b+=d);q.on('end',async()=>{const B=JSON.parse(b);/* the service sends the instructions as blocks marked for the prompt cache (11 Dec 2026): the checks read them as one text, and whether they were marked is kept */if(Array.isArray(B.system)){B.sysCached=B.system.some(x=>x&&x.cache_control&&x.cache_control.type==='ephemeral');B.system=B.system.map(x=>(x&&x.text)||'').join('')}got.push({h:q.headers,b:B});
    /* as Anthropic does: one-call-at-a-time cannot go with its web search */if((B.tools||[]).some(x=>/^web_search_2026/.test(x.type||''))&&B.tool_choice&&B.tool_choice.disable_parallel_tool_use){r.statusCode=400;r.setHeader('Content-Type','application/json');r.end(JSON.stringify({type:'error',error:{type:'invalid_request_error',message:'tool_choice.disable_parallel_tool_use: true cannot be used with programmatic tool calling'}}));return}
    if(!(B.tools||[]).some(t=>t.name==='apply_commands')){const sys=String(B.system||''),said=JSON.stringify(B.messages),ans=JSON.stringify(/check a floor plan/.test(sys)?{issues:['Room 2 looks small for an office.']}:/blank page/.test(said)?Object.assign({},FAKE_PLAN,{walls:[]}):FAKE_PLAN);
      if(B.stream!==true){r.setHeader('Content-Type','application/json');r.end(JSON.stringify({id:'m2',type:'message',role:'assistant',model:B.model,content:[{type:'text',text:ans}],stop_reason:'end_turn'}));return}
      r.setHeader('Content-Type','text/event-stream');const e2=(t,d)=>r.write(`event: ${t}\ndata: ${JSON.stringify(Object.assign({type:t},d))}\n\n`);e2('message_start',{message:{id:'m3',role:'assistant',content:[]}});e2('content_block_start',{index:0,content_block:{type:'text',text:''}});
      for(let i=0;i<ans.length;i+=200)e2('content_block_delta',{index:0,delta:{type:'text_delta',text:ans.slice(i,i+200)}});e2('content_block_stop',{index:0});e2('message_delta',{delta:{stop_reason:'end_turn'}});e2('message_stop',{});r.end();return}
    const imp=(B.tools||[]).find(x=>x.name==='import_drawing')&&/please have a look/.test(JSON.stringify(B.messages[B.messages.length-1]))?(B.tools||[]).find(x=>x.name==='import_drawing'):null;
    r.setHeader('Content-Type','text/event-stream');const ev=(t,d)=>r.write(`event: ${t}\ndata: ${JSON.stringify(Object.assign({type:t},d))}\n\n`);
    ev('message_start',{message:{id:'m1',role:'assistant',content:[]}});
    if((B.tools||[]).some(x=>/^web_search/.test(x.type||''))){ev('content_block_start',{index:8,content_block:{type:'server_tool_use',id:'s1',name:'web_search',input:{}}});ev('content_block_delta',{index:8,delta:{type:'input_json_delta',partial_json:'{"query":"Foo Tower storeys"}'}});ev('content_block_stop',{index:8});ev('content_block_start',{index:9,content_block:{type:'web_search_tool_result',tool_use_id:'s1',content:[{type:'web_search_result',url:'https://example.com',title:'Foo Tower',encrypted_content:'x'}]}});ev('content_block_stop',{index:9})}
    ev('content_block_start',{index:0,content_block:{type:'tool_use',id:'t1',name:imp?'import_drawing':'apply_commands',input:{}}});
    const t=imp?JSON.stringify({file_ref:((imp.input_schema.properties.file_ref.enum||[])[0]||'drawing'),floors:2,notes:'from the model'}):JSON.stringify({reply:'Added a lobby.',commands:[{do:'room',name:'Claude lobby',x:90000,y:0,w:6000,h:5000}]});for(let i=0;i<t.length;i+=30){ev('content_block_delta',{index:0,delta:{type:'input_json_delta',partial_json:t.slice(i,i+30)}});await new Promise(z=>setTimeout(z,5))}
    ev('content_block_stop',{index:0});ev('message_delta',{delta:{stop_reason:'tool_use'}});ev('message_stop',{});r.end()});return}
  r.statusCode=404;r.end()});s.listen(0,'127.0.0.1',()=>res({url:'http://127.0.0.1:'+s.address().port,got,close:()=>s.close()}))})}
/* the AI proxy (functions/api/ai/[[path]].js) served from this process the way Cloudflare Pages runs it: its KV counts kept in memory, its calls
   to api.anthropic.com sent to a stand-in. It holds the key sk-test and the passcode letmein. The page here is a file (origin "null"), which the
   proxy refuses, so this stand-in network presents the website's origin to it and lets the page read the answer */
/* the AI service's calls go to the stand-in of the proxy serving that request. Proxies run side by side (folder checks run three at a time), so the fetch
   each one uses is kept with its request (AsyncLocalStorage) rather than swapped on globalThis.fetch, where one proxy could undo another's */
const PROXY_FETCH=new AsyncLocalStorage();let REAL_FETCH=null;
const useProxyFetch=()=>{if(REAL_FETCH)return;REAL_FETCH=globalThis.fetch;globalThis.fetch=(u,o)=>{const f=PROXY_FETCH.getStore();return f?f(u,o):REAL_FETCH(u,o)}};
/* for another stand-in of the service (ai-specialist.mjs): run its answer with the fetch f, for that request alone */
export const withFetch=(f,run)=>{useProxyFetch();return PROXY_FETCH.run(f,run)},realFetch=()=>{useProxyFetch();return REAL_FETCH};
export async function fakeProxy(anthropicUrl){const W=await import(new URL('../../../../functions/api/ai/[[path]].js',import.meta.url).href);
  useProxyFetch();const real=REAL_FETCH,seen=[],kv=new Map();
  const LIMITS={get:async(k,t)=>{const v=kv.get(k);return v==null?null:t==='json'?JSON.parse(v):v},put:async(k,v)=>{kv.set(k,String(v))}};
  const env={ANTHROPIC_API_KEY:'sk-test',APP_PASS:'letmein',LIMITS};
  const fwd=(u,o)=>String(u).startsWith('https://api.anthropic.com/')?real(anthropicUrl+String(u).slice('https://api.anthropic.com'.length),o):real(u,o);
  const call=request=>PROXY_FETCH.run(fwd,()=>W.onRequest({request,env,params:{}}));
  return new Promise(res=>{const s=http.createServer(async(q,r)=>{const chunks=[];for await(const d of q)chunks.push(d);const body=Buffer.concat(chunks);seen.push({method:q.method,url:q.url,h:q.headers});
    const hs=Object.entries(q.headers).filter(([k])=>!['host','connection','content-length','origin'].includes(k));hs.push(['origin','https://storeybook.pages.dev'],['cf-connecting-ip','203.0.113.7']);if(body.length)hs.push(['content-length',String(body.length)]);
    const resp=await call(new Request('https://storeybook.pages.dev/api/ai'+q.url,{method:q.method,headers:hs,body:['GET','HEAD','OPTIONS'].includes(q.method)?undefined:body}));
    r.statusCode=resp.status;resp.headers.forEach((v,k)=>r.setHeader(k,v));r.setHeader('access-control-allow-origin','*');if(resp.body){for await(const c of resp.body)r.write(c)}r.end()});
    s.listen(0,'127.0.0.1',()=>res({url:'http://127.0.0.1:'+s.address().port,seen,call,env,close:()=>s.close()}))})}
/* an Ollama stand-in for the agent loop: the first answer has two overlapping rooms and a desk outside them; when the problems come back it sends the fixes */
export function fakeLoop(){return new Promise(res=>{const got=[];const s=http.createServer((q,r)=>{r.setHeader('Access-Control-Allow-Origin','*');r.setHeader('Access-Control-Allow-Headers','*');if(q.method==='OPTIONS'){r.end();return}
  if(q.url==='/api/tags'){r.end(JSON.stringify({models:[{name:'qwen-test:1b'}]}));return}
  if(q.url==='/api/chat'){let b='';q.on('data',d=>b+=d);q.on('end',()=>{const body=JSON.parse(b);got.push(body);const last=body.messages.at(-1).content;let ans;
    if(!/Problems found/.test(last))ans={reply:'Two rooms and a desk.',commands:[{do:'room',name:'Loop A',x:120000,y:0,w:6000,h:4000},{do:'room',name:'Loop B',x:123000,y:0,w:6000,h:4000},{do:'place',code:'WS1470',x:140000,y:2000}]};
    else{const ids=[...last.matchAll(/WS1470 id (\w+)/g)].map(m=>m[1]);const rb=(last.match(/"Loop B" \(id (\w+)\)/)||[])[1];ans={reply:'Fixed.',commands:[{do:'move',ids:[rb],dx:3000,dy:0},{do:'move',ids:ids,dx:-18000,dy:0}]}}
    r.setHeader('Content-Type','application/x-ndjson');r.write(JSON.stringify({message:{role:'assistant',content:JSON.stringify(ans)},done:false})+'\n');r.end(JSON.stringify({done:true})+'\n')});return}
  r.statusCode=404;r.end()});s.listen(0,'127.0.0.1',()=>res({url:'http://127.0.0.1:'+s.address().port,got,close:()=>s.close()}))})}
/* an Ollama stand-in for the requirements workflow: reads a brief from the document, builds it one room short, then adds the missing room when the brief check comes back */
export function fakeBrief(){return new Promise(res=>{const got=[];const s=http.createServer((q,r)=>{r.setHeader('Access-Control-Allow-Origin','*');r.setHeader('Access-Control-Allow-Headers','*');if(q.method==='OPTIONS'){r.end();return}
  if(q.url==='/api/tags'){r.end(JSON.stringify({models:[{name:'qwen-test:1b'}]}));return}
  if(q.url==='/api/chat'){let b='';q.on('data',d=>b+=d);q.on('end',()=>{const body=JSON.parse(b);got.push(body);const sys=body.messages[0].content,last=body.messages.at(-1).content;let ans;const X=300000;
    if(/You locate the rooms/.test(sys))ans={reply:'Two rooms side by side.',outline:[100,100,900,900],width_m:null,rooms:[{name:'Trace A',box:[100,100,498,900]},{name:'Trace B',box:[505,100,900,600]}],doors:[[500,400]]};
    else if(/traced from the user's drawing/.test(last))ans={reply:'Furnished.',commands:[]};
    else if(/turn them into a brief/.test(sys))ans={reply:'An office floor for 6 people with two meeting rooms.',brief:{title:'Test office',floors:1,rooms:[{name:'Zeta office',qty:1,area:40,seats:6,zone:'green'},{name:'Zeta huddle',qty:2,area:12,seats:null,zone:null}],notes:'Near the lift.'}};
    else if(/^StoreyBook ran your commands/.test(last))ans={reply:'Added the second meeting room.',commands:[{do:'room',name:'Zeta huddle 2',x:X+12000,y:0,w:4000,h:3200}]};
    else if(/Build what this brief asks for/.test(last))ans={reply:'Built the office.',commands:[{do:'room',name:'Zeta office',x:X,y:0,w:8000,h:6000,zone:'green'},{do:'array',code:'WS1470',x:X+1500,y:1500,rows:2,cols:3,dx:1600,dy:2600},{do:'room',name:'Zeta huddle 1',x:X+8000,y:0,w:4000,h:3200}]};
    else ans={reply:'Seen.',commands:[{do:'room',name:'From drawing',x:X+30000,y:0,w:3000,h:3000}]};
    r.setHeader('Content-Type','application/x-ndjson');r.write(JSON.stringify({message:{role:'assistant',content:JSON.stringify(ans)},done:false})+'\n');r.end(JSON.stringify({done:true})+'\n')});return}
  r.statusCode=404;r.end()});s.listen(0,'127.0.0.1',()=>res({url:'http://127.0.0.1:'+s.address().port,got,close:()=>s.close()}))})}
