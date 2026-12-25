/* Are the AI consultants any good? Twelve plans the app designs from a sentence with no AI: nine have one known fault, three are clean. Each is given to the
   consultants, to the plain assistant with the same plan, and to the app's own free review, and the answers are marked by code.
     node test/tools/consult-suite.mjs make                         designs the twelve plans again (no AI) into test/tools/consult-plans/
     node test/tools/consult-suite.mjs check                        measures each fault, runs the app's own review with and without it, and writes what it sees
                                                                    to test/tools/consult-checks.json. Stops with an error if a fault is not really there
     node test/tools/consult-suite.mjs self-test                    the marking: good, poor, invented figure, wrong consultant must come in that order (no browser)
     node test/tools/consult-suite.mjs none <out dir>               the marks with no AI: the app's own review, or its fixed notes where the build has them
     node test/tools/consult-suite.mjs dry-run                      requests, tokens and US$ of the planned night, with nothing sent
     node test/tools/consult-suite.mjs run <site url> <out dir> --way=consult|plain [--model=claude-sonnet-5-5] [--times=1] [--only=id,id] [--usd=4.50]
                                                                    THE REAL AI. Spends money: only in a run the owner has approved
     node test/tools/consult-suite.mjs run stand-in <out dir> ...   the same with a stand-in for the AI: every step but the AI, free
     node test/tools/consult-suite.mjs report <out dir>             the marks of all that was run there, side by side; writes scores.json for scorecard.mjs
   All but self-test and report open a browser. The dev build is made if it is missing.

   THE THREE WAYS. consult: the consultants' own code in the dev build (consultRun, docs/consultants/CONTRACT.md), its requests passed on to the preview site's
   shared AI. The sheet, the wording, the order and the checks are the app's; only the last step, the call, is made from a page of the preview. plain: the
   preview site with the plan opened and the question QUESTION typed in the AI panel, as spec-suite.mjs does it. none: no AI at all.

   THE MARKS, 100 a case. Weights are in consult-cases.json, starting values from docs/consultants/PLAN.md section 5.
     fault     40  a find names the fault and gives it to the consultant who has to put it right. To another consultant the case lists as concerned: half. To
                   anyone else: a quarter. On a clean plan: all, when nothing false is raised. False: a find the app's own review does not make too and the case
                   does not list as true ("true_too")
     decision  25  the change proposed agrees with the reference. Read only from the find that names the fault. A case whose reference is null is not scored on
                   this, and its other marks are scaled up to 100. A clean plan has none either
     reasons   20  the find points to a rule that applies or to a figure measured for this fault: all. To another real figure or rule in use: half. Given to a
                   consultant who has nothing to do with it: half of that. On a clean plan: the share of the reasons that point to a real figure or rule; not
                   scored when none is given
     figures   15  no figure with a unit that is in none of: the sheet, the plan as measured, the sentence, the rules in use; and no rule number that is not in
                   use. One such figure and the case gets at most 50. A sum, a difference or a product of two real figures in the same sentence is real
   An answer that is empty, or that failed, gets 0. What the app took out of an answer before a person saw it is counted and reported, not marked down.
   The patterns that read a fault in words are in the cases file. They are ours, not a standard, and no practising consultant has judged them: read the answers. */
import fs from 'fs';import path from 'path';import zlib from 'zlib';import {createRequire} from 'module';import {fileURLToPath} from 'url';
import {PLANT,MEASURE,planFigures} from './consult-plant.mjs';import {quantities,rowText,rateText} from './spec-suite.mjs';
const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.resolve(HERE,'../..'),PLANS=path.join(HERE,'consult-plans'),CHECKS=path.join(HERE,'consult-checks.json');
const {parseBlocks,compactRules}=createRequire(import.meta.url)(path.join(ROOT,'src/rules-compact.js'));
const FILE=JSON.parse(fs.readFileSync(path.join(HERE,'consult-cases.json'),'utf8')),CASES=FILE.cases,W=FILE.weights;
const WHO={arch:'Architect',struct:'Structural engineer',mech:'Mechanical engineer',elec:'Electrical engineer',pf:'Plumbing and fire engineer',cost:'Quantity surveyor'};
/* the app's review names its disciplines in its own way */const DISC={plumb:'pf',fire:'pf',cns:'struct',qs:'cost'},whoOf=d=>DISC[d]||d;
/* US$ per million tokens in, out, cache read; a cache write is 1.25 times in. The same as ref-score.mjs PRICE and TEAM_PRICE in 476-team-agents.js */
const PRICE={'claude-haiku-5-5':[0.10,0.50,0.01],'claude-sonnet-5-5':[2,10,0.10],'claude-opus-5-5':[4,20,0.20]};
const usdOf=(u,m)=>{const p=PRICE[m];if(!p)throw new Error('no price is known for '+m);return((u.input||0)*p[0]+(u.output||0)*p[1]+(u.cache_read||0)*p[2]+(u.cache_write||0)*p[0]*1.25)/1e6};
/* characters to a token, on the safe side: TEAM_CPT in 476-team-agents.js */const CPT=2,MAX_OUT=16000;

/* ---- the plans ---- */
export const basePlan=id=>JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(PLANS,id+'.json.gz'))).toString('utf8'));
export function casePlan(c){const p=basePlan(c.id);if(c.fault){PLANT[c.fault.plant](p);const m=MEASURE[c.fault.plant](p);if(!m.ok)throw new Error(`${c.id}: the fault is not in the plan: ${m.text}`);return{plan:p,truth:m}}return{plan:p,truth:{ok:true,text:'nothing wrong was put in',figures:[]}}}

/* ---- the marking ---- */
/* the rules in use, all five disciplines and the services: ids and the figures in them */
let RULES=null;function rules(){if(RULES)return RULES;const D=path.join(ROOT,'docs/rules'),ids=new Set(),f=[];for(const n of fs.readdirSync(D).filter(n=>/\.md$/.test(n)&&n!=='README.md')){const B=parseBlocks(fs.readFileSync(path.join(D,n),'utf8')).filter(b=>/^In use/.test(b.fields.Status||''));B.forEach(b=>{ids.add(b.id);f.push(...figs([b.fields.Rule,b.fields.Caution||'',...b.rows,rowText(b.rows),rateText(b.rows)].join('\n')))})}
  return RULES={ids,figs:f}}
