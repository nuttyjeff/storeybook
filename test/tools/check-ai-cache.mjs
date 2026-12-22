/* Prompt cache across AI builds (11 Dec 2026): every reference build wrote about 12,000 tokens to Anthropic's cache and nothing carried from one build to the next.
   Run after a dev build (SB_OUT=$PWD/out node build.js):  node test/tools/check-ai-cache.mjs   One line per assertion; exit 0 on pass, 1 on fail.
   Set CACHE_DUMP=<dir> to also write every request body the AI service sent upstream, for diffing by hand.

   Nothing leaves this machine: the AI service (functions/api/ai/[[path]].js) is served from this process with a stand-in for Anthropic that records the exact
   request bodies the service would send, and answers. No key and no passcode: the stand-in service holds "letmein".

   It drives the dev build through, in order:
     not connected (no passcode): a reference build naming a building (fails; no photo lookup may leave)
     wrong passcode: the same (fails; no photo lookup)
     connected: a reference build with a photo attached on plan "Cache Plan Alpha" (first request, then the look-and-correct round on the photographed result);
                the same on plan "Cache Plan Beta", another photo file name, three days later by the page's clock;
                a reference build naming a building with no photo (the photo lookup runs, through a stand-in);
                an ordinary request on each plan; a reference build whose AI call fails; an ordinary request after it
   and checks the recorded bodies: the first cached block of system is byte for byte the same on every request of a model (and is the core instructions);
   the tools are the same where the kinds of request share tools; nothing that changes from request to request (plan name, date, request, file names) sits
   at or before the last cache mark; at most 4 cache marks; the photo lookup runs only when connected; refNow is off after each send.
   It also replays the bodies through a model of Anthropic's prefix cache (an entry for every block boundary up to a mark, read where an earlier request wrote the
   same bytes) and prints which requests would write and which only read, in rough tokens (4 characters a token; pictures not counted). */
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {browser,openApp,ROOT} from '../release/lib.mjs';
let fails=0;const ok=(cond,what,got)=>{console.log(`${cond?'PASS':'FAIL'}  ${what}${got!==undefined?`  (got ${typeof got==='string'?got:JSON.stringify(got)})`:''}`);if(!cond)fails++};

/* ---- a stand-in for Anthropic's Messages API: records each body, streams an apply_commands answer. A request whose last message names "Failtown" gets a 500 ---- */
function fakeAnthropic(){return new Promise(res=>{const got=[];const s=http.createServer((q,r)=>{
  if(q.headers['x-api-key']!=='sk-test'){r.statusCode=401;r.end('{}');return}
  if(q.url!=='/v1/messages'){r.statusCode=404;r.end('{}');return}
  let b='';q.on('data',d=>b+=d);q.on('end',async()=>{const B=JSON.parse(b);got.push({raw:b,b:B,at:Date.now()});
    if(/Failtown/.test(JSON.stringify(B.messages[B.messages.length-1]))){r.statusCode=500;r.setHeader('Content-Type','application/json');r.end(JSON.stringify({type:'error',error:{type:'api_error',message:'stand-in failure'}}));return}
    r.setHeader('Content-Type','text/event-stream');const ev=(t,d)=>r.write(`event: ${t}\ndata: ${JSON.stringify(Object.assign({type:t},d))}\n\n`);
    ev('message_start',{message:{id:'m'+got.length,role:'assistant',model:B.model,content:[]}});
    const lastU=JSON.stringify(B.messages[B.messages.length-1].content),first=/^"?(\[.*)?Current plan:/.test(lastU)||/"text":"Current plan:/.test(lastU),t=JSON.stringify(first?{reply:'Built it.',commands:[{do:'room',name:'Cache block',x:0,y:0,w:24000,h:12000}]}:{reply:'It matches.',commands:[]});
    ev('content_block_start',{index:0,content_block:{type:'tool_use',id:'t1',name:'apply_commands',input:{}}});
    for(let i=0;i<t.length;i+=40)ev('content_block_delta',{index:0,delta:{type:'input_json_delta',partial_json:t.slice(i,i+40)}});
    ev('content_block_stop',{index:0});ev('message_delta',{delta:{stop_reason:'tool_use'}});ev('message_stop',{});r.end()})});
  s.listen(0,'127.0.0.1',()=>res({url:'http://127.0.0.1:'+s.address().port,got,close:()=>s.close()}))})}

