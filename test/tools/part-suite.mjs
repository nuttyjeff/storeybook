/* The button "Do the part I read" (579-ai-words.js, 581-pin-ask.js), scored on test/tools/part-cases.json: requests that are only partly understood. No browser, no AI, no cost.
     node test/tools/part-suite.mjs [out dir]     every case
     node test/tools/part-suite.mjs --self-test   the marking itself, and no button on any case of words-cases.json and pin-cases.json that is read whole
   A case is what somebody typed (at: the pin's place in pin-cases.json, else the assistant's box) and what the button should do: a list of changes, or "none".
     right       the button offers exactly those changes, or there is no button and there should be none
     wrong       a button that offers other changes, or any button where there should be none. The worst: the target is zero
     no button   none, where a safe part could have been offered: the person types it again and nothing is lost
   Score: right in 100, less 2 for each wrong (the starting value of the words suite, not a standard). */
import fs from 'fs';import path from 'path';import vm from 'vm';import {fileURLToPath} from 'url';
const here=path.dirname(fileURLToPath(import.meta.url)),root=path.join(here,'..','..'),J=f=>JSON.parse(fs.readFileSync(path.join(here,f),'utf8')),D=J('part-cases.json'),PINS=J('pin-cases.json');
const cut=f=>{const s=fs.readFileSync(path.join(root,'src/app',f),'utf8');return s.slice(0,s.indexOf('/* ---- in the app ---- */'))},X={};vm.createContext(X);vm.runInContext(cut('579-ai-words.js')+'\n'+cut('581-pin-ask.js')+'\nObject.assign(this,{wordsRead,wordsPartly,pinAskRead,pinAskPart});',X);
/* a change in one line */
const act=a=>a.k==='room'?`room ${a.op} ${a.name}${a.n?' '+a.n:''}${a.area?' '+a.area+'m2':''}${a.seats?' for '+a.seats:''}${a.scale?' x'+a.scale:''}${a.per?' per floor':''}${a.zone?' '+a.zone:''}${a.floor?' '+a.floor:''}`:a.k==='size'?`size ${a.size.join('x')}`:a.k==='area'?`area ${a.area}`:a.k==='toilets'?`toilets ${a.v?'yes':'no'}`:`${a.k} ${a.op}${a.n?' '+a.n:''}`;
const cmd=c=>c.do==='delete'?`delete ${c.ids.join(',')}`:c.do==='move'?`move ${c.ids.join(',')} ${c.dx} ${c.dy}`:c.do==='rotate'?`rotate ${c.id} ${c.rotation}`:c.do;
/* what the button would do, as a list; null: no button */
export function offer(c){if(!c.at){const r=X.wordsPartly(c.say);return r?r.acts.map(act):null}const pl=PINS.places[c.at],w=X.pinAskRead(c.say,pl);if(w.k!=='no')return null;const r=X.pinAskPart(c.say,pl);if(!r)return null;const g=r.opts[0].res.of;return g.k==='cmd'?g.cmds.map(cmd):X.wordsRead(g.text).acts.map(act)}
export const judge=(want,got)=>want==='none'?(got?'wrong':'right'):!got?'no button':JSON.stringify(want)===JSON.stringify(got)?'right':'wrong';
const A=process.argv.slice(2),k=(L,x)=>L.filter(r=>r.how===x).length,score=L=>Math.max(0,Math.round(100*k(L,'right')/L.length-2*k(L,'wrong')));
if(A[0]==='--self-test'){const bad=[];if(judge('none',['x'])!=='wrong')bad.push('a button where there should be none is not wrong');if(judge(['a'],['b'])!=='wrong')bad.push('another change offered is not wrong');if(judge(['a'],['a','b'])!=='wrong')bad.push('one change too many is not wrong');if(judge(['a'],null)!=='no button')bad.push('a missing button is not marked so');if(judge(['a'],['a'])!=='right'||judge('none',null)!=='right')bad.push('a right answer is not right');
  const W=J('words-cases.json').cases.filter(c=>c.want!=='pass'&&X.wordsPartly(c.say)),P=PINS.cases.filter(c=>c.want!=='no'&&offer(c));W.concat(P).forEach(c=>bad.push(`a button on a request that is read whole: "${c.say}"`));if(D.cases.length<60)bad.push('fewer than 60 cases');
  console.log(bad.length?'FAIL\n'+bad.join('\n'):'self-test passed');process.exit(bad.length?1:0)}
const L=D.cases.map(c=>{let got=null,err='';try{got=offer(c)}catch(e){err=String(e.message||e)}return{set:c.set,at:c.at||'',say:c.say,want:c.want,got,how:err?'wrong':judge(c.want,got),err}});
L.filter(r=>r.how!=='right').forEach(r=>console.log(`${r.how.padEnd(9)} ${r.at?`[${r.at}] `:''}"${r.say}"  want ${JSON.stringify(r.want)}  got ${JSON.stringify(r.got)}${r.err?'  '+r.err:''}`));
[...new Set(L.map(r=>r.set))].forEach(s=>{const M=L.filter(r=>r.set===s),b=(D.blind||{})[s]||{};console.log(`set ${s}: ${k(M,'right')} right, ${k(M,'wrong')} wrong, ${k(M,'no button')} with no button of ${M.length}${b.first?`; unseen, written ${b.date}, first score ${b.first}`:''}`)});
const N=L.filter(r=>r.want==='none'),Y=L.filter(r=>r.want!=='none');console.log(`\n${L.length} partly read requests. A button wanted (${Y.length}): ${k(Y,'right')} offer the right part, ${k(Y,'wrong')} the wrong part, ${k(Y,'no button')} none. No button wanted (${N.length}): ${k(N,'right')} have none, ${k(N,'wrong')} have one. Score ${score(L)} of 100`);
if(A[0]){fs.mkdirSync(A[0],{recursive:true});fs.writeFileSync(path.join(A[0],'part.json'),JSON.stringify(L,null,1))}