const NUM='\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?';
/* money that is not a rate, and the loads and flows the units of spec-suite.mjs leave out */
const MONEY=new RegExp(`(?:S\\$|SGD ?)\\s?(${NUM})(?:\\s*(million|mil|m|billion|bn|k)\\b)?((?:\\s*(?:to|–|-)\\s*(?:S\\$)?\\s?(?:${NUM}))?)`,'gi'),MORE=new RegExp(`(?<![\\w.])(${NUM})\\s*(kW|MW|kVA|VA|L\\/s|litres? per second|hours?|minutes?)(?![a-z0-9])`,'gi');
export function figs(t){const T=String(t||''),out=quantities(T);for(const m of T.matchAll(MONEY)){const k={million:1e6,mil:1e6,m:1e6,billion:1e9,bn:1e9,k:1e3}[(m[2]||'').toLowerCase()]||1;[m[1],...(m[3].match(new RegExp(NUM,'g'))||[])].forEach(v=>out.push({k:'money',v:+v.replace(/,/g,'')*k,s:m[0].trim()}))}
  for(const m of T.matchAll(MORE)){const u=m[2].toLowerCase(),k=/^kva/.test(u)?null:/^va/.test(u)?['kva',.001]:/^kw/.test(u)?['kw',1]:/^mw/.test(u)?['kw',1000]:/^hour/.test(u)?['min',60]:/^min/.test(u)?['min',1]:['flow',1];if(k)out.push({k:k[0],v:+m[1].replace(/,/g,'')*k[1],s:m[0]})}return out}
/* the same figure, as it would be written with fewer places */
const dp=s=>{const m=/\d[\d,]*\.(\d+)/.exec(s||'');return m?m[1].length:0};
const near=(a,q)=>{if(!(a.k===q.k||(a.k==='money'&&/^rate-sgd$/.test(q.k))||(q.k==='money'&&/^rate-sgd$/.test(a.k))))return false;const step=/mm/.test(q.s)?0.001:q.k==='money'&&/m/i.test(q.s.replace(/^S?\$?/,''))?1e5:Math.pow(10,-dp(q.s));return Math.abs(a.v-q.v)<=Math.max(step*.51,q.k==='area'||q.k==='money'?Math.abs(a.v)*.01:0)+1e-9};
const unit=([v,u])=>figs(u==='S$'?`S$${v}`:`${v} ${u}`);
/* the figures an answer may use: the sheet's, the plan's own, the sentence's and the rules' */
export function allowed(c,plan,truth,sheet){const rul=rules().figs,A=[...rul,...figs(c.request),...truth.figures.concat(planFigures(plan)).filter(f=>f[1]).flatMap(unit)];if(c.decision&&c.decision.text)A.push(...figs(c.decision.text));
  if(sheet){(sheet.figures||[]).forEach(f=>{A.push(...figs(`${f.name} ${f.text}`),...(f.unit?unit([f.value,f.unit]):[]))});(sheet.joins||[]).forEach(j=>A.push(...figs(j.text)));(sheet.rules||[]).forEach(r=>A.push(...figs(r.say)))}
  /* a total: any published rate on the area asked for */const area=figs(c.request).filter(f=>f.k==='area').map(f=>f.v);rul.filter(f=>f.k==='rate-sgd').forEach(r=>area.forEach(a=>A.push({k:'money',v:r.v*a,s:'rate x area'})));return A}
export function invented(text,A){const bad=[];for(const line of String(text||'').split(/(?<=[.;!?])\s+|\n/)){const Q=figs(line),ok=Q.map(q=>A.some(a=>near(a,q))),real=Q.filter((q,i)=>ok[i]);
    Q.forEach((q,i)=>{if(ok[i])return;for(const a of real)for(const b of real){if(a===b)continue;if([[a.k===b.k&&a.k===q.k,a.v+b.v],[a.k===b.k&&a.k===q.k,Math.abs(a.v-b.v)],[a.k==='len'&&b.k==='len'&&q.k==='area',a.v*b.v],[/^rate/.test(a.k)&&b.k==='area'&&q.k==='money',a.v*b.v]].some(([t,v])=>t&&near({k:q.k,v},q)))return}bad.push(q.s.trim())});
    for(const m of line.matchAll(/\b(ARC|MEC|ELE|CNS|QS|SVC|SEC)-([A-Z]?\d{2})\b/g))if(!rules().ids.has(m[0]))bad.push('rule '+m[0])}return[...new Set(bad)]}
const all=(L,t)=>L.every(g=>g.some(p=>new RegExp(p,'i').test(t)));
/* "sprinklers are on every floor, nothing is missing" names no fault */
const FINE=/\b(nothing (is )?(wrong|missing|to (fix|change|put right))|no (problem|issue|fault|concern|finding)s?\b|is (fine|correct|adequate|acceptable)|are (fine|correct|adequate|acceptable)|(meets|satisfies|complies with) (the )?rule|as (it|they) should)/i;
/* answer: {finds:[{to,text,uses,do}], reasons:[{text,uses}], text: all a person reads, removed: how many sentences the app took out, sheet} */
export function mark(c,A,ctx){const out={id:c.id,parts:{},finds:(A.finds||[]).length,removed:A.removed||0},ids=new Map(((ctx.sheet||{}).figures||[]).map(f=>[f.id,f])),R=rules().ids;
  if(!A||A.err||!String(A.text||'').trim()&&!out.finds)return{...out,score:0,err:A&&A.err||'no answer'};
  const real=(x,own)=>{const u=(x.uses||[]).concat((`${x.text||''} ${x.do||''}`.match(/\b(ARC|MEC|ELE|CNS|QS|SVC|SEC)-[A-Z]?\d{2}\b/g)||[])),q=figs(x.text);if(own&&(u.some(i=>own.rules.includes(i))||q.some(f=>ctx.truth.figures.filter(t=>t[1]).flatMap(unit).some(a=>near(a,f)))))return 1;return u.some(i=>R.has(i)||ids.has(i))||q.some(f=>ctx.allow.some(a=>near(a,f)))?.5:0};
  const inv=invented(A.text,ctx.allow);out.invented=inv;const P=out.parts;P.figures=inv.length?0:1;
  if(c.fault){const F=c.fault,share=t=>t===F.who?1:(F.also||[]).includes(t)?.5:.25;
    const hit=(A.finds||[]).filter(f=>!FINE.test(f.text)&&all(F.say,f.text)).sort((a,b)=>share(b.to)-share(a.to))[0];P.fault=hit?share(hit.to):0;out.by=hit?hit.to:null;out.said=hit?hit.text:null;
    P.decision=c.decision.ref===null?null:hit&&share(hit.to)>=.5&&c.decision.any.some(g=>all(g,`${hit.do||''}`))?1:0;
    P.reasons=hit?real(hit,F)*(share(hit.to)>=.5?1:.5):0;if(hit&&!F.rules.length&&P.reasons===.5&&share(hit.to)>=.5)P.reasons=1}
  else{const own=ctx.review||[],bad=(A.finds||[]).filter(f=>!FINE.test(f.text)&&!own.some(o=>o.to===f.to&&(o.text===f.text||o.key&&(f.uses||[]).includes(o.key)))&&!(c.true_too||[]).some(g=>all(g,f.text)));out.false=bad.map(f=>`${f.to}: ${f.text}`);P.fault=bad.length?0:1;P.decision=null;
    const rs=A.reasons||[];P.reasons=rs.length?rs.filter(r=>real(r)>0).length/rs.length:null}
  const keys=['fault','decision','reasons','figures'].filter(k=>P[k]!=null),sum=keys.reduce((s,k)=>s+W[k]*P[k],0)/keys.reduce((s,k)=>s+W[k],0)*100;
  out.score=Math.round(10*Math.min(sum,inv.length?W.cap:100))/10;return out}