/* ---- the AI service served from this process the way Cloudflare Pages runs it, its calls to api.anthropic.com sent to the stand-in (as in test/release/checks/smoke.mjs) ---- */
async function fakeProxy(anthropicUrl){const W=await import(new URL('../../functions/api/ai/[[path]].js',import.meta.url).href);
  const real=globalThis.fetch,kv=new Map();
  const LIMITS={get:async(k,t)=>{const v=kv.get(k);return v==null?null:t==='json'?JSON.parse(v):v},put:async(k,v)=>{kv.set(k,String(v))}};
  const env={ANTHROPIC_API_KEY:'sk-test',APP_PASS:'letmein',LIMITS};
  const fwd=(u,o)=>String(u).startsWith('https://api.anthropic.com/')?real(anthropicUrl+String(u).slice('https://api.anthropic.com'.length),o):real(u,o);
  return new Promise(res=>{const s=http.createServer(async(q,r)=>{
    if(q.method==='OPTIONS'){r.setHeader('access-control-allow-origin','*');r.setHeader('access-control-allow-headers','*');r.setHeader('access-control-allow-methods','POST, OPTIONS');r.end();return}
    const chunks=[];for await(const d of q)chunks.push(d);const body=Buffer.concat(chunks);
    const hs=Object.entries(q.headers).filter(([k])=>!['host','connection','content-length','origin'].includes(k));hs.push(['origin','https://storeybook.pages.dev'],['cf-connecting-ip','203.0.113.7']);if(body.length)hs.push(['content-length',String(body.length)]);
    const prev=globalThis.fetch;globalThis.fetch=fwd;let resp;try{resp=await W.onRequest({request:new Request('https://storeybook.pages.dev/api/ai'+q.url,{method:q.method,headers:hs,body:body.length?body:undefined}),env,params:{}})}finally{globalThis.fetch=prev}
    r.statusCode=resp.status;resp.headers.forEach((v,k)=>r.setHeader(k,v));r.setHeader('access-control-allow-origin','*');if(resp.body){for await(const c of resp.body)r.write(c)}r.end()});
    s.listen(0,'127.0.0.1',()=>res({url:'http://127.0.0.1:'+s.address().port,close:()=>s.close()}))})}

/* ---- the prompt as Anthropic lays it out: tools, then system blocks, then message content blocks; positions are block boundaries ---- */
const strip=x=>{if(!x||typeof x!=='object')return x;const {cache_control,...r}=x;return r};
function blocks(B){const out=[];(B.tools||[]).forEach(t=>out.push({where:'tools',json:JSON.stringify(strip(t)),mark:!!t.cache_control,obj:t}));
  const sys=typeof B.system==='string'?[{type:'text',text:B.system}]:(B.system||[]);sys.forEach(s=>out.push({where:'system',json:JSON.stringify(strip(s)),mark:!!(s&&s.cache_control),obj:s}));
  (B.messages||[]).forEach((m,i)=>{const c=typeof m.content==='string'?[{type:'text',text:m.content}]:m.content||[];c.forEach(x=>out.push({where:'messages',json:JSON.stringify({role:m.role,i,b:strip(x)}),mark:!!(x&&x.cache_control),obj:x}))});return out}
