// Counts how often the whole 3D scene is rebuilt (build3D) for things that change nothing in the plan.
// On the sample plan, in the 3D, Walk and Building views, with a desktop mouse and an emulated phone (touch):
//   (a) five pointer down-and-up pairs on empty space      -> no rebuild
//   (b) select an item, then deselect it                    -> no rebuild, and nothing left highlighted
//   (c) a real edit (delete the item) and its undo          -> at least one rebuild each (Walk: undo and redo of a delete)
// Usage: node test/tools/check-3d-rebuilds.mjs [path to the dev build .html]
// Exit code 0 when every assertion passes, 1 otherwise. One line per assertion.
import {createRequire} from 'module';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
const here=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(here,'../..');
let req;try{req=createRequire(path.join(root,'node_modules/x.js'));req.resolve('playwright')}catch(e){req=createRequire('/home/user/storeybook/node_modules/x.js')}
const {chromium,devices}=req('playwright');
let file=process.argv[2];
if(!file){const d=path.join(root,'out');const f=fs.existsSync(d)?fs.readdirSync(d).filter(n=>/^StoreyBook .*\.html$/.test(n)).map(n=>path.join(d,n)).sort((a,b)=>fs.statSync(b).mtimeMs-fs.statSync(a).mtimeMs)[0]:null;file=f}
if(!file||!fs.existsSync(file)){console.error('No dev build found: run SB_OUT=$PWD/out node build.js, or pass the .html path');process.exit(1)}
const url='file://'+path.resolve(file)+'#osp-debug';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let fails=0;const report=(ok,msg)=>{if(!ok)fails++;console.log((ok?'PASS ':'FAIL ')+msg)};
const counts=[];

/* in the page: helpers to find a pixel on empty space and on an item, and to count highlighted meshes */
const PAGE_HELPERS=()=>{
  const O=window.__osp;
  window.__t3h={
    accentLin(){const T=window.THREE;const c=getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||'#888888';return new T.Color(c).convertSRGBToLinear()},
    // meshes drawn with the selection colour glowing
    lit(){const T3=O.T3();if(!T3||!T3.group)return-1;const a=this.accentLin();let n=0;T3.group.traverse(m=>{if(!m.isMesh||!m.visible)return;(Array.isArray(m.material)?m.material:[m.material]).forEach(mt=>{if(mt&&mt.emissive&&mt.emissiveIntensity>0&&Math.abs(mt.emissive.r-a.r)<0.01&&Math.abs(mt.emissive.g-a.g)<0.01&&Math.abs(mt.emissive.b-a.b)<0.01)n++})});return n},
    hitId(x,y){const T3=O.T3(),T=window.THREE,cv=document.querySelector('#v3c'),r=cv.getBoundingClientRect();const rc=new T.Raycaster();rc.setFromCamera(new T.Vector2(((x-r.left)/r.width)*2-1,-((y-r.top)/r.height)*2+1),T3.camera);
      const h=rc.intersectObjects(T3.group.children,true).find(h=>{let o=h.object;while(o&&!o.userData.id)o=o.parent;return!!o});if(!h)return null;let o=h.object;while(o&&!o.userData.id)o=o.parent;return o.userData.id},
    onCanvas(x,y){const e=document.elementFromPoint(x,y);return e&&e.id==='v3c'},
    empty(){const cv=document.querySelector('#v3c'),r=cv.getBoundingClientRect();for(const fy of [0.12,0.2,0.88,0.5,0.3])for(const fx of [0.5,0.15,0.85,0.3,0.7]){const x=r.left+r.width*fx,y=r.top+r.height*fy;if(this.onCanvas(x,y)&&!this.hitId(x,y))return[x,y]}return null},
    item(){const T3=O.T3(),T=window.THREE,cv=document.querySelector('#v3c'),r=cv.getBoundingClientRect();const S=O.S();
      for(const o of S.objs){if(o.t!=='item'||o.locked||/^(door|window|stair|lift|col)/.test(o.shape||'')||!(o.w>300&&o.d>300))continue;const v=new T.Vector3(o.x*0.001,Math.max(100,Math.min(o.h||700,1500))/2*0.001,o.y*0.001).project(T3.camera);
        const x=r.left+(v.x+1)/2*r.width,y=r.top+(1-v.y)/2*r.height;if(x<r.left+20||x>r.right-20||y<r.top+20||y>r.bottom-20)continue;if(this.onCanvas(x,y)&&this.hitId(x,y)===o.id)return{id:o.id,x,y}}return null},
    anyItem(){const S=O.S();const o=S.objs.find(o=>o.t==='item'&&!/^(door|window|stair|lift)/.test(o.shape||''));return o?o.id:null}
  };
};