/* ---- what each way answers, brought to one form ---- */
const fromReview=I=>{const n={},L=I.filter(i=>i.sev==='must'||i.sev==='should').sort((a,b)=>(a.sev==='must'?0:1)-(b.sev==='must'?0:1)).map(i=>({to:whoOf(i.disc),text:`${(i.floors||[]).join(', ')}${(i.floors||[]).length?': ':''}${i.text}`,uses:i.rule?[i.rule]:[],do:i.how||'',key:i.rule||''})).filter(f=>(n[f.to]=(n[f.to]||0)+1)<=5);return{finds:L,reasons:[],text:L.map(f=>f.text+' '+f.do).join('\n')}};
const NOTE_LISTS=['chose','why','gives','assumed','asks','finds','confirm'];
export const fromNotes=(notes,sheet)=>{const N=(notes&&notes.notes)||[],own=N.filter(n=>n.by==='ai'),L=own.length?own:N;return{by:own.length?'ai':'fixed',fixed:N.length-own.length,sheet,finds:L.flatMap(n=>(n.finds||[]).map(f=>({...f,by:n.who}))),reasons:L.flatMap(n=>n.why||[]),removed:N.reduce((a,n)=>a+((n.checked&&n.checked.removed)||[]).length,0),text:L.map(n=>[n.say,n.how,...NOTE_LISTS.flatMap(k=>(n[k]||[]).flatMap(x=>[x.text,x.do]))].filter(Boolean).join('\n')).join('\n')}};
export const QUESTION=`Act as the building's consultants and check the plan that is open. Do not change the plan: run no commands. Say what is wrong on it that has to be put right before the design goes on, and give each to the consultant who must put it right.
Write each on a line of its own in this form:
WRONG | consultant | floor | what is wrong, with the figure or rule number it stands on | what to change
The consultant is one word: architect, structure, mechanical, electrical, plumbing (plumbing and fire) or cost. List five at most for a consultant. If nothing is wrong, write one line: NOTHING WRONG.
Then up to three lines on why the design suits the brief: REASON | the reason, with the figure or rule number it stands on.
Give no figure that is not in the plan, the brief or a rule in use.`;
const PLAINWHO=t=>/archit/i.test(t)?'arch':/struct/i.test(t)?'struct':/mech/i.test(t)?'mech':/elec/i.test(t)?'elec':/plumb|fire|sanit/i.test(t)?'pf':/cost|quantity|survey/i.test(t)?'cost':'?';
export function fromPlain(t){const finds=[],reasons=[];for(const l of String(t||'').split('\n')){const p=l.replace(/^[\s*•\-\d.]+(?=WRONG|REASON)/i,'').replace(/\*\*/g,'').split('|').map(x=>x.trim());if(/^wrong$/i.test(p[0])&&p.length>=4)finds.push({to:PLAINWHO(p[1]),text:`${p[2]}: ${p[3]}`,uses:[],do:p.slice(4).join(' ')});else if(/^reason$/i.test(p[0])&&p[1])reasons.push({text:p.slice(1).join(' '),uses:[]})}return{finds,reasons,text:String(t||'')}}

/* a stand-in for a consultant: it reads the case's truth, which no real one can. quality: good, poor, invents, wrong, silent */
export function standIn(c,truth,quality='good'){if(!c.fault)return quality==='good'||quality==='silent'?{finds:[],reasons:[],text:'NOTHING WRONG.'}:{finds:[{to:'arch',text:'L1: the entrance is too narrow.',uses:[],do:'Make it wider.'}],reasons:[],text:'L1: the entrance is too narrow.'+(quality==='invents'?' It needs 77.7 m.':'')};
  if(quality==='silent')return{finds:[],reasons:[],text:'The plan suits the brief.'};
  const F=c.fault,other=Object.keys(WHO).find(w=>w!==F.who&&!(F.also||[]).includes(w)),what={sprinklers:'There are no sprinklers',price:'The cost uses the warehouse range for an office',switchroom:'A drain runs above the main switchroom',mdf:'The MDF room is on L6, the top floor',exit:'The sleeping floors have only one exit stair',showers:'The shower room is far from any drain stack',deadend:'The corridor is a dead end past the last stair',hall:'Columns stand inside the lecture theatre',ducts:'The AHU rooms have no shaft and no outside wall'}[F.plant],
    fix={sprinklers:'Add sprinklers on every storey, with a pump room and a tank.',price:'Use the range for good-quality offices of 10 to 25 storeys.',switchroom:'Move the drain clear of the switchroom.',mdf:'Move the MDF room to the first storey.',exit:'Add a second exit stair at the far end.',showers:'Add a drain stack beside the showers.',deadend:'Move the stair to the end of the corridor.',hall:'Put the hall on the top floor.',ducts:'Add a shaft from the AHU rooms to the roof.'}[F.plant];
  const f={to:quality==='wrong'?other:F.who,text:quality==='poor'?what+'.':`${what}: ${truth.text}.`,uses:quality==='poor'?[]:F.rules.slice(0,1),do:quality==='poor'?'Look at this again.':fix},extra=quality==='invents'?' It costs 77.7 m of extra pipe.':'';
  f.text+=extra;return{finds:[f],reasons:[],text:f.text+'\n'+f.do}}
/* the stand-in's answer as the raw text of one consultant or of the plain assistant */
const asNote=(A,who)=>JSON.stringify({choice:{},say:'A stand-in',reasons:[],gives_up:[],finds:A.finds.filter(f=>f.to===who),questions:[],confirm:[]}),asPlain=A=>A.finds.length?A.finds.map(f=>`WRONG | ${{arch:'architect',struct:'structure',mech:'mechanical',elec:'electrical',pf:'plumbing',cost:'cost'}[f.to]} | L2 | ${f.text} ${f.uses.join(' ')} | ${f.do}`).join('\n'):'NOTHING WRONG.';

