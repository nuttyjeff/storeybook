/* Windows of the app in node, for checks of keeping work and of drawing: node-app.mjs with more of a browser round it. No browser, no AI.
     shared()        one browser's storage (localStorage, the plans' database, room left, the time)
     app(dir,shared) one window on it: E.pass(ms) moves the clock on, E.fire(event) a window event, E.press(panel, data) a press on a button, E.said()/E.conf() what was said and asked
     drawing(dir)    a window with real pointer and key events: click, dragTo, key, type; fresh() an empty plan; room, item */
import {load} from './node-app.mjs';
export const shared=()=>({LS:new Map(),DB:new Map(),quota:Infinity,now:Date.parse('2026-12-26T08:00:00Z')});
const tick=()=>new Promise(r=>setImmediate(r));
export function app(dir,sh,o={}){
  const T=[];let seq=0;
  class Req{}
  const ask=(f,ok)=>{const r=new Req();T.push({id:++seq,at:sh.now+1,f:()=>{try{r.result=f();r.onsuccess&&r.onsuccess()}catch(e){r.error=e;r.onerror&&r.onerror()}ok&&ok(r)}});return r};
  const rng={bound:(a,b)=>({a,b})};
  const db={objectStoreNames:{contains:()=>true},close(){},transaction(){const t={};let c=0,bad=null;const go=f=>{c++;return ask(f,r=>{if(r.error)bad=r.error;if(!--c){if(bad){t.error=bad;t.onerror&&t.onerror()}else t.oncomplete&&t.oncomplete()}})};
    const inr=(k,q)=>k>=q.a&&k<=q.b;t.commit=()=>{};t.abort=()=>{};
    t.objectStore=()=>({transaction:t,get:k=>go(()=>{const r=sh.DB.get(k);return r&&structuredClone(r)}),getAll:q=>go(()=>[...sh.DB.values()].filter(r=>!q||inr(r.pid,q)).map(r=>structuredClone(r))),getAllKeys:()=>go(()=>[...sh.DB.keys()]),put:v=>{const c=structuredClone(v);return go(()=>{sh.DB.set(c.pid,c)})},delete:k=>go(()=>{if(k&&typeof k==='object'){for(const p of[...sh.DB.keys()])if(inr(p,k))sh.DB.delete(p)}else sh.DB.delete(k)}),clear:()=>go(()=>sh.DB.clear())});return t}};
  const idb={open:nm=>nm==='storeybook-sku'?ask(()=>db):ask(()=>{throw new Error('none')})};
  const LS={getItem:k=>sh.LS.has(k)?sh.LS.get(k):null,setItem(k,v){v=String(v);let u=0;for(const[a,b]of sh.LS)if(a!==k)u+=a.length+b.length;if(u+k.length+v.length>sh.quota)throw new Error('QuotaExceededError');sh.LS.set(k,v)},removeItem:k=>sh.LS.delete(k),key:i=>[...sh.LS.keys()][i]??null,get length(){return sh.LS.size}};
  const listeners={};
  const env={LS,idb,rng,Req,setTimeout:(f,ms)=>{T.push({id:++seq,at:sh.now+(ms||0),f});return seq},clearTimeout:i=>{const j=T.findIndex(q=>q.id===i);if(j>=0)T.splice(j,1)},now:()=>sh.now,on:(k,f)=>{(listeners[k]=listeners[k]||[]).push(f)},ask:o};
  URL.__env=env;/* URL is handed to the vm by reference: the way in */
  const said=[];
  const E=load(dir,{search:o.search,pre:s=>`{const e=URL.__env;window.localStorage=e.LS;window.indexedDB=e.idb;window.IDBKeyRange=e.rng;window.IDBRequest=e.Req;window.setTimeout=e.setTimeout;window.clearTimeout=e.clearTimeout;Date.now=e.now;window.addEventListener=e.on;window.__L={};const q0=document.querySelector.bind(document),C={};document.querySelector=s=>{if(!C[s]){const x=q0(s);window.__L[s]={};x.addEventListener=(k,f)=>{(window.__L[s][k]=window.__L[s][k]||[]).push(f)};C[s]=x}return C[s]};document.getElementById=i=>document.querySelector('#'+i)}`+s});
  E(()=>{const n=$('#toast');window.__said=[];const t0=toast;toast=function(m){window.__said.push(String(m));return t0.apply(this,arguments)};window.__conf=[];window.confirm=m=>{window.__conf.push(m);return true}});
  E.env=env;E.sh=sh;E.on=listeners;
  E.pass=async ms=>{const end=sh.now+ms;let g=0;for(;;){for(let i=0;i<6;i++)await tick();T.sort((a,b)=>a.at-b.at||a.id-b.id);const q=T[0];if(!q||q.at>end||g++>20000)break;T.shift();sh.now=Math.max(sh.now,q.at);try{q.f()}catch(e){(E.w.__errs=E.w.__errs||[]).push('timer '+(e&&e.stack||e))}}sh.now=end};
  E.fire=(k,e)=>(listeners[k]||[]).forEach(f=>f(e));
  E.said=()=>{const L=E.w.__said.slice();E.w.__said.length=0;return L};E.conf=()=>{const L=E.w.__conf.slice();E.w.__conf.length=0;return L};
  /* a press on a control: data = its dataset, inside the panel sel */
  E.press=(sel,data,type='click',extra={})=>{const attr=k=>'data-'+k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase());const el=Object.assign({dataset:data,tagName:'BUTTON',value:'',matches:()=>false,querySelector:()=>null},extra);el.closest=q=>Object.keys(data).some(k=>q.includes('['+attr(k)))?el:null;(E.w.__L[sel][type]||[]).forEach(f=>{try{f({target:el,currentTarget:el,preventDefault(){},stopPropagation(){}})}catch(x){if(!/__stand/.test(x))(E.w.__errs=E.w.__errs||[]).push('press '+(x&&x.stack||x))}})};
  E.errs=()=>{const L=(E.w.__errs||[]).slice();E.w.__errs=[];return L.map(x=>x.slice(0,300))};
  return E}
