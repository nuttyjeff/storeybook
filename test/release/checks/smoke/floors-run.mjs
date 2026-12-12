/* smoke checks: AI commands that work on a run of floors (room "floors":"L4-L26", add_floor "total", the floating-floor check).
   Each check gets its own fresh page (see the folder runner in ../smoke.mjs). Commands go through the app's own command runner (aiRun), as the AI's do */
const TOWER=[{do:'plan',name:'Run'},{do:'building',ceiling:2800,void:900,slab:250,facade:'render'},{do:'add_floor',total:30}];
/* rooms on each floor, by floor name: [{name,kind,rooms:[{name,x0,y0,x1,y1}]}] */
const rooms=(pg,ev)=>ev(pg,()=>window.__osp.floorRooms());
export const checks=[
/* a room on a run of floors (11 Dec 2026: a tower came out as a base and a floating top) */
{id:'s-run-room-floors',name:'AI room with "floors":"L4-L26": the room is drawn once on every floor from L4 to L26 and on no other; the same room sent again, and a slimmer one of the same name, replace it rather than stack up',
  run:async(pg,{ev})=>{const d={};
    d.err=await ev(pg,c=>window.__osp.aiRun(c).err,TOWER.concat([{do:'room',name:'Tower',x:0,y:0,w:20000,h:12000,floors:'L4-L26'}]));
    const per=(F,nm)=>F.map(f=>f.rooms.filter(r=>r.name===nm).length);
    const inRun=f=>{const n=+String(f.name).replace(/^L/,'');return n>=4&&n<=26};
    let F=await rooms(pg,ev);d.floors=F.length;d.first=per(F,'Tower').join('');
    d.once=F.every(f=>f.rooms.filter(r=>r.name==='Tower').length===(inRun(f)?1:0));
    /* the same command again: still one on each floor */
    d.err2=await ev(pg,c=>window.__osp.aiRun(c).err,[{do:'room',name:'Tower',x:0,y:0,w:20000,h:12000,floors:'L4-L26'}]);
    F=await rooms(pg,ev);d.again=per(F,'Tower').join('');d.onceAgain=F.every(f=>f.rooms.filter(r=>r.name==='Tower').length===(inRun(f)?1:0));
    /* redrawn slimmer over the same place: the new one takes the old one's place on every floor */
    d.err3=await ev(pg,c=>window.__osp.aiRun(c).err,[{do:'room',name:'Tower',x:2000,y:0,w:16000,h:12000,floors:'L4-L26'}]);
    F=await rooms(pg,ev);const run=F.filter(inRun);d.slim=per(F,'Tower').join('');
    d.replaced=run.length===23&&run.every(f=>f.rooms.length===1&&f.rooms[0].x0===2000&&f.rooms[0].x1===18000)&&F.filter(f=>!inRun(f)).every(f=>!f.rooms.length);
    d.errs=pg.pe;
    return {pass:!d.err.length&&!d.err2.length&&!d.err3.length&&d.floors===30&&d.once&&d.onceAgain&&d.replaced&&!pg.pe.length,detail:d}}},
/* add_floor total (11 Dec 2026: the Capital Tower came out at 103 floors after the model asked for its floors twice) */
{id:'s-run-add-floor-total',name:'AI add_floor with "total": 12 gives 12 floors; asking for 12 again, or for fewer, adds none; asking for 15 adds 3',
  run:async(pg,{ev})=>{const d={};const n=()=>ev(pg,()=>window.__osp.S().bld.levels.filter(l=>l.kind!=='B').length);
    d.err=await ev(pg,c=>window.__osp.aiRun(c).err,[{do:'plan',name:'Total'},{do:'add_floor',total:12}]);d.a=await n();
    await ev(pg,c=>window.__osp.aiRun(c).err,[{do:'add_floor',total:12}]);d.b=await n();
    await ev(pg,c=>window.__osp.aiRun(c).err,[{do:'add_floor',total:5}]);d.c=await n();
    await ev(pg,c=>window.__osp.aiRun(c).err,[{do:'add_floor',total:15}]);d.d=await n();
    return {pass:!d.err.length&&d.a===12&&d.b===12&&d.c===12&&d.d===15&&!pg.pe.length,detail:d}}},
/* the floating-floor check the agent loop sends back to the model */
{id:'s-run-issues-float',name:'AI checks: a tower drawn on L4-L26 over empty L1-L3 is reported as floating, naming L1 to L3; the same tower drawn from L1 up is not',
  run:async(pg,{ev})=>{const d={};const flo=a=>a.filter(t=>/floats in mid-air/.test(t));
    d.err=await ev(pg,c=>window.__osp.aiRun(c).err,TOWER.concat([{do:'room',name:'Tower',x:0,y:0,w:20000,h:12000,floors:'L4-L26'}]));
    d.float=flo(await ev(pg,()=>window.__osp.aiIssues()));
    d.err2=await ev(pg,c=>window.__osp.aiRun(c).err,[{do:'room',name:'Tower',x:0,y:0,w:20000,h:12000,floors:'L1-L26'}]);
    d.stack=flo(await ev(pg,()=>window.__osp.aiIssues()));
    return {pass:!d.err.length&&!d.err2.length&&d.float.length===1&&/^L1, L2, L3: 3 floors/.test(d.float[0])&&!d.stack.length&&!pg.pe.length,detail:d}}},
/* floor labels on a tall tower (12 Dec 2026): on a phone the 50 labels of a 50-storey tower piled into a column of their own beside it */
{id:'s-run-labels-tall',name:'Building view on a phone: a 50-storey tower labels every fifth floor, the top and the current floor (a fifth floor within three of them gives way), none overlapping (by more than a pixel); a 12-storey building still labels every floor',
  open:{phone:true},
  run:async(pg,{ev})=>{const d={};const shown=()=>ev(pg,()=>{const v=[...document.querySelectorAll('#v3 .bld-lbl')].filter(e=>getComputedStyle(e).display!=='none');const r=v.map(e=>e.getBoundingClientRect());let ov=0;for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++)if(r[i].left<r[j].right-1&&r[j].left<r[i].right-1&&r[i].top<r[j].bottom-1&&r[j].top<r[i].bottom-1)ov++;return{names:v.map(e=>e.textContent),ov,all:document.querySelectorAll('#v3 .bld-lbl').length}});
    d.err=await ev(pg,c=>window.__osp.aiRun(c).err,[{do:'plan',name:'Tall'},{do:'building',ceiling:2800,void:900,slab:250,facade:'glass'},{do:'add_floor',total:50},{do:'room',name:'Tower',x:0,y:0,w:30000,h:20000,floors:'L1-L50'},{do:'go_floor',floor:'L12'}]);
    await ev(pg,()=>document.querySelector('#vbld').click());await pg.waitForTimeout(2500);d.tall=await shown();
    const want=['L5','L12','L20','L25','L30','L35','L40','L45','L50'];
    d.err2=await ev(pg,c=>{const o=window.__osp;o.newTab(o.blankPlan());return o.aiRun(c).err},[{do:'building',ceiling:2800,void:900,slab:250,facade:'glass'},{do:'add_floor',total:12},{do:'room',name:'Block',x:0,y:0,w:30000,h:20000,floors:'L1-L12'}]);
    /* a new plan keeps the old camera: Perspective frames the new building */await ev(pg,()=>document.querySelector('#vbld').click());await pg.waitForTimeout(1500);await ev(pg,()=>document.querySelector('#v3-persp').click());await pg.waitForTimeout(800);d.short=await shown();
    return {pass:!d.err.length&&!d.err2.length&&d.tall.all===50&&[...d.tall.names].sort().join()===[...want].sort().join()&&d.tall.ov===0&&d.short.names.length===12&&d.short.ov===0&&!pg.pe.length,detail:d}}},