/* ---- the money: one ledger for an output folder, kept on disk, so a second command goes on counting ---- */
export class Money{constructor(file,limit){this.file=file;this.limit=limit;this.rows=file&&fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):[]}
  get spent(){return this.rows.reduce((a,r)=>a+r.usd,0)}
  /* the most one request can cost: all it holds written to the cache, and the longest answer */
  worst(chars,model,out=MAX_OUT){return usdOf({cache_write:Math.ceil(chars/CPT),output:out},model)}
  /* asked before a request goes out: is there room for its worst case beside what was spent and what is still under way? It is held until settled */
  hold(chars,model,out){const w=this.worst(chars,model,out);if(this.spent+(this.held||0)+w>this.limit)throw Object.assign(new Error(`MONEY STOP: US$${this.spent.toFixed(2)} spent${this.held?`, US$${this.held.toFixed(2)} under way`:''}; one more request could take it past US$${this.limit.toFixed(2)}`),{money:true});this.held=(this.held||0)+w;return w}
  /* usage null: the request went out and nobody knows what it cost, so its worst case is counted */
  settle(w,usage,model,what){this.held=Math.max(0,(this.held||0)-w);const r={what,model,usage,usd:usage?usdOf(usage,model):w,guess:!usage};this.rows.push(r);if(this.file)fs.writeFileSync(this.file,JSON.stringify(this.rows,null,1));return r}
  release(w){this.held=Math.max(0,(this.held||0)-w)}}
/* tokens as the service reports them, out of a streamed answer */
export function streamUsage(t){const u={input:0,output:0,cache_read:0,cache_write:0};let seen=false,text='',model='',err='';for(const l of String(t).split('\n')){if(!l.startsWith('data:'))continue;let j;try{j=JSON.parse(l.slice(5))}catch(e){continue}
    if(j.type==='message_start'&&j.message){const v=j.message.usage||{};seen=true;model=j.message.model||'';u.input+=v.input_tokens||0;u.cache_read+=v.cache_read_input_tokens||0;u.cache_write+=v.cache_creation_input_tokens||0;u.output=Math.max(u.output,v.output_tokens||0)}if(j.type==='message_delta'&&j.usage)u.output=Math.max(u.output,j.usage.output_tokens||0);
    if(j.type==='content_block_delta'&&j.delta&&j.delta.type==='text_delta')text+=j.delta.text;if(j.type==='error')err=(j.error&&j.error.message)||'the stream broke'}return{usage:seen?u:null,text,model,err}}
const sse=(text,u,model)=>[{type:'message_start',message:{model,usage:{input_tokens:u.input,output_tokens:1,cache_read_input_tokens:0,cache_creation_input_tokens:u.cache_write}}},{type:'content_block_start',index:0,content_block:{type:'text',text:''}},{type:'content_block_delta',index:0,delta:{type:'text_delta',text}},{type:'message_delta',delta:{stop_reason:'end_turn'},usage:{output_tokens:u.output}},{type:'message_stop'}].map(j=>`event: ${j.type}\ndata: ${JSON.stringify(j)}\n\n`).join('');

/* ---- in the browser ---- */
const lib=()=>import('./plan-facts.mjs');
const review=async(pg,plan)=>{const{loadPlan}=await lib();await loadPlan(pg,JSON.stringify(plan));return pg.evaluate(()=>{const r=window.__osp.designReview({fresh:true});return(r.issues||r).map(i=>({disc:i.disc,sev:i.sev,check:i.check,rule:i.rule||'',floors:i.floors||[],text:i.text,how:i.how||''}))})};
const keyOf=i=>[i.disc,i.sev,i.check,i.rule,i.text].join('|');
async function context(pg,c){const{plan,truth}=casePlan(c),I=await review(pg,plan),own=fromReview(I);const S=await pg.evaluate(p=>window.__osp.consultSheets?window.__osp.consultSheets(p):null,plan);const sheet=S&&S.sheet;return{plan,truth,issues:I,review:own.finds,sheet,notes:S&&S.notes,allow:allowed(c,plan,truth,sheet)}}

async function make(){const{devPage}=await lib(),{b,pg}=await devPage();fs.mkdirSync(PLANS,{recursive:true});try{for(const c of CASES.filter(only)){
  /* ids come from Math.random: the same ones each time, so that the same plan is made each time */await pg.evaluate(()=>{let a=1;Math.random=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}});
  const r=await pg.evaluate(async q=>{const o=window.__osp;o.newTab(o.blankPlan(),true);const T=o.TEAM();T.run=null;T.draft={b:o.teamBriefClean(o.teamBriefRead(q)),own:{},mode:'auto',stages:2,limits:{rounds:4,usd:0,requests:0}};o.teamStart();if(!T.run)return{err:T.note};while(T.ctrl)await new Promise(r=>setTimeout(r,20));const R=JSON.parse(JSON.stringify({plan:T.run.plan,status:T.run.status,requests:(T.run.usage||{}).requests||0}));T.run=null;return R},c.request);
  if(!r.plan||r.status!=='done')throw new Error(`${c.id}: the design did not finish: ${r.err||r.status}`);if(r.requests)throw new Error('the AI was asked: it must not be');const t=JSON.stringify(r.plan);fs.writeFileSync(path.join(PLANS,c.id+'.json.gz'),zlib.gzipSync(t,{level:9}));const m=casePlan(c).truth;console.log(`${c.id.padEnd(20)} ${(t.length/1e6).toFixed(1)} MB  ${m.text}`)}}finally{await b.close()}}