async function settle(page){/* wait until no rebuild has happened for 700 ms (timers, frames) */let n=await page.evaluate(()=>window.__osp.b3n()),t=Date.now();for(;;){await sleep(250);const m=await page.evaluate(()=>window.__osp.b3n());if(m!==n){n=m;t=Date.now()}else if(Date.now()-t>700)return}}
async function tap(page,touch,x,y){if(touch){await page.touchscreen.tap(x,y)}else{await page.mouse.move(x,y);await page.mouse.down();await page.mouse.up()}await sleep(120)}
const b3n=page=>page.evaluate(()=>window.__osp.b3n());

async function run(label,ctxOpts){
  const browser=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
  const ctx=await browser.newContext(ctxOpts);const page=await ctx.newPage();
  /* the small sample plan of 2025, as the release gate opens it: a big plan is drawn in batches, where picking an item does rebuild (494-scene-batch.js) */
  await page.addInitScript(l=>{window.__sbSample=l},JSON.parse(fs.readFileSync(path.join(root,'test/release/fixtures/sample-plan-2025.json'),'utf8')));
  page.on('pageerror',e=>console.log('  page error: '+e.message));
  await page.goto(url,{waitUntil:'load'});await page.waitForFunction(()=>window.__osp&&window.__osp.S,null,{timeout:60000});
  /* the sample plan, as the release gate opens it */await page.evaluate(()=>{const b=document.querySelector('#m-sample');if(b)b.click()});
  await page.waitForFunction(()=>window.__osp.S().objs.length>0,null,{timeout:60000});
  await sleep(800);await page.evaluate(PAGE_HELPERS);
  const touch=!!ctxOpts.hasTouch;
  for(const view of ['3d','walk','bld']){
    const tag=`${label} ${view}`;
    /* Walk takes no Delete key: delete an item on the plan first, and in Walk undo and redo it (the edit reaches the scene the same way) */
    let wid=null;if(view==='walk'){wid=await page.evaluate(()=>{const S=window.__osp.S();const o=S.objs.filter(o=>o.t==='item'&&!/^(door|window|stair|lift)/.test(o.shape||''))[1];return o?o.id:null});await page.evaluate(id=>window.__osp.setSel([id]),wid);await sleep(200);await page.keyboard.press('Delete');await sleep(300)}
    await page.evaluate(v=>{const O=window.__osp;O.setSel([]);if(v==='walk'){O.setView('3d');O.walkStart()}else O.setView(v)},view);
    await page.waitForFunction(()=>{const T=window.__osp.T3();return T&&T.group&&T.group.children.length>0},null,{timeout:60000});
    await settle(page);
    const row={tag};
    // (a) empty space
    const e=await page.evaluate(()=>window.__t3h.empty());
    if(!e){report(false,`${tag}: found no empty pixel on the 3D view`);}
    else{const n0=await b3n(page);for(let i=0;i<5;i++)await tap(page,touch,e[0],e[1]);await settle(page);row.a=(await b3n(page))-n0;
      report(row.a===0,`${tag}: (a) 5 pointer down/up on empty space -> ${row.a} rebuilds (want 0)`)}
    // (b) select and deselect
    let id=null;
    if(view==='3d'){const it=await page.evaluate(()=>window.__t3h.item());
      if(!it){report(false,`${tag}: found no item to click on`)}
      else{id=it.id;const n0=await b3n(page);await tap(page,touch,it.x,it.y);await settle(page);const selOk=await page.evaluate(id=>window.__osp.sel().includes(id),id);const lit=await page.evaluate(()=>window.__t3h.lit());
        report(selOk,`${tag}: (b) click selects the item`);report(lit>0,`${tag}: (b) the selected item is highlighted (${lit} meshes)`);
        const e2=e||[5,5];await tap(page,touch,e2[0],e2[1]);await settle(page);row.b=(await b3n(page))-n0;const lit2=await page.evaluate(()=>window.__t3h.lit());const selN=await page.evaluate(()=>window.__osp.sel().length);
        report(selN===0,`${tag}: (b) click on empty space deselects`);report(row.b===0,`${tag}: (b) select + deselect clicks -> ${row.b} rebuilds (want 0)`);report(lit2===0,`${tag}: (b) nothing highlighted after deselect (${lit2} meshes)`)}}
    else{/* Walk and Building views have no click-to-select (a click in Building view opens that floor): select and deselect the way the rest of the app does, through the selection and a redraw */
      id=await page.evaluate(()=>window.__t3h.anyItem());const n0=await b3n(page);await page.evaluate(id=>window.__osp.setSel([id]),id);await settle(page);const lit=await page.evaluate(()=>window.__t3h.lit());
      if(view==='bld')report(lit>0,`${tag}: (b) the selected item is highlighted (${lit} meshes)`);
      await page.evaluate(()=>window.__osp.setSel([]));await settle(page);row.b=(await b3n(page))-n0;const lit2=await page.evaluate(()=>window.__t3h.lit());
      report(row.b===0,`${tag}: (b) select + deselect -> ${row.b} rebuilds (want 0)`);report(lit2===0,`${tag}: (b) nothing highlighted after deselect (${lit2} meshes)`)}
    // (c) a real edit: delete the item with the Delete key, then undo (in Walk: undo and redo the delete made on the plan)
    if(view==='walk'){const has=()=>page.evaluate(id=>window.__osp.S().objs.some(o=>o.id===id),wid);report(!!wid&&!(await has()),`${tag}: (c) the item was deleted on the plan before Walk`);
      let n0=await b3n(page);await page.evaluate(()=>window.__osp.undo());await settle(page);row.u=(await b3n(page))-n0;report((await has())&&row.u>=1,`${tag}: (c) undo brings it back -> ${row.u} rebuilds (want at least 1)`);
      n0=await b3n(page);await page.evaluate(()=>window.__osp.redo());await settle(page);row.c=(await b3n(page))-n0;report(!(await has())&&row.c>=1,`${tag}: (c) redo deletes it again -> ${row.c} rebuilds (want at least 1)`);
      await page.evaluate(()=>window.__osp.undo());await settle(page)}
    else if(id){await page.evaluate(id=>window.__osp.setSel([id]),id);await settle(page);const n0=await b3n(page);await page.keyboard.press('Delete');await settle(page);const gone=await page.evaluate(id=>!window.__osp.S().objs.some(o=>o.id===id),id);row.c=(await b3n(page))-n0;
      report(gone,`${tag}: (c) Delete removed the item`);report(row.c>=1,`${tag}: (c) delete -> ${row.c} rebuilds (want at least 1)`);
      const n1=await b3n(page);await page.evaluate(()=>window.__osp.undo());await settle(page);row.u=(await b3n(page))-n1;const back=await page.evaluate(id=>window.__osp.S().objs.some(o=>o.id===id),id);
      report(back&&row.u>=1,`${tag}: (c) undo brings it back -> ${row.u} rebuilds (want at least 1)`);
      await page.evaluate(()=>window.__osp.setSel([]));await settle(page);const lit3=await page.evaluate(()=>window.__t3h.lit());report(lit3===0,`${tag}: nothing highlighted after undo and deselect (${lit3} meshes)`)}
    counts.push(row);
    await page.evaluate(v=>{const O=window.__osp;if(v==='walk')O.walkStop();O.setView('2d')},view);await sleep(300);
  }
  await browser.close();
}

await run('desktop',{viewport:{width:1400,height:900}});
await run('phone',{...devices['iPhone 13']});
console.log('build3D calls: '+counts.map(r=>`${r.tag} a=${r.a} b=${r.b} c=${r.c} undo=${r.u}`).join(' | '));
console.log(fails?`${fails} assertion(s) failed`:'all assertions passed');
process.exit(fails?1:0);
