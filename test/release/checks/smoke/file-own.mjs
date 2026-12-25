/* smoke check: a file opened by hand never writes over what My plans holds of the same plan (5.1.2, 25 Dec 2026). On 5.1.1 the older file replaced the newer plan */
import {ev,devFile} from './_lib.mjs';
export const checks=[
{id:'s-file-own',open:false,
 run:async(_,{b,add})=>{const R=[],out={},errs=[];const ctx=await b.newContext({viewport:{width:1400,height:900}});
  try{const pg=await ctx.newPage();pg.on('pageerror',e=>errs.push(String(e).slice(0,160)));pg.on('dialog',d=>d.accept());await pg.goto(devFile(),{waitUntil:'load'});await pg.waitForFunction(()=>window.__osp&&window.__osp.S,{timeout:20000});await pg.waitForTimeout(400);
    const room=(k)=>ev(pg,k=>{const o=window.__osp,S=o.S();S.objs.push({id:'fo'+k,t:'room',name:'Own '+k,pts:[[k*5000,0],[k*5000+4000,0],[k*5000+4000,4000],[k*5000,4000]]});o.markDirty()},k);
    const file=()=>ev(pg,()=>window.__osp.planJSON()),settle=()=>pg.waitForTimeout(2600);
    const mine=pid=>ev(pg,async p=>{const r=await window.__osp.PLANS.get(p);return r?JSON.parse(r.data).objs.filter(o=>/^Own /.test(o.name||'')).length:0},pid);
    const now=()=>ev(pg,()=>{const o=window.__osp;return{pid:o.S().pid,own:o.S().objs.filter(x=>/^Own /.test(x.name||'')).length,toast:[...document.querySelectorAll('.toast,#toast')].map(e=>e.innerText).join(' ').slice(0,400),rows:0}});
    /* rows of this plan only: opening a file has always added a row for the empty tab it opens in, on 5.1.1 too */const rows=()=>ev(pg,async()=>(await window.__osp.PLANS.list()).filter(r=>r.name==='File own').length);
    const closeCur=async()=>{await ev(pg,()=>{const e=document.querySelector('.ptab.cur .x,.ptab.on .x,.ptab[aria-selected=true] .x');if(!e)throw new Error('no close button on the open tab');e.click()});await pg.waitForTimeout(500);const y=pg.locator('.modal:visible button:has-text("Close"),dialog[open] button:has-text("Close")');if(await y.count())await y.first().click();await pg.waitForTimeout(300)};
    const open=async(t,name='my plan.json')=>{await pg.setInputFiles('#f-plan',{name,mimeType:'application/json',buffer:Buffer.from(t)});await pg.waitForTimeout(500);const r=await now();await settle();return r};
    await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.S().name='File own'});await pg.waitForTimeout(200);
    await room(1);await room(2);await settle();const old=await file(),pid=(await now()).pid;await room(3);await room(4);await room(5);await settle();const last=await file();out.stored=await mine(pid);
    /* the plan is open in a tab: its file is a plan of its own */
    const n0=await rows();const a=await open(old);out.whileOpen={same:a.pid===pid,own:a.own,my:await mine(pid),more:await rows()-n0,toast:a.toast};await closeCur();
    /* back on the plan, close it, then open the older file: My plans keeps the later one */
    await ev(pg,p=>{const o=window.__osp,t=o.tabsRaw().find(t=>(t===o.curTab()?o.S():t.S).pid===p);const e=document.querySelector(`.ptab[data-tab="${t.id}"]`);e.click()},pid);await pg.waitForTimeout(300);await closeCur();out.closed=await ev(pg,p=>!window.__osp.tabsRaw().some(t=>(t===window.__osp.curTab()?window.__osp.S():t.S).pid===p),pid);
    const c=await open(old);out.older={same:c.pid===pid,own:c.own,my:await mine(pid),toast:c.toast};await room(9);await settle();out.olderEdited={my:await mine(pid),own:(await now()).own};await closeCur();
    /* the very same version: it is the plan itself, says nothing and adds no row */
    const n1=await rows(),d=await open(last),d2=await now();out.sameFile={same:d2.pid===pid,own:d.own,more:await rows()-n1,toast:d.toast};await room(6);await settle();out.sameEdited=await mine(pid);await closeCur();
    /* a plan this browser has never had keeps its id */
    const j=JSON.parse(old);j.pid='fileown-new';await open(JSON.stringify(j));out.fresh=(await now()).pid;await closeCur();
    /* from My plans it opens as itself */
    await ev(pg,()=>document.querySelector('#m-plans').click());await pg.waitForTimeout(500);await ev(pg,p=>document.querySelector(`#plans-list .plan-row[data-pid="${p}"] [data-pact=open]`).click(),pid);await pg.waitForTimeout(700);out.stay=(await now()).pid===pid;out.stayOwn=(await now()).own;
    /* only another floor looked at since the file was saved: still the same version */
    await ev(pg,()=>{const o=window.__osp;o.newTab(o.blankPlan());o.S().name='Two floors'});await room(1);await ev(pg,()=>{const o=window.__osp,b=o.S().bld;b.levels.push(Object.assign(JSON.parse(JSON.stringify(b.levels[0])),{id:'fo-l2',unique:true,fit:[]}));o.markDirty()});await settle();
    const f2=await file(),p2=(await now()).pid,act=await ev(pg,()=>window.__osp.S().bld.active);await ev(pg,()=>{const o=window.__osp,b=o.S().bld,t=b.levels.find(l=>l.id!==b.active);o.switchFloor(t.id)});await settle();out.floor={levels:JSON.parse(f2).bld.levels.length,moved:await ev(pg,()=>window.__osp.S().bld.active)!==act};await closeCur();const f=await open(f2,'two floors.json'),fl=await now();out.floor.same=fl.pid===p2;out.floor.toast=f.toast;await closeCur();
    /* what the file itself has to say stays beside the new message */
    const fv=JSON.parse(old);fv.v=99;out.note=(await open(JSON.stringify(fv))).toast;await closeCur();
    /* a campus file: each building once in My plans */
    const P=k=>Object.assign(JSON.parse(old),{pid:'fo-campus-'+k,name:'Campus '+k});await open(JSON.stringify({app:'layout-planner',campus:1,plans:[P('A'),P('B'),P('C')]}),'site.json');await settle();out.campus=await ev(pg,async()=>(await window.__osp.PLANS.list()).filter(r=>/^Campus [ABC]$/.test(r.name)).map(r=>r.name.slice(-1)+(r.pid==='fo-campus-'+r.name.slice(-1)?'':'?')).sort().join());
  }catch(e){out.err=String(e).slice(0,300)}finally{await ctx.close()}
  const o=out,ok=!o.err&&!errs.length&&o.stored===5&&!o.whileOpen.same&&o.whileOpen.own===2&&o.whileOpen.my===5&&o.whileOpen.more===1&&/open in another tab already/.test(o.whileOpen.toast)&&o.closed&&!o.older.same&&o.older.own===2&&o.older.my===5&&/separate plan/.test(o.older.toast)&&o.olderEdited.my===5&&o.olderEdited.own===3
    &&o.sameFile.same&&o.sameFile.own===5&&o.sameFile.more===0&&!/separate/.test(o.sameFile.toast)&&o.sameEdited===6&&o.fresh==='fileown-new'&&o.stay&&o.stayOwn===6&&o.floor.levels===2&&o.floor.moved&&o.floor.same&&!/separate/.test(o.floor.toast)&&o.campus==='A,B,C'&&/newer version/.test(o.note)&&/separate plan/.test(o.note);
  add(R,'s-file-own','Opening a plan file never writes over a different version in My plans: an older file, or the file of a plan that is open, becomes a separate plan and says so; the same version is the plan itself, with no message and no second row; a plan never seen here keeps its id; opening from My plans is unchanged; a file is the same version though another floor was looked at since; a campus file leaves each building once',ok,{...out,errs});return R}},
];