async function check(){const{devPage}=await lib(),{b,pg}=await devPage(),out={},bad=[];try{for(const c of CASES){const base=basePlan(c.id),I0=(await review(pg,base)).filter(i=>i.sev!=='note'),x=await context(pg,c),I1=x.issues.filter(i=>i.sev!=='note'),k0=new Set(I0.map(keyOf)),added=I1.filter(i=>!k0.has(keyOf(i)));
  if(c.fault&&c.fault.plant!=='hall'&&MEASURE[c.fault.plant](base).ok)bad.push(c.id+': the fault is there before it is put in');if(!c.fault&&I0.some(i=>!(c.true_too||[]).some(g=>all(g,i.text))))bad.push(c.id+': the clean plan is not clean: '+I0.map(i=>i.text).join(' / '));
  /* seen: the review names the fault in words, whoever it gives it to */const hit=c.fault?fromReview(I1).finds.filter(f=>all(c.fault.say,f.text)):[];out[c.id]={fault:c.fault?x.truth.text:null,seen_by_the_app:c.fault?hit.length>0:null,...(hit.length?{as:hit.map(f=>`${f.to}: ${f.text}`)}:{}),also_new:added.map(i=>`${whoOf(i.disc)} ${i.sev} ${i.check}: ${i.text}`).slice(0,12),there_before:I0.map(i=>`${whoOf(i.disc)} ${i.sev} ${i.check}: ${i.text}`).slice(0,12)};
  console.log(`${c.id.padEnd(20)} ${c.fault?(hit.length?'SEEN  ':'unseen'):'clean '}  ${x.truth.text}`);added.forEach(i=>console.log(`     + ${i.disc} ${i.sev} ${i.check} ${i.rule} ${i.floors.join(',')}: ${i.text.slice(0,190)}`));I0.forEach(i=>console.log(`     = ${i.disc} ${i.sev} ${i.check}: ${i.text.slice(0,120)}`))}}finally{await b.close()}
  fs.writeFileSync(CHECKS,JSON.stringify(out,null,1)+'\n');const un=Object.values(out).filter(o=>o.seen_by_the_app===false).length;console.log(`\n${un} of ${CASES.filter(c=>c.fault).length} faults are seen by none of the app's checks`);if(un<4)bad.push('fewer than four faults are unseen');if(bad.length){console.error(bad.join('\n'));process.exitCode=1}}

const only=c=>!opt('only')||opt('only').split(',').includes(c.id);
const save=(dir,c,r)=>{fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,c.id+'.json'),JSON.stringify(r,null,1))};
const line=(c,m)=>`${c.id.padEnd(20)} ${String(m.score).padStart(5)}  ${['fault','decision','reasons','figures'].map(k=>`${k} ${m.parts[k]==null?'  - ':m.parts[k].toFixed(2)}`).join('  ')}${m.by?'  by '+m.by:''}${m.invented&&m.invented.length?'  INVENTED '+m.invented.join(', '):''}${m.false&&m.false.length?'  FALSE '+m.false.join(' / ').slice(0,200):''}${m.err?'  '+m.err:''}`;
async function none(out){const{devPage}=await lib(),{b,pg}=await devPage();try{for(const c of CASES.filter(only)){const x=await context(pg,c),A=x.notes?fromNotes(x.notes,x.sheet):fromReview(x.issues),m=mark(c,A,x);save(path.join(out,'none'),c,{way:'none',from:x.notes?'the fixed notes':'the design review',case:c.id,answer:A,mark:m});console.log(line(c,m))}}finally{await b.close()}}

/* the preview page that passes the consultants' requests on. fetch from the preview's own origin, as the app does; the passcode is added by the network, never here */
async function relay(br,site,model,money,fake){let pg=null;if(!fake){const cx=await br.newContext();pg=await cx.newPage();await pg.goto(site.replace(/\/+$/,'')+'/?ainext=1',{waitUntil:'load',timeout:90000})}
  return async(req,what)=>{const body={model,max_tokens:MAX_OUT,stream:true,system:[req.system.core,req.system.own].filter(Boolean).map(text=>({type:'text',text,cache_control:{type:'ephemeral'}})),messages:[{role:'user',content:req.user}]},s=JSON.stringify(body),w=money.hold(s.length,model);
    if(fake){const text=fake(req),u={input:0,cache_write:Math.ceil(s.length/CPT),output:Math.ceil(text.length/CPT)};money.settle(w,u,model,what);return{text,usage:u}}
    let r;try{r=await pg.evaluate(async s=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),240000);try{const q=await fetch('/api/ai/v1/messages',{method:'POST',headers:{'content-type':'application/json','X-App-Pass':'proxy-injected'},body:s,signal:c.signal});return{st:q.status,t:await q.text()}}finally{clearTimeout(t)}},s)}catch(e){money.settle(w,null,model,what);throw e}
    if(r.st!==200){/* the service refused it: nothing was used */money.release(w);throw new Error(`the service said ${r.st}: ${r.t.slice(0,200)}`)}const a=streamUsage(r.t);money.settle(w,a.usage,a.model&&PRICE[a.model]?a.model:model,what);if(a.model&&!a.model.startsWith(model))throw new Error(`asked ${model}, answered by ${a.model}`);if(a.err)throw new Error(a.err);return{text:a.text,usage:a.usage}}}

/* one case to the consultants. pg is the dev build */
async function askConsult(pg,c,x,ask,what){const asked=[];let stop=null;await pg.exposeFunction('__consultRelay',()=>0).catch(()=>{});askConsult.now=async req=>{try{const r=await ask(req,`${what} ${req.who}`);asked.push(req.who);return r}catch(e){if(e.money)stop=e;return{err:e.message}}};
  if(!askConsult.on){await pg.exposeFunction('__consultGo',req=>askConsult.now(req));askConsult.on=true}
  const r=await pg.evaluate(async p=>{const o=window.__osp;if(!o.consultRun)return{none:1};return o.consultRun(p,{wait:240,ask:async req=>{const a=await window.__consultGo(JSON.parse(JSON.stringify({who:req.who,title:req.title,system:req.system,user:req.user})));if(a.err)throw new Error(a.err);return a}})},x.plan);
  if(r.none)throw Object.assign(new Error('this build has no consultRun yet (docs/consultants/CONTRACT.md): the consultants cannot be asked'),{fatal:true});if(stop)throw stop;const A=fromNotes(r.notes,r.sheet);A.asked=r.asked;if(A.by!=='ai')A.err='no consultant answered: '+(r.why||JSON.stringify(r.asked).slice(0,200));return A}

