/* Corners that line up (owner, 25 Dec 2026: "the radiuses here don't match or line up. fit stuff like this all around the app pls"). No AI, no cost.
     node test/tools/corners.mjs [out dir for pictures] [--dev desk,phone,ipad] [--only dock,tabs]
   The rule: a filled or outlined shape in the corner of a rounded shape stands as far in at the side as at the top or bottom, and its corner is the outer
   corner less that gap, so the band between the two is as wide round the corner as beside it. A pill whose half height is that much is still a pill.
   What it looks for on every screen, one line for each different case:
     gap     the shape is nearer to one side than to the other
     corner  the band gets wider or narrower round the corner: its corner is not the outer one less the gap
     poke    a square strip that stands out of the round corner of what it is in
     mixed   neighbours in one row, of one height, with different corners
   A shape that is filled only when pointed at, pressed or chosen counts as if it were (marked "when pointed at"). Not looked at: a row half way through a list that
   scrolls, and drawings. The band is judged where the gap is at most NEAR; further in than that the eye sees two separate shapes and only the gaps are judged. */
import path from 'path';import fs from 'fs';import {fileURLToPath} from 'url';import {browser,devFile,devices} from '../release/lib.mjs';
export const NEAR=12;
/* runs in the page */
export const LOOK=NEAR=>{const num=v=>parseFloat(v)||0,out=[];
  const alpha=c=>{if(!c||c==='transparent')return 0;const m=c.match(/\/\s*([\d.]+)(%?)\)/)||c.match(/^rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)()\)/);return m?(m[2]?m[1]/100:+m[1]):1};
  const box=new Map(),B=e=>{let r=box.get(e);if(!r)box.set(e,r=e.getBoundingClientRect());return r},cs=new Map(),C=e=>{let c=cs.get(e);if(!c)cs.set(e,c=getComputedStyle(e));return c};
  /* the rules that fill a thing when it is pointed at, pressed or chosen, without that word */
  const lit=[];const walk=L=>{for(const r of L){if(r.media&&!matchMedia(r.media.mediaText).matches)continue;if(r.cssRules&&!r.selectorText){walk(r.cssRules);continue}if(!r.selectorText||!(r.style.background||r.style.backgroundColor||/inset/.test(r.style.boxShadow))||/^(none|transparent)/.test(r.style.background||r.style.backgroundColor||''))continue;for(const s of r.selectorText.split(/,(?![^(]*\))/))if(/:hover|:active|\.on\b|\.cur\b|\[aria-(pressed|expanded|selected|checked)="?true"?\]/.test(s)&&!/::/.test(s)&&!/:not\([^)]*:hover/.test(s))lit.push(s.replace(/:not\(\.on\)|:hover|:active(:enabled)?|\.on\b|\.cur\b|\[aria-(pressed|expanded|selected|checked)="?true"?\]/g,'').trim()||'*')}};
  for(const s of document.styleSheets)try{walk(s.cssRules)}catch(e){}
  const LIT=[...new Set(lit)].filter(s=>{try{document.body.matches(s);return !/[>+~\s]$/.test(s)&&s!=='*'}catch(e){return false}}).join(',');
  const under=e=>{for(let a=e.parentElement;a;a=a.parentElement)if(alpha(C(a).backgroundColor)>.9)return C(a).backgroundColor;return''};
  const kind=new Map(),shape=e=>{let k=kind.get(e);if(k!=null)return k;const c=C(e),bd=['Top','Right','Bottom','Left'].filter(s=>num(c['border'+s+'Width'])>0&&c['border'+s+'Style']!=='none'&&alpha(c['border'+s+'Color'])>.02).length>=3,bg=alpha(c.backgroundColor)>.02||/gradient/.test(c.backgroundImage);
    k=bd||c.boxShadow!=='none'&&/(^|\s|\))0px 0px 0px [1-9]/.test(c.boxShadow)||bg&&(/gradient/.test(c.backgroundImage)||c.backgroundColor!==under(e))||e.matches('.keys-card')?1:LIT&&e.matches(LIT)?2:0;if(e.matches('input[type=range],input[type=checkbox],input[type=radio],option'))k=0;kind.set(e,k);return k};
  const rad=(e,k)=>{const r=B(e),v=C(e)[{tl:'borderTopLeftRadius',tr:'borderTopRightRadius',bl:'borderBottomLeftRadius',br:'borderBottomRightRadius'}[k]].split(' ')[0],h=Math.min(r.width,r.height)/2;return Math.min(/%/.test(v)?num(v)/100*r.width:num(v),h)};
  const seen=e=>{const c=C(e);if(c.visibility!=='visible'||+c.opacity<.05)return false;const r=B(e);return r.width>=12&&r.height>=12&&r.right>0&&r.bottom>0&&r.left<innerWidth&&r.top<innerHeight};
  const all=[...document.querySelectorAll('body *')].filter(e=>!e.closest('svg,#plan,#v3,canvas,#cctv-pov')&&seen(e)&&shape(e));
  /* cut by something that scrolls or clips, or could be scrolled further that way */
  const cut=(e,a,k)=>{const r=B(e),top=k[0]==='t',left=k[1]==='l';for(let p=e.parentElement;p;p=p.parentElement){const c=C(p);if(c.overflowX!=='visible'||c.overflowY!=='visible'){const q=B(p);if((top?r.top<q.top-1:r.bottom>q.bottom+1)||(left?r.left<q.left-1:r.right>q.right+1))return true;
      if(p.scrollHeight>p.clientHeight+1&&/(auto|scroll)/.test(c.overflowY)&&!(C(e).position==='sticky')&&(top?p.scrollTop>1:p.scrollTop+p.clientHeight<p.scrollHeight-1)&&!e.closest('[data-stick]'))return true;if(p.scrollWidth>p.clientWidth+1&&/(auto|scroll)/.test(c.overflowX)&&(left?p.scrollLeft>1:p.scrollLeft+p.clientWidth<p.scrollWidth-1))return true}if(p===a)break}return false};
  const clips=(e,a)=>{for(let p=e.parentElement;p;p=p.parentElement){if(C(p).overflowX!=='visible'&&rad(p,'tl')>0||C(p).overflowY!=='visible'&&rad(p,'tl')>0)return true;if(p===a)return false}return false};
  const nm=e=>{const id=e.id&&!/\d{3}/.test(e.id)?'#'+e.id:'',cl=typeof e.className==='string'?e.className.trim().split(/\s+/).filter(x=>x&&!/^(on|cur|sel|ic|wstrip)$/.test(x)).slice(0,2).map(x=>'.'+x).join(''):'';return id||cl&&(cl+(e.tagName==='INPUT'?' input':''))||(e.parentElement&&e.parentElement!==document.body?nm(e.parentElement)+'>':'')+e.tagName.toLowerCase()};
  const word=e=>(e.getAttribute('aria-label')||(e.tagName==='SELECT'?e.selectedOptions[0]&&e.selectedOptions[0].text:e.textContent)||e.title||e.placeholder||'').trim().replace(/\s+/g,' ').slice(0,22);
  const d1=x=>Math.round(x*10)/10,put=(k,e,a,o)=>{const r=B(e),q=B(a);out.push({kind:k,el:nm(e),in:nm(a),say:word(e),lit:kind.get(e)===2,box:[r.left,r.top,r.width,r.height].map(Math.round),outer:[q.left,q.top,q.width,q.height].map(Math.round),...o})};
  const dist=(e,q,k)=>{const r=B(e);return[k[1]==='l'?r.left-q.left:q.right-r.right,k[0]==='t'?r.top-q.top:q.bottom-r.bottom]};
  const kids=new Map();
  for(const e of all)for(const k of['tl','tr','bl','br']){/* the round shape it stands in the corner of */let a=e.parentElement;while(a&&a!==document.body&&!(shape(a)===1&&rad(a,k)>=4&&seen(a)))a=a.parentElement;if(!a||a===document.body||!all.includes(a))continue;const key=a;if(!kids.has(key))kids.set(key,[]);kids.get(key).push([e,k])}
  for(const [a,L] of kids){const q=B(a);for(const k of['tl','tr','bl','br']){const R=rad(a,k),near=L.filter(x=>x[1]===k).map(x=>x[0]),D=near.map(e=>dist(e,q,k));near.forEach((e,i)=>{const [dx,dy]=D[i],lim=Math.max(R+2,16);if(dx<-1.5||dy<-1.5||dx>lim||dy>lim||cut(e,a,k))return;
      /* only the shape nearest to the corner */if(near.some((f,j)=>j!==i&&!f.contains(e)&&!e.contains(f)&&D[j][0]<=dx+.5&&D[j][1]<=dy+.5&&(D[j][0]<dx-.5||D[j][1]<dy-.5)))return;
      const r=rad(e,k),g=(dx+dy)/2,off=Math.abs(dx-dy),t={at:k,gap:[d1(dx),d1(dy)],R:d1(R),r:d1(r),want:d1(Math.max(0,R-Math.min(dx,dy)))};
      if(Math.min(dx,dy)<.6&&r<1){if(!clips(e,a)&&off<1&&R>2)put('poke',e,a,t);return}
      if(off>Math.max(1.5,.12*Math.max(dx,dy)))return put('gap',e,a,t);
      const band=.4142*(g+r-R);if(g<=NEAR&&Math.abs(band)>Math.max(1,.17*g))put('corner',e,a,{...t,band:d1(g+band)})})}}
  /* neighbours in a row */
  for(const e of all){const p=e.parentElement,i=[...p.children].indexOf(e);let f=p.children[i+1];while(f&&!B(f).width)f=f.nextElementSibling;if(!f||!all.includes(f)||shape(e)!==1||shape(f)!==1)continue;const r=B(e),s=B(f);if(s.left-r.right<-1||s.left-r.right>12||Math.abs(r.top-s.top)>1||Math.abs(r.height-s.height)>1||r.height<20||r.height>60)continue;const x=rad(e,'tr'),y=rad(f,'tl');if(Math.abs(x-y)>3)put('mixed',f,e,{at:'row',R:d1(x),r:d1(y),gap:[d1(s.left-r.right),0]})}
  return out};
