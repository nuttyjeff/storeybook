/* smoke checks: the five discipline specialists (575-ai-specialist.js; steps A4 and A5). Each check gets its own fresh page (see the folder runner in ../smoke.mjs).
   Nothing leaves this machine: the AI service (functions/api/ai/[[path]].js) is served from this process with a stand-in for Anthropic that records the
   request bodies the service sends on. The service is told it is called from the live site or from a preview site, as the check needs. */
import {fileURLToPath} from 'node:url';import fs from 'node:fs';import http from 'node:http';import {createRequire} from 'node:module';
import {withFetch,realFetch} from './_lib.mjs';
const ROOT=new URL('../../../../',import.meta.url);
const {parseBlocks}=createRequire(import.meta.url)(fileURLToPath(new URL('src/rules-compact.js',ROOT)));
const LIVE='https://storeybook.pages.dev',PREVIEW='https://main.storeybook.pages.dev';
/* a stand-in for Anthropic's Messages API: records each body (system blocks kept as sent) and answers with one room through apply_commands */
export function fakeAnthropic(){return new Promise(res=>{const got=[];const s=http.createServer((q,r)=>{if(q.headers['x-api-key']!=='sk-test'||q.url!=='/v1/messages'){r.statusCode=q.headers['x-api-key']!=='sk-test'?401:404;r.end('{}');return}
  let b='';q.on('data',d=>b+=d);q.on('end',()=>{const B=JSON.parse(b);got.push(B);r.setHeader('Content-Type','text/event-stream');const ev=(t,d)=>r.write(`event: ${t}\ndata: ${JSON.stringify(Object.assign({type:t},d))}\n\n`);
    ev('message_start',{message:{id:'m'+got.length,role:'assistant',model:B.model,content:[]}});const t=JSON.stringify({reply:'Answered.',commands:[{do:'room',name:'Spec room '+got.length,x:60000+got.length*7000,y:0,w:6000,h:5000}]});
    ev('content_block_start',{index:0,content_block:{type:'tool_use',id:'t1',name:'apply_commands',input:{}}});for(let i=0;i<t.length;i+=40)ev('content_block_delta',{index:0,delta:{type:'input_json_delta',partial_json:t.slice(i,i+40)}});
    ev('content_block_stop',{index:0});ev('message_delta',{delta:{stop_reason:'tool_use'}});ev('message_stop',{});r.end()})});s.listen(0,'127.0.0.1',()=>res({url:'http://127.0.0.1:'+s.address().port,got,close:()=>s.close()}))})}
/* the AI service as Cloudflare Pages runs it, its calls to Anthropic sent to the stand-in; X.origin says which site it is called from */
export async function fakeService(anthropicUrl){const W=await import(new URL('functions/api/ai/[[path]].js',ROOT).href);const real=realFetch(),kv=new Map();
  const env={ANTHROPIC_API_KEY:'sk-test',APP_PASS:'letmein',LIMITS:{get:async(k,t)=>{const v=kv.get(k);return v==null?null:t==='json'?JSON.parse(v):v},put:async(k,v)=>{kv.set(k,String(v))}}};
  const fwd=(u,o)=>String(u).startsWith('https://api.anthropic.com/')?real(anthropicUrl+String(u).slice('https://api.anthropic.com'.length),o):real(u,o);const X={origin:LIVE,checks:[]};
  return new Promise(res=>{const s=http.createServer(async(q,r)=>{if(q.method==='OPTIONS'){r.setHeader('access-control-allow-origin','*');r.setHeader('access-control-allow-headers','*');r.setHeader('access-control-allow-methods','POST, OPTIONS');r.end();return}
    const ch=[];for await(const d of q)ch.push(d);const body=Buffer.concat(ch);const hs=Object.entries(q.headers).filter(([k])=>!['host','connection','content-length','origin'].includes(k));hs.push(['origin',X.origin],['cf-connecting-ip','203.0.113.9']);if(body.length)hs.push(['content-length',String(body.length)]);
    /* its own fetch goes with the request. Swapped on globalThis, requests side by side (the design team) left it there for the checks after, whose own stand-in then got nothing (22 Dec 2026: s-tut-ai-live) */const resp=await withFetch(fwd,()=>W.onRequest({request:new Request(X.origin+'/api/ai'+q.url,{method:q.method,headers:hs,body:body.length?body:undefined}),env,params:{}}));
    if(/\/check$/.test(q.url)){const t=await resp.clone().text();try{X.checks.push({origin:X.origin,j:JSON.parse(t)})}catch(e){}}
    r.statusCode=resp.status;resp.headers.forEach((v,k)=>r.setHeader(k,v));r.setHeader('access-control-allow-origin','*');if(resp.body){for await(const c of resp.body)r.write(c)}r.end()});
    s.listen(0,'127.0.0.1',()=>res(Object.assign(X,{url:'http://127.0.0.1:'+s.address().port,close:()=>s.close()})))})}