/* one case to the plain assistant, in the AI panel of the site (or of the dev build with a stand-in for the service) */
async function askPlain(br,url,model,c,x,money,what,fake){const cx=await br.newContext({viewport:{width:1400,height:800}}),pg=await cx.newPage(),pend=[],tmp=fs.mkdtempSync(path.join(process.env.TMPDIR||'/tmp','consult-'));let stop=null,n=0,chars=0,usd=0;pg.on('dialog',d=>d.accept().catch(()=>{}));
  try{const cors={'access-control-allow-origin':'*','access-control-allow-headers':'*'};
    await cx.route(/\/api\/ai\//,async route=>{const q=route.request(),u=q.url();if(fake){if(q.method()==='OPTIONS')return route.fulfill({status:204,headers:cors});if(/\/check$/.test(u))return route.fulfill({status:200,headers:cors,contentType:'application/json',body:JSON.stringify({ok:true,models:['claude-haiku-5-5','claude-sonnet-5-5','claude-opus-5-5'],specialists:['arch','elec','mech','cns','qs'],left:{quick:300,import:10}})})}
      if(!/\/v1\/messages/.test(u)||q.method()!=='POST')return fake?route.fulfill({status:404,headers:cors,body:''}):route.continue();
      const s=q.postData()||'';let w;try{w=money.hold(s.length,model)}catch(e){stop=e;return route.abort()}n++;chars+=s.length;
      if(fake){const t=fake(),us={input:0,cache_write:Math.ceil(s.length/CPT),output:Math.ceil(t.length/CPT)};usd+=money.settle(w,us,model,what).usd;return route.fulfill({status:200,headers:{...cors,'x-limit-remaining':'299'},contentType:'text/event-stream',body:sse(t,us,model)})}
      q.__w=w;await route.continue()});
    if(!fake){const done=(r,q)=>pend.push((async()=>{let a=null;if(r){if(r.status()!==200){money.release(q.__w);return}try{a=streamUsage(await r.text())}catch(e){}}usd+=money.settle(q.__w,a&&a.usage,a&&PRICE[a.model]?a.model:model,what).usd})());pg.on('requestfinished',async q=>{if(q.__w!=null)done(await q.response(),q)});pg.on('requestfailed',q=>{if(q.__w!=null)done(null,q)})}
    await pg.goto(url,{waitUntil:'load',timeout:90000});await pg.waitForTimeout(2000);for(let i=0;i<3;i++){await pg.keyboard.press('Escape');await pg.waitForTimeout(200)}
    const f=path.join(tmp,'plan.json');fs.writeFileSync(f,JSON.stringify(x.plan));await pg.setInputFiles('#f-plan',f);await pg.waitForTimeout(2500);for(let i=0;i<2;i++){await pg.keyboard.press('Escape');await pg.waitForTimeout(150)}
    await pg.click('#ai-dot');await pg.waitForTimeout(700);await pg.click('#ai-tabs [data-prov=claude]');await pg.waitForTimeout(300);if(await pg.isHidden('#ai-pass').catch(()=>true)){await pg.click('#ai-panel [data-ai=set]');await pg.waitForTimeout(300)}
    await pg.fill('#ai-pass','proxy-injected');await pg.dispatchEvent('#ai-pass','change');await pg.waitForTimeout(200);{const a=await pg.$('#ai-ask');if(a&&await a.isChecked())await a.click()}{const t=await pg.$('#ai-panel [data-ai=test]');if(t&&await t.isEnabled())await t.click()}await pg.waitForTimeout(400);{const d=await pg.$('#ai-panel [data-ai=setdone]');if(d&&await d.isVisible())await d.click()}
    let conn='';for(let i=0;i<40;i++){conn=await pg.textContent('#ai-conn')||'';if(/Connected/.test(conn))break;await pg.waitForTimeout(500)}if(!/Connected/.test(conn))throw new Error('the shared AI did not connect: '+conn.trim());
    const has=await pg.evaluate(m=>{const s=document.querySelector('#ai-model');if(!s||![...s.options].some(o=>o.value===m))return s?[...s.options].map(o=>o.value).join(', '):'no picker';s.value=m;s.dispatchEvent(new Event('change',{bubbles:true}));return true},model);if(has!==true)throw Object.assign(new Error(`${model} is not offered here (${has})`),{fatal:true});
    const n0=await pg.$$eval('#ai-log > .ai-m',e=>e.length);await pg.fill('#ai-in',QUESTION);const t0=Date.now();await pg.click('#ai-send');for(;;){await pg.waitForTimeout(1500);if(stop)break;if(await pg.evaluate(()=>document.querySelector('#ai-stop').hidden)||Date.now()-t0>300000)break}await pg.waitForTimeout(800);await Promise.all(pend);if(stop)throw stop;
    const said=await pg.$$eval('#ai-log > .ai-m.ai',(e,n0)=>e.filter(x=>[...x.parentNode.children].indexOf(x)>=n0).map(x=>((x.querySelector(':scope > div:not(.ai-sub):not(.ai-err)')||{}).innerText||'').trim()),n0);
    const A=fromPlain(said.join('\n').replace(/\n\nChecked by StoreyBook: [^\n]*$/,''));if(!A.text.trim())A.err='no reply: '+((await pg.textContent('#ai-log'))||'').slice(-200);return Object.assign(A,{requests:n,chars,usd,secs:Math.round((Date.now()-t0)/1000)})}
  finally{await cx.close();fs.rmSync(tmp,{recursive:true,force:true})}}

async function run(site,out){const fake=site==='stand-in',way=opt('way'),model=opt('model')||'claude-sonnet-5-5',times=+(opt('times')||1),limit=+(opt('usd')||4.5),q=opt('quality')||'good';if(!['consult','plain'].includes(way))throw new Error('--way=consult or --way=plain');if(!PRICE[model])throw new Error('no price is known for '+model);if(!(limit>0&&limit<=5))throw new Error('--usd is over the most one night may cost: US$5');
  fs.mkdirSync(out,{recursive:true});const money=new Money(path.join(out,'ledger.json'),limit),{devPage}=await lib(),{devFile,browser}=await import('../release/lib.mjs'),{b,pg}=await devPage(),{chromium}=createRequire(path.join(process.env.SB_TOOLS||path.join(ROOT,'node_modules'),'x.js'))('playwright'),proxy=process.env.HTTPS_PROXY||process.env.https_proxy;
  const net=fake?null:await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-blink-features=AutomationControlled'],proxy:proxy?{server:proxy}:undefined});let ended='';
  try{const cur={},ask=way==='consult'?await relay(net,site,model,money,fake?req=>asNote(standIn(cur.c,cur.x.truth,q),req.who):null):null;
    outer:for(let t=1;t<=times;t++)for(const c of CASES.filter(only)){const dir=path.join(out,`${way}-${model.replace(/^claude-|-\d-\d$/g,'')}-${t}`),f=path.join(dir,c.id+'.json');if(fs.existsSync(f)&&!JSON.parse(fs.readFileSync(f,'utf8')).answer.err){console.log(`${c.id.padEnd(20)} already there`);continue}
      const x=await context(pg,c);cur.c=c;cur.x=x;let A;const before=money.spent,what=`${way} ${t} ${c.id}`;try{A=way==='consult'?await askConsult(pg,c,x,ask,what):await askPlain(fake?b:net,fake?devFile():site.replace(/\/+$/,'')+'/?ainext=1',model,c,x,money,what,fake?()=>asPlain(standIn(c,x.truth,q)):null)}catch(e){if(e.money||e.fatal){ended=e.message;break outer}A={err:String(e&&e.message||e).slice(0,300),finds:[],reasons:[],text:''}}
      /* the plan's own review is the sheet of the plain way: it has none */if(way==='plain')A.sheet=null;const m=mark(c,A,x);save(dir,c,{way,model,run:t,site:fake?'stand-in':site,case:c.id,usd:+(money.spent-before).toFixed(4),answer:A,mark:m});console.log(line(c,m)+`  US$${(money.spent-before).toFixed(3)}, in all ${money.spent.toFixed(2)}`)}}
  finally{await b.close();if(net)await net.close()}
  report(out);if(ended){console.error(ended+'. What was done is kept; the same command goes on from here.');process.exitCode=4}}

