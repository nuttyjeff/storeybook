/* smoke checks: several blocks on one site (483-site-*.js). Each gets its own fresh page (see the folder runner in ../smoke.mjs) */
import {ev} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);const safe=fn=>async(pg,H)=>{const d={};try{return{pass:!!(await fn(pg,d,H)),detail:d}}catch(e){d.err=String(e&&e.stack||e).slice(0,600);return{pass:false,detail:d}}};
export const checks=[
/* a block of a site is a plan in memory with no tab of its own: everything that means "the plans the person sees" leaves it out, and everything that keeps plans safe does not */
{id:'s-blk-tabs',name:'A plan that belongs to a site has no tab of its own: the strip shows the site\'s tab in its place, and moving, closing, naming new tabs and Campus pass over it; saving and My plans do not',
 open:true,timeout:60000,
 run:safe(async(pg,d)=>{pg.on('dialog',x=>x.accept().catch(()=>{}));
   d.r=await ev(pg,async()=>{const o=window.__osp,W=ms=>new Promise(r=>setTimeout(r,ms)),room=(n,x)=>o.aiRun([{do:'plan',name:n},{do:'room',name:'Hall',x,y:0,w:9000,h:6000}]);
     const strip=()=>[...document.querySelectorAll('#ptabs .ptab')].map(e=>e.querySelector('.nm').textContent+(e.classList.contains('on')?'*':'')).join();
     room('A',0);const A=o.curTab();o.newTab(o.blankPlan());room('B',0);const B=o.curTab();o.newTab(o.blankPlan());room('C',0);const C=o.curTab(),out={all:strip()};
     B.inSite=o.pidOf(A);o.switchTab(B);out.inB=strip();out.camp=document.querySelector('#vcamp').hidden;o.switchTab(C);out.inC=strip();out.campC=document.querySelector('#vcamp').hidden;
     out.rows=o.campusRows().map(r=>r.name).join();out.file=JSON.parse(o.campusFile()).plans.map(p=>p.name).join();
     /* the site and its block move as one */o.switchTab(B);o.tabShift(1);out.moved=strip()+' '+o.tabsRaw().map(t=>t===o.curTab()?o.S().name:t.S.name).join('');
     /* a new tab from inside a block stands after the site; its name is free although a block has it */o.newTab(o.blankPlan(),true);out.added=strip();
     const D=o.curTab();o.switchTab(C);o.closeTab(C);out.closed=strip();o.closeTab(D);out.closed2=strip();o.switchTab(A);
     o.switchTab(B);o.markDirty();await W(900);out.saved=!!localStorage.getItem('osk-tab-'+B.id)&&JSON.parse(localStorage.getItem('osk-tabs')).ids.includes(B.id);return out});
   const r=d.r;return r.all==='A,B,C*'&&r.inB==='A*,C'&&r.camp===true&&r.inC==='A,C*'&&r.campC===false&&r.rows==='A,C'&&r.file==='A,B,C'&&r.moved==='C,A* CAB'&&r.added==='C,A,Untitled plan*'&&r.closed==='A*,Untitled plan'&&r.closed2==='A*'&&r.saved&&!pg.errs.length})},
];