const w=(pg,ms)=>pg.waitForTimeout(ms),ck=async(pg,s,ms=250)=>{const ok=await pg.evaluate(s=>{const L=[...document.querySelectorAll(s)],e=L.find(x=>x.getClientRects().length)||L[0];if(!e)return false;e.click();return true},s);if(!ok)throw new Error('no '+s);await w(pg,ms)};
const tab=t=>async(pg,ph)=>{if(ph)await ck(pg,'#mbar [data-m=insp]');await ck(pg,'#tab-'+t,350)},menu=id=>async pg=>ck(pg,'#'+id,450);
const sel=f=>async(pg,ph)=>{await pg.evaluate(f=>{const o=window.__osp;o.setSel([o.S().objs.find(new Function('q','return '+f)).id])},f);if(ph)await ck(pg,'#mbar [data-m=insp]');await ck(pg,'#tab-sel',300)};
const ai=async pg=>{if(await pg.evaluate(()=>document.querySelector('#ai-panel').hidden))await ck(pg,'#b-ai',400)};
/* every screen looked at: its name, how to get there, and what else it needs. quick: the ones the smoke check takes */
export const SCREENS=[
  ['start',async()=>{},{quick:1}],['library',async(pg,ph)=>{if(ph)await ck(pg,'#mbar [data-m=lib]')},{quick:1}],
  ['sel-item',sel("q.t==='item'"),{quick:1}],['sel-room',sel("q.t==='room'"),{quick:1}],['sel-two',async(pg,ph)=>{await pg.evaluate(()=>{const o=window.__osp;o.setSel(o.S().objs.filter(q=>q.t==='item').slice(0,3).map(q=>q.id))});if(ph)await ck(pg,'#mbar [data-m=insp]')}],
  ['tab-floors',tab('bld'),{quick:1}],['tab-checks',tab('fire'),{quick:1}],['tab-schedule',tab('sch')],['tab-review',tab('notes'),{quick:1}],['tab-underlay',async(pg,ph)=>{await ck(pg,'#m-undp');if(ph)await pg.evaluate(()=>{const e=document.querySelector('#d-insp');if(e.hidden)document.querySelector('#mbar [data-m=insp]').click()});await w(pg,200)}],
  ['menu',menu('b-more'),{quick:1}],['settings',menu('b-set'),{quick:1}],['floor-menu',menu('b-floor'),{quick:1}],['tags',menu('t-layers'),{quick:1}],['shape',menu('t-shape')],['save',menu('b-save')],['right-click',async pg=>{await pg.evaluate(()=>{const o=window.__osp,q=o.S().objs.find(q=>q.t==='item');o.setSel([q.id]);const r=document.querySelector('#plan').getBoundingClientRect();document.querySelector('#plan').dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:r.left+(q.x-o.V.x)*o.V.k,clientY:r.top+(q.y-o.V.y)*o.V.k,button:2}))});await w(pg,250)},{desk:1}],
  ['find',async pg=>{await pg.evaluate(()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'k',ctrlKey:true,bubbles:true})));await w(pg,250);await pg.evaluate(()=>{const i=document.querySelector('#cmdk-in');i.value='door';i.dispatchEvent(new Event('input',{bubbles:true}))});await w(pg,200)},{quick:1}],
  ['draw-sheet',async pg=>ck(pg,'#mbar [data-m=draw]'),{phone:1,quick:1}],['more-sheet',async pg=>ck(pg,'#mbar [data-m=more]'),{phone:1,quick:1}],
  ['keys',menu('m-keys')],['guide',menu('m-guide')],['plans',menu('m-plans')],['snaps',menu('m-snaps')],['templates',async pg=>{await pg.evaluate(()=>{const b=document.querySelector('.lib-tpl');if(b)b.click()});await w(pg,250)}],['welcome',async pg=>{await pg.evaluate(()=>window.__osp.suSheet(true));await w(pg,250)}],['tutorial',async pg=>{await pg.evaluate(()=>window.__osp.tutStart(0));await w(pg,500)}],
  ['toast',async pg=>{await pg.evaluate(()=>window.__osp.toast('Kept. One Undo takes it back'));await w(pg,150)}],['new-plan',async pg=>{await ck(pg,'#m-new',500)}],
  ['ai',ai,{quick:1}],['ai-plus',async pg=>{await ai(pg);await ck(pg,'#nc-plus')},{quick:1}],['ai-who',async pg=>{await ai(pg);await ck(pg,'#nc-who')},{quick:1}],['ai-more',async pg=>{await ai(pg);await pg.evaluate(()=>{const b=[...document.querySelectorAll('.nc .ai-head button')].find(b=>/menu|more/i.test(b.id+b.getAttribute('aria-label')));b.click()});await w(pg,250)}],
  ['ai-ask',async pg=>{await pg.evaluate(()=>{const o=window.__osp;o.newTab(o.blankPlan(),true)});await ai(pg);await pg.fill('#ai-in','Design a 3-storey office for 60 people');await ck(pg,'#ai-send',900)},{quick:1}],['ai-brief',async pg=>{for(let i=0;i<9;i++)if(!await pg.evaluate(()=>{const b=document.querySelector('#iv-card [data-iv=judge],#iv-card [data-iv=next]');if(b)b.click();return!!b}))break;else await w(pg,150);await w(pg,300)},{on:1}],
  ['ai-waiting',async pg=>{await pg.evaluate(()=>document.querySelector('#iv-card [data-iv=design]').click());await pg.waitForFunction(()=>!!window.__osp.AI().pending,null,{timeout:60000});await w(pg,500)},{on:1}],['ai-kept',async pg=>{await ck(pg,'#ai-bar [data-ai=accept],#ai-pend [data-aip=accept],#ai-wstrip [data-ws=accept]',700)},{on:1}],
  ['ai-linked',async pg=>{await ai(pg);await ck(pg,'#nc-who');await ck(pg,'#ai-tabs [data-aictab]',600)}],
  ['programme',async pg=>{await ai(pg);await ck(pg,'#ai-panel [data-ai=prog]',400)}],['team',menu('m-team')],
  ['3d',async pg=>{await ck(pg,'#v3d');await pg.waitForFunction(()=>window.__osp.T3()&&window.__osp.T3().renderer,null,{timeout:30000});await w(pg,600)},{gl:1,quick:1}],['sun',async pg=>{await ck(pg,'#v3-sun',400)},{gl:1,on:1}],['building',async pg=>{await ck(pg,'#v3-sun',200);await ck(pg,'#vbld',1200)},{gl:1,on:1}],
];
/* everything closed again, whatever was open */
const RESET=()=>{document.querySelectorAll('.keys-modal,.pop,.psheet,#cmdk,#toast,#tut,.pstrip,.paintstrip,#su-modal,#tut-cta').forEach(e=>{if(e.id==='ai-panel'){if(!e.hidden){const b=document.querySelector('#ai-panel [data-ai=close],#ai-panel .ai-head [aria-label*=lose]');b?b.click():e.hidden=true}}else e.hidden=true});const o=window.__osp;try{o.tutExit&&o.tutExit()}catch(e){}if(!document.querySelector('#v3').hidden)document.querySelector('#v2d').click();o.setSel([]);if(document.body.clientWidth<=820)['d-lib','d-insp'].forEach(i=>document.getElementById(i).hidden=true);document.querySelector('#tab-sel').click()};
export const DEV={desk:{viewport:{width:1440,height:900}},lap:{viewport:{width:1024,height:768}},phone:{...devices['iPhone 13']},ipad:{...devices['iPad Pro 11']}};
export async function measure(b,{devs=['desk','phone','ipad'],quick=false,only=null,theme='light',shots=null,url=devFile().replace(/(\.html)(\?[^#]*)?#/,'$1?aiconnector=1#'),log=()=>{}}={}){const cases=new Map(),lost=[];
  await Promise.all(devs.map(async dv=>{const ctx=await b.newContext({...DEV[dv],deviceScaleFactor:dv==='desk'?2:DEV[dv].deviceScaleFactor,colorScheme:theme}),pg=await ctx.newPage(),ph=dv==='phone';await pg.goto(url);await pg.waitForFunction(()=>window.__osp&&window.__osp.S,null,{timeout:20000});await pg.evaluate(()=>{document.querySelector('#m-sample').click()});await w(pg,500);
    for(const [n,go,o={}] of SCREENS){if(quick&&!o.quick||only&&!only.includes(n)||o.phone&&!ph||o.desk&&dv!=='desk')continue;try{if(!o.on){await pg.evaluate(RESET);await w(pg,120)}await go(pg,ph)}catch(e){lost.push(dv+' '+n+': '+String(e.message).split('\n')[0].slice(0,120));continue}
      if(shots){fs.mkdirSync(shots,{recursive:true});await pg.screenshot({path:path.join(shots,`${dv}-${theme}-${n}.png`)})}
      for(const x of await pg.evaluate(LOOK,NEAR)){const key=[x.kind,x.el,x.in,x.at==='row'?'':x.at[0]].join(' ');const c=cases.get(key);if(c)c.on.add(dv+' '+n);else cases.set(key,{...x,on:new Set([dv+' '+n])})}log(dv+' '+n)}
    await ctx.close()}));
  return{cases:[...cases.values()].map(c=>({...c,on:[...c.on]})),lost}}
export const line=c=>`${c.kind.padEnd(6)} ${c.el}${c.say?` "${c.say}"`:''}${c.lit?' (when pointed at)':''} in ${c.in}: ${c.at==='row'?`corner ${c.r} beside ${c.R}`:`${c.at} gap ${c.gap.join('/')}, outer ${c.R}, inner ${c.r}, should be ${c.want}`} [${c.on.length}: ${c.on.slice(0,3).join(', ')}]`;
if(process.argv[1]===fileURLToPath(import.meta.url)){const A=process.argv.slice(2),opt=n=>{const i=A.indexOf('--'+n);return i<0?null:A.splice(i,2)[1].split(',')},devs=opt('dev')||undefined,only=opt('only'),th=opt('theme'),quick=A.includes('--quick'),b=await browser(),t0=Date.now();
  const R=await measure(b,{devs,only,quick,theme:th?th[0]:'light',shots:A.find(x=>!x.startsWith('--'))||null});await b.close();console.log(R.cases.map(line).sort().join('\n'));console.log(`${R.cases.length} cases in ${Math.round((Date.now()-t0)/1000)} s`+(R.lost.length?'\nnot reached:\n'+R.lost.join('\n'):''));process.exit(0)}