/* node app with the plan's own pointer, key and Details listeners kept, so real handlers can be driven */
export function drawing(dir,more){const E=load(dir,{pre:s=>`var __L=[];function __reg(w){return (t,f,c)=>__L.push({w,t,f,c:c===true||!!(c&&c.capture)})}
`+s.replaceAll('svg.addEventListener(',"__reg('svg')(").replaceAll("document.addEventListener('keydown',","__reg('doc')('keydown',").replaceAll("$('#p-und').addEventListener(","__reg('und')(").replaceAll("$('#p-sel').addEventListener(","__reg('psel')(")+`
;var T=[];toast=m=>{T.push(String(m))};
function fire(w,t,e){let stop=false;const ev=Object.assign({type:t,preventDefault(){},stopPropagation(){},stopImmediatePropagation(){stop=true},pointerId:1,pointerType:'mouse',button:0,altKey:false,shiftKey:false,ctrlKey:false,metaKey:false,timeStamp:performance.now()},e);const l=__L.filter(x=>x.w===w&&x.t===t);for(const x of l.filter(x=>x.c).concat(l.filter(x=>!x.c))){x.f(ev);if(stop)break}return ev}
/* target: attrs such as {id:'..'} or {vh:0} */
function tgt(a){a=a||{};const el={dataset:a,closest(q){return Object.keys(a).some(k=>q.includes('[data-'+k+']'))?el:null},matches:()=>false,tagName:'g'};return el}
function pt(t,x,y,a,o){return fire('svg',t,Object.assign({clientX:(x-V.x)*V.k,clientY:(y-V.y)*V.k,target:tgt(a)},o))}
let __ck=0;function click(x,y,a,o){pt('pointermove',x,y,a,o);pt('pointerdown',x,y,a,Object.assign({timeStamp:(__ck+=2000)},o));pt('pointerup',x,y,a,o)}
function dragTo(x,y,X,Y,a,o){pt('pointerdown',x,y,a,Object.assign({timeStamp:(__ck+=2000)},o));for(let i=1;i<=5;i++)pt('pointermove',x+(X-x)*i/5,y+(Y-y)*i/5,a,o);pt('pointerup',X,Y,a,o)}
function key(k,o){fire('doc','keydown',Object.assign({key:k,target:{tagName:'BODY',closest:()=>null}},o))}
function type(s){[...s].forEach(c=>key(c))}
function fresh(su){P.suKeys=su!==false;newTab(blankPlan(),true);T.length=0;SU.last=null;V.k=0.05;V.x=-2000;V.y=-2000;setTool('select')}
function lib(re){return LIB.find(l=>re.test(l.name)&&l.shape!=='set')}
function room(x,y,w,h,n){const o={id:uid(),t:'room',name:n||'Room',pts:rectP(x,y,x+w,y+h),gid:null};addObjs([o],false);return o}
function item(re,x,y,r){const o=itemFromLib(lib(re),x,y,r||0);addObjs([o],false);return o}
`+(more||'')});const d=E.w.document,q0=d.querySelector,C={};d.querySelector=q=>/:not\(\[hidden\]\)/.test(q)?null:(C[q]=C[q]||q0(q));return E}
