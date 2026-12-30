/* Who comes to an "after" door of a part (src/parts.js) without having waited for the part. Such a door throws in the first seconds of a page, and on a computer that builds and tests the app it never does, so it is read off
   the code: from the door back through whatever uses it, up to a listener or a line that runs as the page starts. A way ends well where something waits: a door that waits itself (ask, wait, quiet), a part that names the
   other in its needs, or code that says partRun, partWait, partGet, partLate or partHere with the part's name.
     node test/tools/parts-ways.mjs plan   the ways to the planner that do not wait: none is right (check "ways" in parts-app.mjs)
     node test/tools/parts-ways.mjs        all parts. The 3D and the drawings wait in ways of their own (ensureThree, a scene that is there), which this cannot read, so many of theirs are no fault */
import path from 'path';import {createRequire} from 'module';import {fileURLToPath} from 'url';import {load} from './node-app.mjs';
const R=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),X=s=>s.replace(/\$/g,'\\$&');
export function ways(only=null,dir=R){const P=createRequire(dir+'/build.js')('./src/parts.js').withHooks(),A=load(dir,{parts:{come:false}}).w.__all(),out=[],needs=id=>(P[id].needs||[]).flatMap(x=>[x,...needs(x)]);
  /* a statement that wraps several functions is read function by function */
  const N=[];A.forEach(s=>{const w=[...(s.tied||s.wraps)],b={f:s.file,part:s.part};if(s.names.length)return N.push({...b,n:s.names,r:[...s.refs],t:s.text});if(!w.length){if(!s.still)N.push({...b,n:[],r:[...s.refs],t:s.text});return}
    const at=w.map(n=>[n,s.text.search(new RegExp('(?<![\\w$.])'+X(n)+'\\s*=(?!=)'))]).filter(q=>q[1]>=0).sort((p,q)=>p[1]-q[1]);at.forEach(([n,i],k)=>{const t=s.text.slice(i,k+1<at.length?at[k+1][1]:undefined),head=s.text.slice(0,at[0][1]);N.push({...b,n:[n],t,r:[...s.refs].filter(x=>x!==n&&(new RegExp('(?<![\\w$.])'+X(x)+'(?![\\w$])').test(t+(w.includes(x)?'':head))))})})});
  const use=new Map();N.forEach(v=>v.r.forEach(x=>{if(!use.has(x))use.set(x,[]);use.get(x).push(v)}));const door=new Map(Object.values(P).flatMap(p=>Object.entries(p.doors||{})));
  for(const id of only?[only]:Object.keys(P)){const ok=v=>v.part&&(v.part===id||needs(v.part).includes(id))||new RegExp(`part(?:Run|Wait|Get|Late|Here)\\(\\s*["']${id}["']`).test(v.t),late=new Set(N.filter(v=>new RegExp(`partLate\\(\\s*["']${id}["']`).test(v.t)).flatMap(v=>v.n));
    const from=new Map(Object.entries(P[id].doors||{}).filter(q=>q[1]==='after').map(q=>[q[0],null])),q=[...from.keys()],say=n=>{const L=[];for(;n!=null;n=from.get(n))L.push(n);return L.join(' > ')};
    for(let k=0;k<q.length;k++)for(const v of use.get(q[k])||[]){if(ok(v))continue;if(!v.n.length){out.push({id,way:say(q[k]),file:v.f,text:v.t.slice(0,80).replace(/\s+/g,' ')});continue}for(const n of v.n)if(!from.has(n)&&!late.has(n)&&!(door.has(n)&&door.get(n)!=='after')){from.set(n,q[k]);q.push(n)}}}
  return out}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){const L=ways(process.argv[2]),seen=new Set();L.sort((a,b)=>a.way.length-b.way.length).forEach(w=>{if(seen.has(w.id+w.way))return;seen.add(w.id+w.way);console.log(`${w.id}: ${w.way}   <= ${w.file}: ${w.text}`)});console.log(`${seen.size} ways that do not wait`);process.exit(L.length?1:0)}
