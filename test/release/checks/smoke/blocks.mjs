/* smoke checks: several blocks on one site (483-site-*.js). Each gets its own fresh page (see the folder runner in ../smoke.mjs) */
import {ev} from './_lib.mjs';
const w=(pg,ms)=>pg.waitForTimeout(ms);const safe=fn=>async(pg,H)=>{const d={};try{return{pass:!!(await fn(pg,d,H)),detail:d}}catch(e){d.err=String(e&&e.stack||e).slice(0,600);return{pass:false,detail:d}}};
/* in the page: a site with two blocks, made of plain plans by hand: A the site, B and C its blocks, D a plan of its own. Each holds one room */
const TRIO=()=>{const o=window.__osp,mk=n=>{o.newTab(o.blankPlan());o.aiRun([{do:'plan',name:n},{do:'room',name:'Hall',x:0,y:0,w:9000,h:6000}]);o.past().length;return o.curTab()};
  const D=mk('D'),A=mk('A'),B=mk('B'),C=mk('C'),pid=t=>o.pidOf(t),P=t=>t===o.curTab()?o.S():t.S;[B,C].forEach(t=>{P(t).part={site:pid(A)}});P(A).blocks={v:1,defs:{[pid(B)]:{name:'B',no:'1',state:'done'},[pid(C)]:{name:'C',no:'2',state:'done'}},links:[]};
  /* none of the plans has a step yet: each would bring its own to the site */o.switchTab(D);[A,B,C].forEach(t=>{t.past=[];t.future=[]});o.blkLink();window.__t={A,B,C,D,P,
    n:()=>[A,B,C,D].map(t=>P(t).objs.length).join(),at:()=>o.S().name,add:(t,id)=>{o.switchTab(t);o.addObjs([{id,t:'text',x:0,y:9000,text:id,size:250,gid:null}],false)}};return window.__t};