/* inside the page: connect to the service (its /check sets the specialists), then send one request and wait for its preview */
const PAGE=()=>{const o=window.__osp,A=o.AI(),q=s=>document.querySelector(s),w=t=>new Promise(r=>setTimeout(r,t));
  window.__sp={connect:async url=>{o.P().ai={prov:'claude',purl:url,pass:'letmein',cmodel:'claude-sonnet-5-5',loop:false};if(q('#ai-panel').hidden!==false){if(q('#ai-dot'))q('#ai-dot').click();else{q('#b-more').click();q('#m-ai').click()}}await w(300);
      const b=q('#ai-panel [data-ai=test]');/* a second connect: the old "Connected" must not count */q('#ai-conn').textContent='';b.textContent='Test';b.disabled=false;b.click();for(let i=0;i<100&&!/Connected/.test(q('#ai-conn').textContent);i++)await w(50);return {conn:q('#ai-conn').textContent,specs:o.aiSpecsOn()}},
    send:async t=>{q('#ai-in').value=t;const n0=A.log.length;q('#ai-send').click();await w(50);for(let i=0;i<400&&A.busy;i++)await w(50);await w(80);const msgs=A.log.slice(n0),who=[...document.querySelectorAll('#ai-log > .ai-m.ai .ai-who')].map(e=>e.textContent);
      const r={pending:!!A.pending,said:msgs.map(m=>m.text).join(' | '),label:who[who.length-1]||'',specNow:A.specNow};if(A.pending)o.aiAccept();return r}}};
const sysOf=B=>Array.isArray(B.system)?B.system:[{type:'text',text:String(B.system||'')}];
const marks=B=>[...(B.tools||[]),...sysOf(B),...(B.messages||[]).flatMap(m=>Array.isArray(m.content)?m.content:[])].filter(x=>x&&x.cache_control).length;
/* the discipline files, by router label, and one request for each */
const FILES={arch:'architecture',elec:'electrical-security',mech:'mechanical',cns:'civil-structural',qs:'quantity-surveying'};
const Q={arch:'What is the maximum travel distance to an exit on a sprinklered office floor?',elec:'Do we need a substation for a 400 kVA load?',mech:'Above what height do we need sprinklers?',cns:'What imposed load should I use for the roof?',qs:'How much will this office cost to build per m2?'};
const SAMPLE=[['What is the maximum travel distance to an exit on a sprinklered office floor?','arch'],['How wide does the escape corridor need to be for a classroom block?','arch'],['Size the accessible toilet to the Code on Accessibility','arch'],
  ['Do we need a substation for a 400 kVA load?','elec'],['Where do the CCTV cameras and access control readers go?','elec'],['Above what height do we need sprinklers?','mech'],['Size the refuse chute and bin centre for 200 flats','mech'],
  ['What imposed load should I use for the roof?','cns'],['Do we have to use PPVC on this site?','cns'],['How much will this office cost to build per m2?','qs'],['Is GST included in the RLB rates?','qs'],
  ['Add a meeting room',null],['Move the door 500 mm to the left',null],['Make the corridor 1.8 m wide',null],['Build a 3-storey office for 40 people with four meeting rooms and a pantry',null],['What does the cost panel show?',null]];
