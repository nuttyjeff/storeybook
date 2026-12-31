/* smoke checks for 6.1.1: a reply inside a design job of the built-in Claude counts as one quick request of the day (owner, 31 Dec 2026: "yes it'll count").
   Everything runs against stand-ins: no AI is called.
   s-r611-count   the service: counted, refused at the limit before the agent is reached, given back when it did not arrive, uploads and status not counted
   s-r611-kept    the app: at the limit a typed answer comes back and can be sent later, and a drawn design stays */
import {ev,sleep,fakeAnthropic,fakeProxy} from './_lib.mjs';
const LIVE='https://storeybook.pages.dev';
/* the service's own code is inside the proxy stand-in; its store is read and set here */
const day=()=>new Date().toISOString().slice(0,10);
export const checks=[
{id:'s-r611-count',name:'AI service: each reply inside a design job takes one of the day\'s quick requests; at the limit it is refused and never reaches the agent; a reply that did not arrive, a job that is no design and an empty one are not counted; asking how a job is doing is free',
 open:false,timeout:60000,run:async()=>{const d={},F=await fakeAnthropic(),X=await fakeProxy(F.url);try{
  const ip='198.51.100.77',key=()=>day()+':'+ip,used=async()=>((await X.env.LIMITS.get(key(),'json'))||{}).quick||0;
  const call=async(p,b)=>{const r=await X.call(new Request(LIVE+'/api/ai'+p,{method:'POST',headers:{'content-type':'application/json','x-app-pass':'letmein',origin:LIVE,'cf-connecting-ip':ip},body:JSON.stringify(b)})),j=await r.json();return{st:r.status,j,left:r.headers.get('x-limit-remaining')}};
  const s=await call('/design',{files:[{file:'file_a1',name:'a.txt'}],text:'x',rules:'r'}),job=s.j.job;d.start=[s.st,await used()];
  const sent=()=>F.got.filter(g=>/\/events$/.test(g.url)&&g.method==='POST').length,n0=sent();
  const a=await call('/design/reply',{job,text:'Two floors'});d.one=[a.st,a.left,await used(),sent()-n0];
  await call('/design/status',{job});d.status=await used();
  d.empty=[(await call('/design/reply',{job,text:' '})).st,await used()];
  d.none=[(await call('/design/reply',{job:'sesn_nothere99',text:'x'})).st>=400,await used()];
  for(let i=0;i<49;i++)await call('/design/reply',{job,text:'again '+i});d.fifty=[await used(),sent()-n0];
  const z=await call('/design/reply',{job,text:'one more'});d.over=[z.st,z.j.error&&z.j.error.type,await used(),sent()-n0];
  return{pass:JSON.stringify([d.start,d.one,d.status,d.empty,d.none,d.fifty,d.over])==='[[200,0],[200,"49",1,1],1,[400,1],[true,1],[50,50],[429,"daily_limit",50,50]]',detail:d}}
  catch(e){d.err=String(e&&e.stack||e).slice(0,500);return{pass:false,detail:d}}finally{F.close();X.close()}}},
{id:'s-r611-kept',name:'Design from requirements, the day\'s requests used up: a typed answer comes back to the box, the job still waits and the answer goes when there are requests again; a design that is drawn stays, and the message says its problems were not sent back',
 open:{sample:true},timeout:120000,run:async pg=>{const d={},F=await fakeAnthropic(),X=await fakeProxy(F.url);let full=true;const put=X.env.LIMITS.put,get=X.env.LIMITS.get;
  /* while full, the store refuses to be written: the service then sends nothing, the other way a reply can be refused */
  X.env.LIMITS.put=async(k,v,o)=>{if(full&&/^\d{4}-/.test(k)&&JSON.parse(v).quick>0)throw new Error('full');return put(k,v,o)};
  const until=(f,a)=>pg.waitForFunction(f,a,{timeout:30000}),log=()=>ev(pg,()=>[...document.querySelectorAll('#ai-log .ai-m')].map(x=>x.textContent).slice(-1)[0]||'');
  try{await ev(pg,url=>{const o=window.__osp,q=s=>document.querySelector(s);o.P().ai={prov:'claude',purl:url,pass:'letmein',cmodel:'claude-sonnet-5-5'};o.newTab(o.blankPlan());o.aiRun([{do:'room',name:'Old room',x:0,y:0,w:6000,h:4000}]);q('#b-more').click();q('#m-ai').click();q('#ai-tabs [data-prov=claude]').click()},X.url);
   await sleep(1500);d.conn=await ev(pg,()=>[document.querySelector('#ai-conn').textContent,document.querySelector('#ai-panel').hidden,window.__osp.AI().left]);
   await ev(pg,()=>{const A=window.__osp.AI(),q=s=>document.querySelector(s);A.files.push({name:'brief.docx',kind:'doc',text:'Offices',images:[],raw:new Blob(['PK'],{type:'application/octet-stream'})});q('#ai-in').value='design this';q('#ai-send').click()});
   await until(()=>{const A=window.__osp.AI();return A.design&&A.design.awaiting&&!A.busy});
   await pg.fill('#ai-in','Two floors, no site limit.');await pg.click('#ai-send');await until(()=>!window.__osp.AI().busy&&/not sent/.test([...document.querySelectorAll('#ai-log .ai-m')].map(x=>x.textContent).slice(-1)[0]||''));
   d.held=await ev(pg,()=>({box:document.querySelector('#ai-in').value,wait:!!(window.__osp.AI().design||{}).awaiting,bar:!!document.querySelector('#ai-dq')}));d.said=await log();d.stops=X.seen.filter(x=>/import\/stop/.test(x.url)).length;
   /* requests again, for the answer; then none for the problems found in the design */
   full=false;await pg.click('#ai-send');for(let i=0;i<400;i++){const k=[...F.got].filter(g=>/\/events$/.test(g.url)&&g.method==='POST').length;if(k)break;await sleep(25)}full=true;
   await until(()=>{const A=window.__osp.AI();return!A.busy&&!A.design});await sleep(300);
   d.end=await ev(pg,()=>window.__osp.S().objs.some(x=>x.name==='Agent office'));d.last=await ev(pg,()=>document.querySelector('#ai-log').textContent.slice(-900));/* the browser itself notes each refusal */d.errs=pg.errs.filter(e=>!/status of 503/.test(e)).slice(0,3);
   return{pass:d.held.box==='Two floors, no site limit.'&&d.held.wait&&d.held.bar&&/Your answer was not sent/.test(d.said)&&!d.stops&&d.end&&/The design is drawn, but its last problems were not sent back/.test(d.last)&&!d.errs.length,detail:d}}
  catch(e){d.err=String(e&&e.stack||e).slice(0,500);d.log=await log().catch(()=>'');return{pass:false,detail:d}}finally{F.close();X.close()}}},
];
