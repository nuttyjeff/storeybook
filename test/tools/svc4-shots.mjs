/* screenshots for services slice 4 (local helper, not a check) */
import {chromium} from 'playwright';
import {openApp,devFile} from '../release/lib.mjs';
const out=process.argv[2]||'out/shots4';
const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const setup=async pg=>{await pg.evaluate(()=>{const o=window.__osp,p=o.blankPlan();o.newTab(p);const L=[{id:'r1',t:'room',name:'Office',pts:[[0,0],[9000,0],[9000,6000],[0,6000]],gid:null}];
  const R=(id,s,a,bb)=>{const r=o.svcNew([a,bb],s);r.id=id;L.push(r)};R('sa1','sa',[500,1500],[8500,1500]);R('ra1','ra',[500,2500],[8500,2500]);R('ch1','chw',[500,3500],[8500,3500]);R('sp1','spb',[500,4300],[8500,4300]);R('ct1','ct',[500,5200],[8500,5200]);
  const rs=o.svcRiserNew([8000,800],'sa');rs.id='rs1';L.push(rs);const q=o.devFromLib('DIFS',3000,1500);q.id='f1';L.push(q);const h=o.devFromLib('SPRH',3000,4300);h.id='h1';L.push(h);o.addObjs(L,false);o.selectIds([]);o.fit()});await pg.waitForTimeout(500)};
for(const phone of [false,true]){const pg=await openApp(b,{phone,sample:false});await setup(pg);await pg.screenshot({path:`${out}/plan-${phone?'phone':'desktop'}.png`});
  if(process.argv[3]==='layers'){if(phone){await pg.tap('#mbar [data-m=more]');await pg.waitForTimeout(300);await pg.tap('#msheet [data-pm="t-layers"]');}else await pg.click('#t-layers');await pg.waitForTimeout(300);
    const C=phone?(q=>pg.tap(q)):(q=>pg.click(q));await C('#ly-list [data-lysx]');await pg.waitForTimeout(150);await C('#ly-list [data-ly="sv_ra"]');await pg.waitForTimeout(250);
    await pg.screenshot({path:`${out}/layers-${phone?'phone':'desktop'}.png`});await pg.evaluate(()=>{document.querySelector('#pop-layers').hidden=true});await pg.waitForTimeout(200);await pg.screenshot({path:`${out}/plan-ra-hidden-${phone?'phone':'desktop'}.png`});
    if(!phone){await pg.click('#v3d');await pg.waitForTimeout(2500);await pg.screenshot({path:`${out}/3d-ra-hidden.png`})}}
  await pg.ctx.close()}
/* Plan as PNG image, with Return air hidden */
{const pg=await openApp(b,{sample:false});await setup(pg);await pg.evaluate(()=>{const P=window.__osp.P();P.layers.sv_ra=false;window.__osp.draw()});const dl=pg.waitForEvent('download');await pg.evaluate(()=>document.querySelector('#m-png').click());const f=await dl;await f.saveAs(`${out}/export-plan.png`);
 /* the services tool on: the legend under its hint */await pg.evaluate(()=>{window.__osp.P().layers.sv_ra=true;window.__osp.setTool('trunk')});await pg.waitForTimeout(400);await pg.screenshot({path:`${out}/plan-tool-hint-desktop.png`});await pg.ctx.close()}
await b.close();
