/* 6.1.1, faults mended in the assistant, found on 31 Dec 2026: the parts that need no browser. Each case fails on d5a5e12. No AI, no network.
     node test/tools/fix611b-link-suite.mjs [folder of another copy of the app]
   A case is [id, name, function run in the app's own scope]: it gives {ok, d}. The parts with a browser are in test/release/checks/smoke/fix611b-link.mjs */
import path from 'path';import {fileURLToPath} from 'url';import {load} from './node-app.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
export const LIST=[
['reply-text','the reply of an AI is always text: a number, a list, an object with text in it, or nothing at all',()=>{const R=[42,['one',{text:'two'}],{text:'hi'},{a:1},'as it is'].map(v=>aiParse(JSON.stringify({reply:v,commands:[]})).reply);return{ok:JSON.stringify(R)==='["42","one\\ntwo","hi","","as it is"]',d:JSON.stringify(R)}}],
['cut-told','an answer cut short is known as cut, and a whole one is not',()=>{const t=JSON.stringify({reply:'Five rooms.',commands:[1,2,3].map(i=>({do:'room',name:'S'+i,x:0,y:0,w:4000,h:3000}))}),a=aiParse(t.slice(0,130)),b=aiParse(t),s=typeof aiCutSay==='function'?[aiCutSay(1),aiCutSay(3),aiCutSay(0)]:[];return{ok:a.cut===true&&!b.cut&&/1 change\./.test(s[0])&&/3 changes\./.test(s[1])&&!/drawn/.test(s[2]),d:JSON.stringify([a,b.cut,s])}}],
['options-asked','options for an office of 100 people count the desks against the 97 asked for in the open office, and not against three times as many',()=>{newTab(blankPlan(),true);const st=interviewStart('An office for 100 people',interviewFactsNow());st.judge=true;const f=optForms(st).forms.find(q=>q.k==='step'),it=optWork(st,f);let r;do r=it.next();while(!r.done);const F=r.value.F;return{ok:F.want===97&&F.have>=97,d:JSON.stringify([F.want,F.have,F.gfa])}}]
];
export function cases(dir){const out=[];let E;try{E=load(dir||ROOT);E.w.confirm=()=>true;E.w.prompt=()=>null}catch(e){return[{id:'load',name:'the app loads in node',ok:false,d:String(e&&e.stack||e).slice(0,300)}]}
  for(const[id,name,f]of LIST){let r;try{r=E(f)}catch(e){r={ok:false,d:String(e&&e.message||e)}}out.push({id,name,ok:!!r.ok,d:String(r.d||'').slice(0,400)})}return out}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){const L=cases(process.argv[2]);L.forEach(c=>console.log((c.ok?'ok   ':'FAIL ')+c.id+'  '+c.name+'\n       '+c.d));console.log(L.filter(c=>c.ok).length+' of '+L.length);process.exit(0)}