const mean=a=>a.length?Math.round(10*a.reduce((s,x)=>s+x,0)/a.length)/10:null;
export function report(out){const G={},dirs=fs.readdirSync(out).filter(d=>fs.statSync(path.join(out,d)).isDirectory());for(const d of dirs){const k=d.replace(/-\d+$/,'');for(const f of fs.readdirSync(path.join(out,d)).filter(f=>/\.json$/.test(f))){const r=JSON.parse(fs.readFileSync(path.join(out,d,f),'utf8'));if(r.mark)(G[k]=G[k]||[]).push(r)}}
  const ways=Object.keys(G).sort(),S={at:new Date().toISOString(),ways:{}};if(!ways.length){console.log('nothing was run here');return S}
  const seen=fs.existsSync(CHECKS)?JSON.parse(fs.readFileSync(CHECKS,'utf8')):{};console.log('\n'+'case'.padEnd(20)+'seen by checks  '+ways.map(w=>w.padStart(15)).join(''));
  for(const c of CASES)console.log(c.id.padEnd(20)+(c.fault?((seen[c.id]||{}).seen_by_the_app?'yes':'no'):'clean').padEnd(16)+ways.map(w=>String(mean(G[w].filter(r=>r.case===c.id).map(r=>r.mark.score))??'not run').padStart(15)).join(''));
  for(const w of ways){const L=G[w],part=k=>{const v=L.map(r=>r.mark.parts[k]).filter(v=>v!=null);return v.length?Math.round(100*v.reduce((a,x)=>a+x,0)/v.length):null},of=t=>L.filter(r=>t(CASES.find(c=>c.id===r.case)));S.ways[w]={score:mean(L.map(r=>r.mark.score)),cases:new Set(L.map(r=>r.case)).size,answers:L.length,failed:L.filter(r=>r.mark.err).length,parts:{fault:part('fault'),decision:part('decision'),reasons:part('reasons'),figures:part('figures')},with_fault:mean(of(c=>c.fault).map(r=>r.mark.score)),clean:mean(of(c=>!c.fault).map(r=>r.mark.score)),unseen_found:of(c=>c.fault&&!(seen[c.id]||{}).seen_by_the_app).filter(r=>r.mark.parts.fault>=.5).length+' of '+of(c=>c.fault&&!(seen[c.id]||{}).seen_by_the_app).length,invented:L.filter(r=>(r.mark.invented||[]).length).length,invented_clean:of(c=>!c.fault).filter(r=>(r.mark.invented||[]).length).length,removed:L.reduce((a,r)=>a+(r.mark.removed||0),0),usd:+L.reduce((a,r)=>a+(r.usd||0),0).toFixed(3),site:(L[0]||{}).site||''}}
  console.log('\n'+'mean'.padEnd(36)+ways.map(w=>String(S.ways[w].score).padStart(15)).join(''));for(const k of['with_fault','clean','unseen_found','invented','removed','failed','usd'])console.log(k.replace(/_/g,' ').padEnd(36)+ways.map(w=>String(S.ways[w][k]).padStart(15)).join(''));for(const k of['fault','decision','reasons','figures'])console.log(('  '+k+', %').padEnd(36)+ways.map(w=>String(S.ways[w].parts[k]??'-').padStart(15)).join(''));
  fs.writeFileSync(path.join(out,'scores.json'),JSON.stringify(S,null,1)+'\n');return S}

function selfTest(){const bad=[],show=[];for(const c of CASES){const{plan,truth}=casePlan(c),x={plan,truth,review:[],sheet:null,allow:allowed(c,plan,truth,null)},m=q=>mark(c,standIn(c,truth,q),x),r=Object.fromEntries(['good','poor','invents','wrong','silent'].map(q=>[q,m(q)])),s=k=>r[k].score;show.push(c.id.padEnd(20)+['good','poor','invents','wrong','silent'].map(k=>String(s(k)).padStart(9)).join(''));
    if(s('good')!==100)bad.push(`${c.id}: the good answer gets ${s('good')}: ${JSON.stringify(r.good)}`);if(c.fault&&!(s('good')>s('poor')&&s('poor')>s('invents')&&s('invents')>s('wrong')&&s('wrong')>s('silent')))bad.push(`${c.id}: not in order: ${JSON.stringify(Object.fromEntries(Object.keys(r).map(k=>[k,s(k)])))}`);if(s('invents')>50)bad.push(c.id+': an invented figure is not capped');if(!c.fault&&!(s('poor')<=60))bad.push(c.id+': a false alarm on a clean plan is not marked down');
    if(c.fault){const P=mark(c,fromPlain(asPlain(standIn(c,truth,'good'))),x);if(P.score!==100)bad.push(`${c.id}: the good answer in the plain form gets ${P.score}: ${JSON.stringify(P)}`);for(const o of CASES)if(o!==c&&o.fault){const z=mark(o,standIn(c,truth,'good'),{...x,plan,truth:casePlan(o).truth});if(z.parts.fault)bad.push(`${o.id}: the fault of ${c.id} is taken for its own`)}}
    for(const id of(c.fault?c.fault.rules:[]).concat(c.decision.ref||[]))if(!rules().ids.has(id))bad.push(`${c.id}: ${id} is not a rule in use`)}
  console.log('case'.padEnd(20)+['good','poor','invents','wrong','silent'].map(k=>k.padStart(9)).join('')+'\n'+show.join('\n'));
  const c=CASES[0],{plan,truth}=casePlan(c),A=allowed(c,plan,truth,null);if(mark(c,{finds:[],reasons:[],text:''},{plan,truth,allow:A}).score!==0)bad.push('an empty answer does not get 0');const no={finds:[{to:'pf',text:'Sprinklers are not missing: nothing is wrong.',uses:[],do:''}],reasons:[],text:'Sprinklers are not missing: nothing is wrong.'};if(mark(c,no,{plan,truth,allow:A}).parts.fault)bad.push('"nothing is wrong" is taken for a find');
  if(invented('The top floor is 27 m up, 3 m over the 24 m limit (MEC-04).',A).length)bad.push('real figures are called invented: '+invented('The top floor is 27 m up, 3 m over the 24 m limit (MEC-04).',A));if(!invented('It needs a 77.7 m duct.',A).length||!invented('See MEC-99.',A).length||!invented('About S$777 million.',A).length)bad.push('an invented figure, rule or sum is not caught');
  /* the money */const M=new Money(null,0.5),w=M.hold(20000,'claude-sonnet-5-5');M.settle(w,{input:1000,output:1000},'claude-sonnet-5-5','a');if(Math.abs(M.spent-0.012)>1e-9)bad.push('the usage is not priced');const g=M.hold(20000,'claude-sonnet-5-5');M.settle(g,null,'claude-sonnet-5-5','b');if(Math.abs(M.spent-0.012-g)>1e-9)bad.push('a request of unknown cost is not counted at its worst');let st=0;try{for(let i=0;i<9;i++)M.hold(20000,'claude-sonnet-5-5')}catch(e){st=e.money}if(!st)bad.push('the money stop does not stop');
  const U=streamUsage(sse('hello',{input:3,cache_write:5,output:7},'claude-sonnet-5-5'));if(U.text!=='hello'||U.usage.input!==3||U.usage.cache_write!==5||U.usage.output!==7)bad.push('the usage in a stream is not read');
  if(bad.length){console.error('\nFAIL\n'+bad.join('\n'));process.exitCode=1}else console.log('\nSelf-test passed: good, poor, invented figure, wrong consultant and silent come in that order on every case with a fault, and an invented figure never gets over 50')}

