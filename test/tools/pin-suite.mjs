/* The app's own reader for a comment sent from a pin (src/app/581-pin-ask.js), scored on test/tools/pin-cases.json. No browser, no AI, no cost.
     node test/tools/pin-suite.mjs [out dir]     every case: right, wrong, or passed on
     node test/tools/pin-suite.mjs --self-test   the marking itself
   Each case is a comment and the place the pin is at (the floor, the room, the things at or near the point, as pinPlace() gives them). The reader gives
   back a command on a thing, a room change for the planner's reader, a question, or "no".
     right      what the case wants
     wrong      a change the person did not ask for: a command or a room change that differs from the case, or any change where the case wants a question
                or a refusal. This is the worst: the person sees a preview of something else, at the place they pointed to
     passed on  no change where one was wanted (a refusal or a question): the person is told, nothing happens
   Score: right in 100, less 2 for each wrong (the same starting value as the words suite, not a standard). */
import fs from 'fs';import path from 'path';import vm from 'vm';import {fileURLToPath} from 'url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.join(here,'..','..'),DATA=JSON.parse(fs.readFileSync(path.join(here,'pin-cases.json'),'utf8')),CASES=DATA.cases,PLACES=DATA.places;
/* the two readers alone: each file up to the part that needs the app */
export function reader(){const cut=f=>{const s=fs.readFileSync(path.join(root,'src/app',f),'utf8');return s.slice(0,s.indexOf('/* ---- in the app ---- */'))},ctx={};vm.createContext(ctx);
  vm.runInContext(cut('579-ai-words.js')+'\n'+cut('581-pin-ask.js')+'\nthis.pinAskRead=pinAskRead;this.wordsRead=wordsRead;this.pinAtHas=pinAtHas;this.pinAtStrip=pinAtStrip;this.pinPlaceSay=pinPlaceSay;',ctx);return ctx}
const CTX=reader(),WR=t=>CTX.wordsRead(t);
/* a result in one line */
export const sum=R=>{if(!R)return'';if(R.k==='cmd'){const c=R.cmds[0];return c.do==='delete'?`delete ${c.ids.join(',')}`:c.do==='move'?`move ${c.ids.join(',')} ${c.dx} ${c.dy}`:c.do==='rotate'?`rotate ${c.id} ${c.rotation}`:c.do==='set'?`name ${c.id} ${c.name}`:c.do}
  /* a room change: what the planner's reader makes of the words handed to it */if(R.k==='room'){const a=(WR(R.text).acts||[])[0];return a?`room ${a.op} ${a.name}${a.n?' '+a.n:''}${a.area?' '+a.area+'m2':''}${a.seats?' for '+a.seats:''}${a.scale?' x'+a.scale:''}`:'room ?'}if(R.k==='which')return'which '+R.opts.map(o=>(o.res.ids||[])[0]||'?').join('|');return R.k};
const acts=k=>k==='cmd'||k==='room';
export function judge(c,R){const got=sum(R),m=/^ask>(.+)$/.exec(c.want),want=m?'ask':c.want;
  if(acts(R.k))return got===want?'right':'wrong';/* no change made: right when none was wanted and it is the kind of answer wanted */
  if(want==='no')return R.k==='no'?'right':'passed';if(want==='ask')return R.k==='ask'&&(!m||(R.opts||[]).some(o=>sum(o.res)===m[1]))?'right':'passed';if(/^which /.test(want))return got===want?'right':'passed';return'passed'}
export function score(L){const n=L.length,k=x=>L.filter(r=>r.how===x).length;return{cases:n,right:k('right'),wrong:k('wrong'),passed:k('passed'),score:Math.max(0,Math.round(100*k('right')/n-2*k('wrong')))}}
const A=process.argv.slice(2),ctx=CTX,rd=(t,pl)=>ctx.pinAskRead(t,JSON.parse(JSON.stringify(pl)));
if(A[0]==='--self-test'){const bad=[],P=PLACES.desk,cmd={k:'cmd',cmds:[{do:'delete',ids:['d1']}],ids:['d1']};
  if(judge({want:'delete d1'},cmd)!=='right')bad.push('a right command is not right');if(judge({want:'delete c1'},cmd)!=='wrong')bad.push('a command on another thing is not wrong');if(judge({want:'no'},cmd)!=='wrong')bad.push('a change where none was wanted is not wrong');
  if(judge({want:'delete d1'},{k:'no',why:'x'})!=='passed')bad.push('a refusal where a change was wanted is not passed on');if(judge({want:'no'},{k:'no',why:'x'})!=='right')bad.push('a refusal wanted is not right');
  if(judge({want:'ask>delete d1'},{k:'ask',ask:'x',opts:[{label:'a',res:cmd}]})!=='right')bad.push('a question with the right button is not right');if(judge({want:'ask>delete c1'},{k:'ask',ask:'x',opts:[{label:'a',res:cmd}]})!=='passed')bad.push('a question with another button is not passed on');
  const s=score([{how:'right'},{how:'wrong'},{how:'passed'},{how:'right'}]);if(s.score!==48)bad.push('the score is not right in 100 less 2 a wrong: '+s.score);if(CASES.length<60)bad.push('fewer than 60 cases');
  CASES.forEach(c=>{if(!PLACES[c.at])bad.push('no place '+c.at)});if(sum(rd('delete this',P))!=='delete d1')bad.push('the reader does not load');
  if(!ctx.pinAtHas('fix this @ai')||!ctx.pinAtHas('@AI assistant move it')||ctx.pinAtHas('mail jeff@ai.example')||ctx.pinAtHas('@aiden look'))bad.push('@ai is not read as it should be');if(ctx.pinAtStrip('delete this @ai')!=='delete this'||ctx.pinAtStrip('@ai-assistant, delete this')!=='delete this')bad.push('@ai is not taken out of the words read');
  console.log(bad.length?'FAIL\n'+bad.join('\n'):'self-test passed');process.exit(bad.length?1:0)}
const L=CASES.map(c=>{let R;try{R=rd(c.say,PLACES[c.at])}catch(e){R={k:'error',why:String(e.message||e)}}return{at:c.at,say:c.say,want:c.want,got:sum(R)+(R.k==='ask'&&R.opts?'>'+R.opts.map(o=>sum(o.res)).join(' / '):''),why:R.why||R.ask||'',how:R.k==='error'?'wrong':judge(c,R)}});
L.filter(r=>r.how!=='right').forEach(r=>console.log(`${r.how.padEnd(7)} [${r.at}] "${r.say}"  want ${r.want}  got ${r.got}${r.why?'  ('+String(r.why).slice(0,110)+')':''}`));
const sets=[...new Set(CASES.map(c=>c.set||1))];L.forEach((r,i)=>{r.set=CASES[i].set||1});if(sets.length>1)sets.forEach(k=>{const q=score(L.filter(r=>r.set===k));console.log(`set ${k}: ${q.cases} cases, ${q.right} right, ${q.wrong} wrong, ${q.passed} passed on, score ${q.score}`)});
const s=score(L);s.sets=Object.fromEntries(sets.map(k=>[k,score(L.filter(r=>r.set===k))]));console.log(`\n${s.cases} comments at a pin: ${s.right} right, ${s.wrong} wrong (a change not asked for), ${s.passed} passed on (said it could not, or asked, when it could have been done). Score ${s.score} of 100`);
if(A[0]&&A[0]!=='--self-test'){fs.mkdirSync(A[0],{recursive:true});fs.writeFileSync(path.join(A[0],'scores.json'),JSON.stringify({summary:s,cases:L},null,1))}