/* the phone top bar (12 Dec 2026): with "typical" in the floor chip, Delete wrapped onto a row of its own on an iPhone 13 (390 px) */
{id:'s-run-topbar-typical',name:'Phone top bar (iPhone 13): with the floor chip reading "L12 typical" (and "L12 unique"), the floor chip, views, Undo, Redo and Delete stay on one row in 2D and Building view, and the chip still says typical or unique',
  open:{phone:true},
  run:async(pg,{ev})=>{const d={};const row=()=>ev(pg,()=>{const ids=['b-floor','b-undo','b-redo','b-del'],r=ids.map(i=>document.getElementById(i).getBoundingClientRect()),sg=document.querySelector('header.top .seg').getBoundingClientRect(),mid=x=>x.top+x.height/2,m0=mid(r[0]);
      return{chip:document.getElementById('b-floor').textContent.replace(/\s+/g,' ').trim(),one:r.concat([sg]).every(x=>Math.abs(mid(x)-m0)<8),inside:r.concat([sg]).every(x=>x.right<=window.innerWidth&&x.left>=0),h:Math.round(document.querySelector('header.top').getBoundingClientRect().height)}});
    d.err=await ev(pg,c=>window.__osp.aiRun(c).err,[{do:'plan',name:'Typical'},{do:'add_floor',total:12},{do:'go_floor',floor:'L12'},{do:'room',name:'A',x:0,y:0,w:12000,h:8000}]);await pg.waitForTimeout(300);
    d.plan=await row();await ev(pg,()=>document.querySelector('#vbld').click());await pg.waitForTimeout(1500);d.bld=await row();
    d.err2=await ev(pg,c=>window.__osp.aiRun(c).err,[{do:'floor',floor:'L12',unique:true},{do:'go_floor',floor:'L1'},{do:'go_floor',floor:'L12'}]);await pg.waitForTimeout(800);d.uni=await row();
    const ok=x=>x.one&&x.inside;
    return {pass:!d.err.length&&!d.err2.length&&/typical/.test(d.plan.chip)&&/typical/.test(d.bld.chip)&&/unique/.test(d.uni.chip)&&ok(d.plan)&&ok(d.bld)&&ok(d.uni)&&!pg.pe.length,detail:d}}},
];