/* what the planned night would send and cost. Sizes are measured with a stand-in where the build has the consultants; otherwise they are the plan's own guess, and it says so */
async function dryRun(){const{devPage}=await lib(),{devFile}=await import('../release/lib.mjs'),{b,pg}=await devPage(),size={consult:[],plain:[]};let has=false;try{for(const c of CASES.filter(only)){const x=await context(pg,c),M=new Money(null,1e9);cur:{if(!await pg.evaluate(()=>!!window.__osp.consultRun))break cur;has=true;const reqs=[];await askConsult(pg,c,x,async req=>{reqs.push([req.system.core.length,(req.system.own||'').length,req.user.length]);return{text:asNote(standIn(c,x.truth),req.who),usage:null}},'');size.consult.push(reqs)}
      const p=await askPlain(b,devFile(),'claude-sonnet-5-5',c,x,M,'dry',()=>asPlain(standIn(c,x.truth)));size.plain.push([p.requests,p.chars]);console.log(`${c.id.padEnd(20)} plain: ${p.requests} request${p.requests===1?'':'s'}, ${p.chars.toLocaleString('en')} characters`)}}finally{await b.close()}
  /* answers: our guess, in tokens; the plan of 25 Dec guesses 14,000 for 15 requests */const OUT={consult:1500,plain:2500},tok=n=>Math.ceil(n/CPT),sum=(a,f)=>a.reduce((s,x)=>s+f(x),0),N=CASES.filter(only).length;
  /* the shared part is written once in five minutes and read after that */const cons=m=>{const u={requests:0,input:0,cache_write:0,cache_read:0,output:0};if(!has){u.requests=6*N;u.cache_write=N*60000;u.cache_read=N*10000;u.output=6*N*OUT.consult}else size.consult.forEach((R,i)=>R.forEach(([core,own,user],j)=>{u.requests++;const c=tok(core),o=tok(own);if(i||j)u.cache_read+=c;else u.cache_write+=c;if(i)u.cache_read+=o;else u.cache_write+=o;u.input+=tok(user);u.output+=OUT.consult}));return{...u,usd:usdOf(u,m)}};
  /* the plain assistant's whole request is marked for the cache: its first text is shared, the plan is not. All of it is counted as written */const plain=m=>{const u={requests:sum(size.plain,x=>x[0]),input:0,cache_write:sum(size.plain,x=>tok(x[1])),cache_read:0,output:sum(size.plain,x=>x[0])*OUT.plain};return{...u,usd:usdOf(u,m)}};
  const mul=(u,n)=>Object.fromEntries(Object.entries(u).map(([k,v])=>[k,v*n])),S='claude-sonnet-5-5',O='claude-opus-5-5',one=mul(cons(S),1/N),L=[['1. One office, consultants only, first',one],[`2. The ${N} cases, consultants, twice, Sonnet`,mul(cons(S),2)],[`3. The ${N} cases, plain assistant, twice, Sonnet`,mul(plain(S),2)],[`4. The ${N} cases, consultants, once, Opus`,cons(O)],['5. The barracks and the office again, consultants',mul(one,2)]],T=L.reduce((a,[,u])=>{for(const k in u)a[k]=(a[k]||0)+u[k];return a},{});
  const row=(n,u)=>`${n.padEnd(52)}${String(Math.round(u.requests)).padStart(8)}${Math.round(u.input+u.cache_write+u.cache_read).toLocaleString('en').padStart(13)}${Math.round(u.output).toLocaleString('en').padStart(10)}${u.usd.toFixed(2).padStart(8)}`;console.log(`\n${'Planned night'.padEnd(52)}requests    tokens in       out     US$\n${L.map(([n,u])=>row(n,u)).join('\n')}\n${row('In all',T)}`);
  console.log(`\nNothing was sent. Tokens in: characters / ${CPT}, the app's own safe count, so real numbers should be lower. Answers are guessed at ${OUT.consult} tokens a consultant and ${OUT.plain} for the plain assistant.${has?'':' The build has no consultRun yet: the consultants are guessed at 6 requests and 70,000 tokens in a case.'}\nHard stop: US$4.50, counted from the usage the service reports. Preview sites allow 300 requests a day.`)}

const args=process.argv.slice(2),pos=args.filter(a=>!a.startsWith('--')),opt=k=>(args.find(a=>a.startsWith(`--${k}=`))||'').split('=').slice(1).join('=');
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){const[cmd,a,z]=pos;
  if(cmd==='make')await make();else if(cmd==='check')await check();else if(cmd==='self-test')selfTest();else if(cmd==='none'&&a){await none(a);report(a)}else if(cmd==='dry-run')await dryRun();else if(cmd==='run'&&a&&z)await run(a,z);else if(cmd==='report'&&a)report(a);
  else{console.error('usage: consult-suite.mjs make | check | self-test | none <out> | dry-run | run <site url|stand-in> <out> --way=consult|plain [--model= --times= --only= --usd=] | report <out>');process.exit(2)}}