const tok=s=>Math.round(String(s).replace(/"data":"[^"]{200,}"/g,'').length/4);
/* a model of the prefix cache: each request writes an entry at each of its marks; a request reads the longest entry (at any block boundary up to its last mark) whose bytes an earlier request of the same model wrote */
function cacheSim(reqs){const store=new Set(),rows=[];for(const q of reqs){const bl=blocks(q.b),marks=bl.map((x,i)=>x.mark?i:-1).filter(i=>i>=0);if(!marks.length){rows.push({...q.tag,read:0,write:0});continue}
    let pre=q.b.model+'\u0000',keys=[],len=[];let n=0;bl.forEach((x,i)=>{pre+=x.json+'\u0001';n+=tok(x.json);keys[i]=pre;len[i]=n});
    const lastMark=marks[marks.length-1];let hit=-1;for(let i=lastMark;i>=0;i--)if(store.has(keys[i])){hit=i;break}
    const read=hit>=0?len[hit]:0,write=len[lastMark]-read;marks.forEach(i=>store.add(keys[i]));rows.push({...q.tag,read,write})}
  return rows}

const F=await fakeAnthropic(),X=await fakeProxy(F.url),b=await browser();
try{
  const pg=await openApp(b,{sample:false});
  const run=(fn,arg)=>pg.evaluate(fn,arg);
  /* helpers inside the page: a send and its wait, and a stand-in for the Wikipedia photo lookup that counts its calls */
  await run(url=>{const o=window.__osp,A=o.AI(),q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t));
    window.__cc={asked:[],url,w,
      photo:()=>{const c=document.createElement('canvas');c.width=640;c.height=400;const x=c.getContext('2d');x.fillStyle='#9cf';x.fillRect(0,0,640,400);x.fillStyle='#964';x.fillRect(160,120,320,240);return c.toDataURL('image/jpeg',0.8)},
      send:async(t,files)=>{for(const f of files||[])A.files.push(f);q('#ai-in').value=t;const n0=A.log.length;q('#ai-send').click();await w(50);for(let i=0;i<800&&A.busy;i++)await w(50);await w(50);
        const r={pending:!!A.pending,refNow:A.refNow,state:(q('#ai-state')||{}).textContent,said:A.log.slice(n0).map(m=>m.text).join(' | ')};if(A.pending)o.aiReject();await w(50);return r},
      plan:name=>{o.newTab(o.blankPlan());o.S().name=name;document.querySelector('#pname').value=name}};
    o.aiRefPhotoStub(async n=>{window.__cc.asked.push(n);return[{data:window.__cc.photo().split(',')[1],title:n+' 1.jpg',from:'Wikipedia'}]});
    o.P().ai={prov:'claude',purl:url,cmodel:'claude-sonnet-5-5',loop:false,ask:false};if(q('#ai-dot'))q('#ai-dot').click();else{q('#b-more').click();q('#m-ai').click()}},X.url);
  await pg.waitForTimeout(600);
  /* 1. not connected: no passcode */
  const notConn=await run(async()=>{const c=window.__cc,r=await c.send('Build me a building identical to the Foo Tower');return {...r,asked:c.asked.length,conn:document.querySelector('#ai-conn').textContent}});
  /* 2. a wrong passcode */
  const wrong=await run(async()=>{const c=window.__cc,o=window.__osp;o.P().ai.pass='nope';const r=await c.send('Build me a building identical to the Foo Tower');return {...r,asked:c.asked.length,conn:document.querySelector('#ai-conn').textContent}});
  const nBefore=F.got.length;
  /* 3. connected */
  const conn=await run(async()=>{const c=window.__cc,o=window.__osp,q=s=>document.querySelector(s);o.P().ai.pass='letmein';q('#ai-panel [data-ai=test]').click();for(let i=0;i<80&&!/Connected/.test(q('#ai-conn').textContent);i++)await c.w(50);return q('#ai-conn').textContent});
  const day=d=>run(d=>{const D0=window.__D0||(window.__D0=Date),off=d*86400000;window.Date=class extends D0{constructor(...a){super(...(a.length?a:[D0.now()+off]))}static now(){return D0.now()+off}};return {iso:new Date().toISOString().slice(0,10),loc:new Date().toLocaleDateString(),locen:new Date().toLocaleDateString('en-GB')}},d);
  const dates=[await day(0)];
  const ref1=await run(async()=>{const c=window.__cc,o=window.__osp;c.plan('Cache Plan Alpha');o.P().ai.loop=true;return c.send('Build me a building identical to the Alpha Tower in Singapore',[{name:'alpha-front.jpg',kind:'drawing',text:'',images:[c.photo()]}])});
  await run(()=>{const b=document.querySelector('#v2d');if(b)b.click()});
  dates.push(await day(3));
  const ref2=await run(async()=>{const c=window.__cc,o=window.__osp;c.plan('Cache Plan Beta');o.P().ai.loop=true;return c.send('Build a building just like the Beta Hall, a museum',[{name:'beta-side-view.jpg',kind:'drawing',text:'',images:[c.photo()]}])});
  await run(()=>{const b=document.querySelector('#v2d');if(b)b.click()});
  const ref3=await run(async()=>{const c=window.__cc,o=window.__osp;o.P().ai.loop=false;const n0=c.asked.length;const r=await c.send('Build me a building identical to the Gamma Tower');return {...r,asked:c.asked.slice(n0)}});
  const chat1=await run(async()=>{const c=window.__cc,o=window.__osp;o.P().ai.loop=false;c.plan('Cache Plan Alpha 2');return c.send('Add a meeting room 4 m by 3 m next to the lobby')});
  const chat2=await run(async()=>{const c=window.__cc;c.plan('Cache Plan Beta 2');return c.send('Add a pantry 3 m by 3 m in the corner')});
  const nFailAt=F.got.length;
  const refFail=await run(async()=>{const c=window.__cc;return c.send('Build me a building identical to the Failtown Tower')});
  const chat3=await run(async()=>window.__cc.send('Add a store room 2 m by 2 m'));
  const coreText=await run(()=>window.__osp.aiSystem());
  const errs=pg.errs.filter(e=>!/favicon|net::|401|500 \(Internal Server Error\)/i.test(e));

  /* ---- the photo lookup and refNow ---- */
  ok(notConn.asked===0&&!notConn.pending,'not connected (no passcode): a reference build naming a building sends no photo lookup',{asked:notConn.asked,said:notConn.said.slice(0,80)});
  ok(wrong.asked===0&&!wrong.pending,'wrong passcode: the passcode is checked first and no photo lookup is sent',{asked:wrong.asked,conn:wrong.conn.slice(0,60)});
  ok(/Connected/.test(conn),'connects to the stand-in service with the passcode',conn.slice(0,60));
  ok(ref3.asked.length===1&&ref3.asked[0]==='Gamma Tower'&&ref3.pending,'connected: the same kind of request looks the building up (stand-in) and builds',ref3.asked);
  ok(notConn.refNow===false&&wrong.refNow===false,'refNow is off after a reference build that failed before the AI answered',{notConn:notConn.refNow,wrong:wrong.refNow});
  ok(ref1.pending&&ref1.refNow===false&&ref2.pending&&ref2.refNow===false,'refNow is off after a finished reference build',{ref1,ref2});
  ok(!refFail.pending&&refFail.refNow===false,'refNow is off after a reference build whose AI call failed',{refNow:refFail.refNow,said:refFail.said.slice(0,80)});
  const after=F.got.slice(nFailAt+1).map(x=>x.b.model);
  ok(after.length===1&&after[0]==='claude-sonnet-5-5'&&chat3.pending,'the ordinary request after it goes to the picked model, not the reference model',{after,chat3});

  /* ---- the recorded bodies ---- */
  const reqs=F.got.slice(nBefore).map((x,i)=>{const B=x.b,web=(B.tools||[]).some(t=>/^web_search/.test(t.type||'')),last=JSON.stringify(B.messages[B.messages.length-1]);
    const kind=web?'reference, first':B.model==='claude-opus-5-5'?(/as you built it/.test(last)?'reference, look round':'reference, check round'):'ordinary';
    const req=(JSON.stringify(B.messages).match(/Request: [^\\"]*/g)||['']).pop(),which=/Alpha Tower/.test(req)?'build 1 (Alpha)':/Beta Hall/.test(req)?'build 2 (Beta)':/Gamma/.test(req)?'build 3 (Gamma)':/Failtown/.test(req)?'failed build':/meeting room/.test(req)?'chat on Alpha 2':/pantry/.test(req)?'chat on Beta 2':'chat after failure';
    return {b:B,raw:x.raw,tag:{n:i+1,which,kind,model:B.model}}});
  if(process.env.CACHE_DUMP){fs.mkdirSync(process.env.CACHE_DUMP,{recursive:true});reqs.forEach(r=>fs.writeFileSync(path.join(process.env.CACHE_DUMP,`${String(r.tag.n).padStart(2,'0')}-${r.tag.which.replace(/\W+/g,'_')}-${r.tag.kind.replace(/\W+/g,'_')}.json`),JSON.stringify(r.b,null,1)))}
  const kinds=reqs.map(r=>r.tag.kind);
  ok(kinds.filter(k=>k==='reference, first').length>=3&&kinds.includes('reference, look round')&&kinds.filter(k=>k==='ordinary').length>=3,'the run produced every kind of request',kinds);
  const sys0=r=>Array.isArray(r.b.system)?r.b.system[0]:{text:r.b.system};
  for(const m of [...new Set(reqs.map(r=>r.b.model))]){const rs=reqs.filter(r=>r.b.model===m),t0=JSON.stringify(sys0(rs[0]));
    ok(rs.every(r=>JSON.stringify(sys0(r))===t0)&&!!sys0(rs[0]).cache_control,`${m}: the first system block is byte for byte the same on all ${rs.length} requests, and marked for the cache`,rs.map(r=>JSON.stringify(sys0(r)).length))}
  ok(reqs.every(r=>sys0(r).text===coreText),'the first system block is the core instructions and catalogue (aiSystem), nothing else',reqs.map(r=>(sys0(r).text||'').length).concat([coreText.length]));
  const toolsOf=r=>JSON.stringify(r.b.tools||[]),same=(a,what)=>{const t=a.map(toolsOf);ok(a.length>=2&&t.every(x=>x===t[0]),what,a.map(r=>`${r.tag.which}: ${(r.b.tools||[]).map(x=>x.name).join('+')}`))};
  same(reqs.filter(r=>r.tag.kind==='reference, first'&&/build [12]/.test(r.tag.which)),'tools: the first request of two reference builds with different photo files has the same tools, byte for byte');
  same(reqs.filter(r=>r.tag.kind!=='reference, first'),'tools: look rounds, check rounds and ordinary requests (same tools) send them byte for byte the same');
  ok(reqs.every(r=>{const n=(r.b.tools||[]).map(t=>t.name);return n[0]==='apply_commands'&&(!n.includes('web_search')||n[n.length-1]==='web_search')}),'tools: apply_commands first, request-specific tools after it, web search last',reqs.map(r=>(r.b.tools||[]).map(t=>t.name).join('+')));
  const vol=['Cache Plan Alpha','Cache Plan Beta','alpha-front','beta-side-view','Alpha Tower','Beta Hall','Gamma Tower','Failtown',...dates.flatMap(d=>[d.iso,d.loc,d.locen])];
  const leaks=[];reqs.forEach(r=>{const bl=blocks(r.b),lm=bl.map(x=>x.mark).lastIndexOf(true);const pre=bl.slice(0,lm+1).map(x=>x.json).join('\n');vol.forEach(v=>{if(v&&pre.includes(v))leaks.push(`${r.tag.n} ${r.tag.which}: "${v}"`)})});
  ok(!leaks.length,'nothing that changes between requests (plan name, date, request, file names) sits at or before the last cache mark',leaks.slice(0,6));
  const marks=reqs.map(r=>blocks(r.b).filter(x=>x.mark).length);
  ok(marks.every(n=>n>=1&&n<=4),'every request has between 1 and 4 cache marks',marks);
  ok(reqs.every(r=>(Array.isArray(r.b.system)?r.b.system:[]).every(s=>!s.cache_control||(s.cache_control.type==='ephemeral'&&!s.cache_control.ttl))),'every mark is the five-minute kind');
  ok(!errs.length,'no page errors',errs.slice(0,3));

  /* ---- what Anthropic's cache would do with these bodies ---- */
  const rows=cacheSim(reqs);
  console.log('\n  request                                   model               would write  would read (rough tokens)');
  rows.forEach(r=>console.log(`  ${String(r.n).padStart(2)} ${(r.which+', '+r.kind).padEnd(40)} ${r.model.padEnd(19)} ${String(r.write).padStart(10)}  ${String(r.read).padStart(10)}`));
  const rep=rows.filter(r=>/build 2/.test(r.which));
  console.log(`  second reference build (same model, another plan, photo and day): writes ${rep.reduce((a,r)=>a+r.write,0)}, reads ${rep.reduce((a,r)=>a+r.read,0)}\n`);
  ok(rep.length>=2&&rep.every(r=>r.write<400),'cache model: the second reference build writes only its kind-specific remainder, if anything (under 400 tokens a request), and reads the rest',rep.map(r=>({w:r.write,r:r.read})));
  const ch=rows.filter(r=>/chat on Beta 2|chat after failure/.test(r.which));
  ok(ch.length===2&&ch.every(r=>r.write===0&&r.read>0),'cache model: a later ordinary request only reads',ch.map(r=>({w:r.write,r:r.read})));
}catch(e){ok(false,'check ran to the end',String(e&&e.stack||e))}
await b.close();F.close();X.close();
console.log(fails?`${fails} failed`:'all passed');process.exit(fails?1:0);
