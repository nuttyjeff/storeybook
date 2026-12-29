/* ================= utilities ================= */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
/* set only while the AI Connector works a change out on a copy (583-ai-connector-guard.js): it stops a command that would never end */let idGuard=null;
const uid=()=>{if(idGuard)idGuard();return mkId()},mkId=()=>Math.random().toString(36).slice(2,10);
const clone=o=>JSON.parse(JSON.stringify(o));
/* the release gate opens the app with #osp-debug (StoreyBook keys) or #osp-debug-su (SketchUp keys); either way no welcome card or tutorial offer pops up */
const TESTHOOK=/-debug(-su)?$/.test(location.hash);
/* pointer capture can fail when the finger or pen has already lifted (a slow frame on an iPad, say); the gesture simply goes on without it */
const capPtr=(el,id)=>{try{el.setPointerCapture(id)}catch(e){}};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=(v,d)=>{const n=parseFloat(v);return isFinite(n)?n:(d===undefined?0:d)};
const r1=v=>Math.round(v);
/* one formatter kept: toLocaleString makes a new one each time, a tenth of the work of an AI's change on forty storeys */const FMT_N=new Intl.NumberFormat('en-SG'),fmt=v=>FMT_N.format(Math.round(v));
const store={off:false,get(k){try{return store.text(localStorage.getItem(k))}catch(e){return null}},set(k,v){if(store.off)return false;try{localStorage.setItem(k,v);return true}catch(e){/* no room for a plan as it is: with what is alike written once (012-store-pack.js) */if(!/^osk-tab-/.test(k))return false;try{const p=packText(v);if(!p)return false;localStorage.setItem(k,p);packKeep(p,v);return true}catch(e2){return false}}},/* a text from storage as it was stored */text:v=>typeof v==='string'&&v[0]==='\u0001'?packKeep(v):v,del(k){try{localStorage.removeItem(k)}catch(e){}}};
/* 5.0.0 keeps its own copy of everything in this browser (osk- keys and the storeybook-sku database) so it could be tried beside 4.6.
   The first time it opens, it brings 4.6's tabs, settings, library and clipboard across (Jeff, 26 Nov 2026): anything 5.0.0 already has
   under the same name is kept, 4.6's tabs are added to any already open, and 4.6's own copy is left exactly as it was. My plans follow in PLANS.
   On every later start it looks again (Jeff, 26 Nov 2026), so work done in a 4.6 window left open during the update is not lost:
   a plan changed in 4.6 replaces this copy if it was not edited here, and comes in as a tab of its own if it was. */
const OSP_MOVED={tabs:0,keys:0,missed:0,plans:0,later:0,both:0};
(()=>{let ks=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith('osp-'))ks.push(k)}}catch(e){return}if(!ks.length)return;
  const first=!store.get('osk-from-osp'),fp=t=>{let h=0;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;return t.length+':'+h};
  let seen={};try{seen=JSON.parse(store.get('osk-from-osp-seen')||'{}')||{}}catch(e){}
  let idx=null;try{idx=JSON.parse(store.get('osp-tabs')||'null')}catch(e){}
  if(first)ks.forEach(k=>{if(k==='osp-tabs'||k.startsWith('osp-tab-'))return;const k2='osk-'+k.slice(4);if(store.get(k2)==null){if(store.set(k2,store.get(k)))OSP_MOVED.keys++;else OSP_MOVED.missed++}});
  if(idx&&Array.isArray(idx.ids)){let mine=null;try{mine=JSON.parse(store.get('osk-tabs')||'null')}catch(e){}const ids=mine&&Array.isArray(mine.ids)?mine.ids.slice():[];let changed=false;
    idx.ids.forEach(id=>{const txt=store.get('osp-tab-'+id);if(!txt)return;const f=fp(txt),sn=seen[id];if(sn&&sn.o===f)return;/* nothing new in 4.6 since last look */
      const kt=store.get('osk-tab-'+id);
      if(!sn&&kt!=null){/* this browser already has a plan under that tab: it stays; later 4.6 changes come in beside it */seen[id]={o:f,e:1};return}
      if(kt==null||!sn||!sn.e){/* new in 4.6, closed here, or not edited here since it came across: 4.6's copy is the latest */
        if(!store.set('osk-tab-'+id,txt)){OSP_MOVED.missed++;return}if(!ids.includes(id))ids.push(id);changed=true;if(first||!sn)OSP_MOVED.tabs++;else OSP_MOVED.later++;seen[id]={o:f}}
      else{/* changed in both: 4.6's version comes in as a tab of its own, so neither is lost */
        let p=null;try{p=JSON.parse(txt)}catch(e){}if(!p){seen[id]={o:f,e:1};return}const nid='osp'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
        p.name=(p.name||'Untitled plan')+' (from 4.6)';p.pid=nid;if(!store.set('osk-tab-'+nid,JSON.stringify(p))){OSP_MOVED.missed++;return}ids.push(nid);changed=true;OSP_MOVED.both++;seen[id]={o:f,e:1}}});
    if(changed)store.set('osk-tabs',JSON.stringify({ids,active:mine&&mine.active||idx.active}))}
  store.set('osk-from-osp-seen',JSON.stringify(seen));if(first)store.set('osk-from-osp',new Date().toISOString())})();
/* a change made here to a plan that came from 4.6 is remembered, so a later change in 4.6 to the same plan comes in beside it, not over it */
let OSP_SEEN=null;function ospEdited(id){try{if(!OSP_SEEN)OSP_SEEN=JSON.parse(store.get('osk-from-osp-seen')||'{}')||{};const sn=OSP_SEEN[id];if(sn&&!sn.e){sn.e=1;store.set('osk-from-osp-seen',JSON.stringify(OSP_SEEN))}}catch(e){}}
const isMac=/Mac|iPhone|iPad/.test(navigator.platform||'');