export const checks=[
/* a block of a site is a plan in memory with no tab of its own: everything that means "the plans the person sees" leaves it out, and everything that keeps plans safe does not */
{id:'s-blk-tabs',name:'A plan that belongs to a site has no tab of its own: the strip shows the site\'s tab in its place, and moving, closing, naming new tabs and Campus pass over it; saving and My plans do not',
 open:true,timeout:60000,
 run:safe(async(pg,d)=>{pg.on('dialog',x=>x.accept().catch(()=>{}));
   d.r=await ev(pg,async()=>{const o=window.__osp,W=ms=>new Promise(r=>setTimeout(r,ms)),room=(n,x)=>o.aiRun([{do:'plan',name:n},{do:'room',name:'Hall',x,y:0,w:9000,h:6000}]);
     const strip=()=>[...document.querySelectorAll('#ptabs .ptab')].map(e=>e.querySelector('.nm').textContent+(e.classList.contains('on')?'*':'')).join();
     room('A',0);const A=o.curTab();o.newTab(o.blankPlan());room('B',0);const B=o.curTab();o.newTab(o.blankPlan());room('C',0);const C=o.curTab();/* the strip shows a new name once it is drawn again */o.switchTab(A);o.switchTab(C);const out={all:strip()};
     /* B becomes a block of A: with the data where the app has it, by the tab's own mark in a build from before that */if(o.blkLink){B.S.part={site:o.pidOf(A)};A.S.blocks={v:1,defs:{[o.pidOf(B)]:{name:'B',no:'1',state:'done'}},links:[]};o.blkLink()}else B.inSite=o.pidOf(A);o.switchTab(B);out.inB=strip();out.camp=document.querySelector('#vcamp').hidden;o.switchTab(C);out.inC=strip();out.campC=document.querySelector('#vcamp').hidden;
     out.rows=o.campusRows().map(r=>r.name).join();out.file=JSON.parse(o.campusFile()).plans.map(p=>p.name).join();
     /* the site and its block move as one */o.switchTab(B);o.tabShift(1);out.moved=strip()+' '+o.tabsRaw().map(t=>t===o.curTab()?o.S().name:t.S.name).join('');
     /* a new tab from inside a block stands after the site; its name is free although a block has it */o.newTab(o.blankPlan(),true);out.added=strip();
     const D=o.curTab();o.switchTab(C);o.closeTab(C);out.closed=strip();o.closeTab(D);out.closed2=strip();o.switchTab(A);
     o.switchTab(B);o.markDirty();await W(900);out.saved=!!localStorage.getItem('osk-tab-'+B.id)&&JSON.parse(localStorage.getItem('osk-tabs')).ids.includes(B.id);return out});
   const r=d.r;return r.all==='A,B,C*'&&r.inB==='A*,C'&&r.camp===true&&r.inC==='A,C*'&&r.campC===false&&r.rows==='A,C'&&r.file==='A,B,C'&&r.moved==='C,A* CAB'&&r.added==='C,A,Untitled plan*'&&r.closed==='A*,Untitled plan'&&r.closed2==='A*'&&r.saved&&!pg.errs.length})},
/* the one history of a site (483-site-1-model.js) */
{id:'s-blk-undo',name:'A site has one Undo for all its plans: each step goes back to the plan it was made in and shows it, Redo the same way; a new step anywhere in the site ends Redo; a plan of its own beside it keeps its own Undo, with nothing about sites in its steps',
 open:true,timeout:60000,
 run:safe(async(pg,d)=>{await ev(pg,TRIO);
   d.r=await ev(pg,()=>{const o=window.__osp,t=window.__t,out={},now=()=>t.at()+' '+t.n()+' '+o.past()+'/'+o.future();
     t.add(t.D,'d1');out.plain=!/"pid"|"part"|"blocks"/.test(o.pastRaw().join());t.add(t.B,'b1');t.add(t.C,'c1');t.add(t.A,'a1');out.start=now();
     o.undo();out.u1=now();o.undo();out.u2=now();o.undo();out.u3=now();o.redo();out.r1=now();o.redo();out.r2=now();
     /* a step in B: what C and A could redo is gone */t.add(t.B,'b2');out.cut=now();o.switchTab(t.D);out.d=now();o.undo();out.du=now();o.switchTab(t.A);out.a=now();return out});
   const r=d.r;return r.plain&&r.start==='A 2,2,2,2 3/0'&&r.u1==='A 1,2,2,2 2/1'&&r.u2==='C 1,2,1,2 1/2'&&r.u3==='B 1,1,1,2 0/3'&&r.r1==='B 1,2,1,2 1/2'&&r.r2==='C 1,2,2,2 2/1'&&r.cut==='B 1,3,2,2 3/0'&&r.d==='D 1,3,2,2 1/0'&&r.du==='D 1,3,2,1 0/1'&&r.a==='A 1,3,2,1 3/0'&&!pg.errs.length})},
{id:'s-blk-step',name:'One step on three plans of a site: Undo puts all three back exactly, Redo brings all three again; work that finds nothing to do, or stops part way, leaves every plan as it was; when old steps are dropped to save memory a step goes whole',
 open:true,timeout:60000,
 run:safe(async(pg,d)=>{await ev(pg,TRIO);
   d.r=await ev(pg,()=>{const o=window.__osp,t=window.__t,out={},L=[t.A,t.B,t.C],all=()=>L.map(x=>o.snapOf(x)).join('\n'),put=(k)=>L.forEach((x,i)=>{const p=t.P(x);p.name='N'+k+i;p.objs.push({id:'g'+k+i,t:'text',x:0,y:0,text:'x',size:250,gid:null})});
     o.switchTab(t.A);const s0=all();o.siteStep('Three',L,()=>put(1));const s1=all();out.one=o.past();out.changed=s0!==s1;o.undo();out.back=all()===s0;out.at=t.at();o.redo();out.again=all()===s1;out.n=o.past()+'/'+o.future();
     out.no=o.siteStep('Nothing',L,()=>{put(2);return false})===false&&all()===s1&&o.past()===1;try{o.siteStep('Stops',L,()=>{put(3);throw new Error('stop')});out.thrown=false}catch(e){out.thrown=all()===s1&&o.past()===1}
     /* a plan not on screen put back to a step is the plan the step was taken from */out.put=L.every(x=>{const a=o.snapOf(x);t.P(x).name='zz';t.P(x).notes='n';t.P(x).guides=[{a:[0,0],b:[1,1]}];if(x!==o.curTab())o.blkPut(x,a);else{t.P(x).name=JSON.parse(a).name;t.P(x).notes='';delete t.P(x).guides}return o.snapOf(x)===a});
     /* memory: with room for about two grouped steps, five are made; what is left still goes back to a state the site really had */const seen=[all()];o.undoBudget(o.pastRaw()[0].length*2.5);for(let k=4;k<9;k++){o.siteStep('S'+k,L,()=>put(k));seen.push(all())}out.left=o.past();let ok=true,i=seen.length-1;while(o.past()){o.undo();i--;ok=ok&&all()===seen[i]}out.trim=ok;return out});
   const r=d.r;return r.one===1&&r.changed&&r.back&&r.again&&r.n==='1/0'&&r.no&&r.thrown&&r.put&&r.left>0&&r.left<5&&r.trim&&!pg.errs.length})},
{id:'s-blk-undo-ai',name:'A preview waiting in one block while the person works in another plan of the site: keeping it, or undoing it, loses none of the steps made elsewhere; Undo does not go into a plan with a preview waiting',
 open:true,timeout:60000,
 run:safe(async(pg,d)=>{await ev(pg,TRIO);
   d.r=await ev(pg,()=>{const o=window.__osp,t=window.__t,out={},now=()=>t.at()+' '+t.n()+' '+o.past()+'/'+o.future(),pv=()=>o.aiPreview({reply:'x',commands:[{do:'room',name:'New',x:20000,y:0,w:4000,h:4000}]});
     t.add(t.B,'b1');pv();out.pend=!!o.AI().pending;t.add(t.C,'c1');out.inC=now()+!!o.AI().pending;o.undo();out.uC=now();o.undo();out.stopped=now()+!!o.AI().pending;o.switchTab(t.C);o.redo();o.switchTab(t.B);o.aiAccept();out.kept=now();
     o.undo();out.u1=now();o.undo();out.u2=now();o.undo();out.u3=now();return out});
   const r=d.r;return r.pend&&r.inC==='C 1,3,2,1 2/0false'&&r.uC==='C 1,3,1,1 1/1'&&r.stopped==='B 1,3,1,1 1/1true'&&r.kept==='B 1,3,2,1 3/0'&&r.u1==='B 1,2,2,1 2/1'&&r.u2==='C 1,2,1,1 1/2'&&r.u3==='B 1,1,1,1 0/3'&&!pg.errs.length})},
{id:'s-blk-clean',name:'A site from a file is cleaned: ids and names that could carry script, designs and copies past the limit, links to nothing and a site inside a site are left out and said; an ordinary plan gains nothing',
 open:true,timeout:60000,
 run:safe(async(pg,d)=>{d.r=await ev(pg,()=>{const o=window.__osp,g='gr',X=(id,b,more)=>Object.assign({id,t:'item',shape:'xblock',cat:'Desk',block:b,x:0,y:0,r:0,w:9000,d:6000,h:3000},more),
     bad={v:8,name:'Site',pid:'site1',objs:[X('x1','p1',{at:['a',2],tag:'<img src=x onerror=alert(1)>'}),X('x2','p2'),X('x3','"><script>'),X('x4','constructor')],part:{site:'other'},
      blocks:{v:9,defs:{p1:{name:'<b>One</b>',no:'<i>',state:'nope',iv:{v:2,text:'t'},mark:'a"b'},'p"2':{},constructor:{name:'c'},p2:'x'},links:[{id:'k',a:'x1',b:'x2',level:'L2',w:9e9},{id:'k2',a:'x1',b:'gone'},null]}};
     const m=o.migratePlan(bad),p=m.plan,x=p.objs.filter(q=>q.shape==='xblock'),many=o.migratePlan({v:8,name:'M',objs:Array.from({length:130},(_,i)=>X('m'+i,'p1')),blocks:{defs:Object.fromEntries(Array.from({length:25},(_,i)=>['p'+i,{}]))}});
     const plain=o.migratePlan({v:8,name:'P',objs:[]}).plan,junk=o.migratePlan({v:8,name:'J',objs:[],blocks:[1],part:{site:'../x'}}).plan,part=o.migratePlan({v:8,name:'Q',objs:[],part:{site:'site1',more:1}}).plan;
     return{defs:Object.keys(p.blocks.defs).join(),d1:p.blocks.defs.p1,links:JSON.stringify(p.blocks.links),notes:m.notes,x:x.map(q=>[q.id,q.block,q.cat,q.tag,q.at.join()].join('|')),part:p.part===undefined,many:[many.plan.objs.length,Object.keys(many.plan.blocks.defs).length,many.notes.length],plain:!('blocks'in plain)&&!('part'in plain),junk:!('blocks'in junk)&&!('part'in junk),keep:JSON.stringify(part.part)}});
   const r=d.r;return r.defs==='p1,p2'&&r.d1.name==='<b>One</b>'&&r.d1.no==='1'&&r.d1.state==='done'&&!r.d1.mark&&!('iv'in r.d1)&&JSON.parse(r.links).length===1&&JSON.parse(r.links)[0].w===30000&&r.notes.some(n=>/1 link .*was left out/.test(n))&&r.notes.some(n=>/1 placed block belongs to no design/.test(n))&&r.x.length===2&&r.x[0]==='x1|p1|Site|img src=x onerror=alert(1)|0,0'&&r.part&&r.many.join()==='100,20,2'&&r.plain&&r.junk&&r.keep==='{"site":"site1"}'&&!pg.errs.length})},
{id:'s-blk-sync',name:'Two windows on one site: a step made in a block in one window is a step of the site in the other, and Undo there takes it back in that block; a step on several plans arrives as one step',
 open:true,timeout:90000,
 run:safe(async(pg,d)=>{await ev(pg,TRIO);await ev(pg,()=>{const t=window.__t,o=window.__osp;[t.A,t.B,t.C].forEach(x=>{o.switchTab(x);o.markDirty()});o.switchTab(t.A)});await w(pg,1200);
   const q=await pg.ctx.newPage();q.errs=[];q.on('pageerror',e=>q.errs.push(e.message));await q.goto(pg.url(),{waitUntil:'load'});await q.waitForFunction(()=>window.__osp&&window.__osp.S);await w(q,600);
   const st=p=>ev(p,()=>{const o=window.__osp,by={};o.tabsRaw().forEach(t=>{const p=t===o.curTab()?o.S():t.S;by[p.name]=p.objs.length+(t.inSite?'b':'')});return o.S().name+' '+['A','B','C'].map(k=>by[k]).join()+' '+o.past()+'/'+o.future()});
   d.q0=await st(q);await ev(pg,()=>window.__t.add(window.__t.B,'b1'));await w(pg,1600);d.q1=await st(q);d.p1=await st(pg);await ev(q,()=>window.__osp.undo());await w(q,1600);d.q2=await st(q);d.p2=await st(pg);
   await ev(pg,()=>{const t=window.__t,o=window.__osp;o.siteStep('Both',[t.B,t.C],()=>[t.B,t.C].forEach((x,i)=>t.P(x).objs.push({id:'z'+i,t:'text',x:0,y:0,text:'x',size:250,gid:null})))});await w(pg,1900);d.q3=await st(q);await ev(q,()=>window.__osp.undo());await w(q,1600);d.q4=await st(q);d.p4=await st(pg);
   const e=q.errs.slice();await q.close();return d.q0==='A 1,1b,1b 0/0'&&d.q1==='A 1,2b,1b 1/0'&&d.q2==='B 1,1b,1b 0/1'&&d.p2.startsWith('B 1,1b,1b')&&d.q3==='B 1,2b,2b 1/0'&&/ 1,1b,1b 0\/1$/.test(d.q4)&&/ 1,1b,1b /.test(d.p4)&&!e.length&&!pg.errs.length})},
];
