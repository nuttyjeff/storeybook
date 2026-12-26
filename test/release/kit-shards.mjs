/* The kits (which layers each one runs) and how GitHub splits one over several machines (.github/workflows/kit.yml).
     node test/release/kit-shards.mjs quick      prints the parts as JSON for the workflow's matrix
   One machine ran every part of the Quick kit in turn. The book's WebGL checks run one at a time and their own time limits alone add up to more than two hours, so from
   20 Dec 2026 the job was stopped by its limit with no result. The book is now dealt out over as many machines as it takes for every check to use its whole limit
   and the job still to end. This file throws when a layer or a book check is in no part or in two, so a new one cannot be left out */
import {fileURLToPath} from 'node:url';
export const TIERS={
  quick:{label:'Quick',when:'after every build and on every push (about 9 min)',only:'build,load,golden,smoke,chaos,functions,sync,textfit,visual,perf,deploy',env:{SB_CHAOS_DEV:'desktop',SB_CHAOS_N:'150'}},
  standard:{label:'Standard',when:'before pushing a feature (about 26 min)',only:'build,load,golden,smoke,rules,except,users,chaos,functions,sync,textfit,detect,matrix-su,visual,perf,deploy',/* desktop and iPad only: shell on desktop 2D (SB_SETUPS), tablet-desktop for iPad + Pencil; the Full kit runs every setup */env:{MX_SU_FILES:'edit-create,tablet-desktop,shell,view3d',SB_SETUPS:'d2',SB_CHAOS_DEV:'desktop,ipad',SB_CHAOS_N:'250'}},
  full:{label:'Full',when:'before a release (about 60 min)',only:'build,load,golden,smoke,rules,except,users,chaos,functions,sync,textfit,matrix,matrix-su,detect,visual,perf,deploy',env:{SB_CHAOS_DEV:'desktop,ipad,iphone',SB_CHAOS_N:'400'}}};
  /* Safari's engine (WebKit), on GitHub: the layers that drive the app with the mouse, keyboard and plain touch. Screenshots and speed are left out (their baselines come from Chromium) */
TIERS.safari={label:'Safari engine',when:'on every push, in WebKit (about 10 min)',only:'build,load,golden,smoke,chaos,functions,sync,textfit,deploy',env:{SB_ENGINE:'webkit',SB_CHAOS_DEV:'desktop',SB_CHAOS_N:'150'}};
/* the book's checks get this many times their limit on GitHub, as in gate.yml (owner's decision, 19 Dec 2026); a part of the book holds at most ROOM minutes of limits, inside the job's 120 */
export const SLOW=3,ROOM=105;
/* the device checks, split as gate.yml splits them */
const MATRIX=[['phone-3d-data','phone2d,view3d,data'],['tablet-views','tablet-desktop,views-building'],['objects-edit','objects,edit-create'],['shell','shell'],['robust','robust']],
  LY=['^(se|13mini|w320)$','^(15pm|px7|s8|13)$','^(ipmini|ip7|ipp11|ipp13)$','^(split678|split981|d1440|d1920|lap1280)$','^(?!(se|13mini|w320|15pm|px7|s8|13|ipmini|ip7|ipp11|ipp13|split678|split981|d1440|d1920|lap1280)$).*'],
  SU=[['sketchup-keys-a','edit-create,tablet-desktop,shell,view3d'],['sketchup-keys-b','views-building,data,objects,robust']];
/* Safari's engine over three machines: the book, every other feature, and the rest */
export function safariParts(){const all=TIERS.safari.only.split(','),out=[{name:'book',only:'build,smoke',check:'book',skip:''},{name:'features',only:'build,load,golden,smoke',check:'',skip:'book'},{name:'functions',only:'build,functions,sync,chaos,textfit,deploy',check:'',skip:''}];
  const got=new Set(out.flatMap(p=>p.only.split(','))),lost=all.filter(l=>!got.has(l));if(lost.length)throw new Error('in no Safari part: '+lost.join(', '));return out}
export function shards(tier,book){const T=TIERS[tier];if(!T||tier==='safari')throw new Error('no such kit to split: '+tier);const all=T.only.split(','),out=[],used=new Set(['build']);
  const add=(name,layers,x={})=>{const l=layers.filter(q=>all.includes(q));if(!l.length)return;l.forEach(q=>used.add(q));out.push({name,only:['build',...l].join(','),check:'',files:'',dev:'',skip:'',slow:'',noretry:'',...x})};
  add('core',['load','golden','smoke','textfit','detect','visual','perf','deploy'],{skip:'book'});add('functions-chaos',['functions','sync','chaos']);add('rules-users',['rules','except','users']);
  if(all.includes('matrix')){MATRIX.forEach(([n,f])=>add(n,['matrix'],{files:f}));LY.forEach((d,i)=>add('layout-'+(i+1),['matrix'],{files:'layout',dev:d}))}
  if(all.includes('matrix-su'))for(const [n,f] of T.env.MX_SU_FILES?[['sketchup-keys',T.env.MX_SU_FILES]]:SU)add(n,['matrix-su'],{files:f});
  /* the book: the longest first, each into the part with the most room */
  const B=book.map(c=>({ids:[c.id,...(c.also||[])],min:(c.timeout||90000)*SLOW/6e4})).sort((a,b)=>b.min-a.min),P=[];
  for(const c of B){if(c.min>ROOM)throw new Error(`${c.ids[0]} alone may take ${c.min} min, over a part's ${ROOM}`);let p=P.filter(p=>p.min+c.min<=ROOM).sort((a,b)=>a.min-b.min)[0];if(!p||P.length<Math.ceil(B.reduce((a,x)=>a+x.min,0)/ROOM)&&p.min)P.push(p={ids:[],min:0});p.ids.push(...c.ids);p.min+=c.min}
  P.forEach((p,i)=>out.push({name:'book-'+(i+1),only:'build,smoke',check:'^('+p.ids.join('|')+')$',files:'',dev:'',skip:'',slow:String(SLOW),noretry:'1'}));
  const lost=all.filter(l=>!used.has(l));if(lost.length)throw new Error('in no part: '+lost.join(', '));
  for(const id of book.flatMap(c=>[c.id,...(c.also||[])])){if(!/book/.test(id))throw new Error(`${id} would also run in core: a check in smoke/landing.mjs has "book" in its id`);const n=out.filter(s=>s.check&&new RegExp(s.check).test(id)).length;if(n!==1)throw new Error(`${id} is in ${n} parts`)}
  return out}
if(process.argv[1]===fileURLToPath(import.meta.url)){if(process.argv[2]==='safari'){console.log(JSON.stringify(safariParts()));process.exit(0)}const {checks}=await import('./checks/smoke/landing.mjs');console.log(JSON.stringify(shards(process.argv[2]||'quick',checks)));process.exit(0)}