/* these watch the change while it waits, or press Accept, so they run with "Ask me before AI changes" on; the way without Accept is in ai-now.mjs, ai-now-roads.mjs and ai-now-walk.mjs */
export const askOn=/^(?:s-ai-spec-block)$/;
export const checks=[
{id:'s-ai-spec-router',name:'Specialist router: a sample of requests goes to the right discipline (architecture, electrical, mechanical, civil, QS); plain edits, build requests and app questions go to none',
  run:async(pg,{ev})=>{const got=await ev(pg,s=>s.map(([q])=>window.__osp.aiDiscipline(q)),SAMPLE);const bad=SAMPLE.filter(([q,want],i)=>got[i]!==want).map(([q,want],i)=>({q,want,got:got[SAMPLE.findIndex(x=>x[0]===q)]}));
    return {pass:!bad.length&&got.length===SAMPLE.length,detail:{n:SAMPLE.length,bad}}}},
{id:'s-ai-spec-rules',name:'Specialist rules, each of the five: built in from its docs/rules file, every rule in use present with its Rule line word for word and its caution, no Not-read rule, no web link in a Source line',
  run:async(pg,{ev})=>{/* the page as opened for scoring: rules not scored yet are held back from an ordinary one (s-ai-held-rules) */await pg.goto(pg.url().replace(/(\?[^#]*)?#/,'?ainext=1#'),{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S);const T=await ev(pg,()=>window.__osp.aiSpecRules()),d={};
    for(const [k,f] of Object.entries(FILES)){const blocks=parseBlocks(fs.readFileSync(new URL('docs/rules/'+f+'.md',ROOT),'utf8')),use=blocks.filter(b=>b.fields.Status==='In use'),not=blocks.filter(b=>b.fields.Status!=='In use'),t=T[k]||'';
      const block=await ev(pg,k=>window.__osp.aiSpecBlock(k),k);
      d[k]={inUse:use.length,notRead:not.length,kb:+(t.length/1024).toFixed(1),missing:use.filter(b=>!t.includes(`${b.id} · ${b.title}\nRule: ${b.fields.Rule}`)).map(b=>b.id),
        leaked:not.filter(b=>new RegExp('^'+b.id.replace(/[-]/g,'\\-')+' · ','m').test(t)||(b.fields.Rule&&t.includes(b.fields.Rule))).map(b=>b.id),cautions:use.filter(b=>b.fields.Caution&&!t.includes('Caution: '+b.fields.Caution)).map(b=>b.id),
        links:t.split('\n').filter(l=>/^Source:/.test(l)&&/https?:\/\//.test(l)).length,block:block.endsWith(t)&&/cite every rule you used by its ID/.test(block)}}
    const ok=Object.values(d).every(x=>x.inUse>0&&!x.missing.length&&!x.leaked.length&&!x.cautions.length&&!x.links&&x.block)&&Object.keys(d).length===5;
    return {pass:ok,detail:d}}},
{id:'s-ai-spec-block',name:'Specialist block, each of the five: present only for its own discipline\'s request with specialists on (preview /check, or the dev override), holding that discipline\'s rules only; absent on the live-site setting and for a plain edit; own cache mark after the core block, at most four marks; the bubble names the specialist; a question of cost is sent to no AI',
  timeout:150000,
  run:async(pg,{ev})=>{const F=await fakeAnthropic(),X=await fakeService(F.url),d={};
    /* what an ordinary page gives: the text last scored where one is kept */const ids=Object.fromEntries(Object.entries(FILES).map(([k,f])=>{const sf=new URL('docs/rules/scored/'+f+'.txt',ROOT);return[k,fs.existsSync(sf)?[...fs.readFileSync(sf,'utf8').matchAll(/^([A-Z]+-[0-9A-Za-z]+) · /gm)].map(m=>m[1]):parseBlocks(fs.readFileSync(new URL('docs/rules/'+f+'.md',ROOT),'utf8')).filter(b=>b.fields.Status==='In use').map(b=>b.id)]}));
    try{await ev(pg,PAGE);const core=await ev(pg,()=>window.__osp.aiSystem()),names=await ev(pg,()=>window.__osp.aiSpecNames());
      const send=async t=>{const n0=F.got.length,r=await ev(pg,t=>window.__sp.send(t),t),B=F.got[n0];const sys=B?sysOf(B):[],sb=sys.find(x=>/^\s*SPECIALIST\./.test(x.text));
        const heads=sb?[...sb.text.matchAll(/^([A-Z]+-[0-9A-Za-z]+) · /gm)].map(m=>m[1]):[];
        return {...r,n:sys.length,spec:!!sb,specAt:sys.indexOf(sb),specMarked:!!(sb&&sb.cache_control),core0:!!B&&sys[0].text===core&&!!sys[0].cache_control,marks:B?marks(B):-1,heads,bodies:F.got.length-n0}};
      const only=(r,k)=>r.spec&&r.heads.length===ids[k].length&&r.heads.every(h=>ids[k].includes(h));
      const AQ=Q.arch;
      /* the live site (owner, 15 Dec 2026): architecture, electrical, mechanical and C&S; QS stays on previews */X.origin=LIVE;d.live=await ev(pg,u=>window.__sp.connect(u),X.url);d.liveArch=await send(AQ);d.liveQs=await send(Q.qs);
      /* the dev override on the live setting */await ev(pg,()=>window.__osp.aiSpecForce(['arch']));d.forced=await send(AQ);await ev(pg,()=>window.__osp.aiSpecForce(null));
      /* a preview site: one request for each discipline, and a plain edit */X.origin=PREVIEW;d.prev=await ev(pg,u=>window.__sp.connect(u),X.url);
      /* a check in flight (the panel's Test, the start-up check) must not empty the list: a request sent meanwhile still gets its specialist */d.race=await ev(pg,q=>{const b=document.querySelector('#ai-panel [data-ai=test]');b.disabled=false;b.click();return window.__osp.aiSpecFor(q)},AQ);await ev(pg,()=>new Promise(r=>setTimeout(r,600)));
      d.per={};for(const k of Object.keys(FILES))d.per[k]=await send(Q[k]);d.prevEdit=await send('Add a meeting room 4 m by 3 m next to the lobby');
      d.check=X.checks.map(c=>({origin:c.origin,specialists:c.j.specialists}));
      const all=[d.liveArch,d.liveQs,d.forced,d.prevEdit,...Object.values(d.per)];d.errs=pg.errs.filter(e=>!/favicon|net::/i.test(e));
      d.ok={race:d.race==='arch',check:d.check.length>=2&&JSON.stringify(d.check[0].specialists)===JSON.stringify(['arch','elec','mech','cns'])&&JSON.stringify(d.check[1].specialists)===JSON.stringify(Object.keys(FILES)),
        live:/Connected/.test(d.live.conn)&&d.live.specs.join()==='arch,elec,mech,cns'&&only(d.liveArch,'arch')&&d.liveArch.label===names.arch&&!d.liveQs.spec&&d.liveQs.label==='AI',
        forced:only(d.forced,'arch')&&d.forced.label===names.arch,
        names:JSON.stringify(Object.values(names))===JSON.stringify(['Architecture specialist','Electrical and security specialist','Mechanical specialist','Civil and structural specialist','Quantity surveying specialist']),
        prev:/Connected/.test(d.prev.conn)&&d.prev.specs.join()===Object.keys(FILES).join(),
        /* a question of cost is answered by the app and sent to no AI (owner, 25 Dec 2026: the AI does not help with costs) */cost:[d.liveQs,d.per.qs].every(r=>r.bodies===0&&!r.spec&&!r.pending),
        each:Object.entries(d.per).filter(([k])=>k!=='qs').every(([k,r])=>only(r,k)&&r.n===3&&r.specAt===1&&r.specMarked&&r.label===names[k]&&r.pending),
        edit:!d.prevEdit.spec&&d.prevEdit.n===2&&d.prevEdit.label==='AI',
        cache:all.filter(r=>r!==d.liveQs&&r!==d.per.qs).every(r=>r.core0&&r.marks>=1&&r.marks<=4&&r.bodies===1),cleared:all.every(r=>r.specNow===null)};
      for(const r of all){delete r.said;r.heads=r.heads.length}}
    catch(e){d.err=String(e&&e.stack||e).slice(0,400)}finally{F.close();X.close()}
    return {pass:!d.err&&Object.values(d.ok||{}).every(Boolean)&&!d.errs.length,detail:d}}},
];
