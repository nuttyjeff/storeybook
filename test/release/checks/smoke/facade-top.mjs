/* smoke checks: the top of the building and linked blocks (15 Dec 2026). The reference-build judge marks the roof or top lowest of its six points
   (about 2.5 of 5: a shophouse row's bare gables where the real row hides its roof behind a flat front; towers cut off flat where the real ones end in a crown),
   and names the missing sky-bridge decks on Pinnacle@Duxton: a bridge drawn by the AI was reported as floating and taken out again.
   Each building is drawn with the app's own command runner (as the AI does it), then changed through the Floors panel's real control where there is one,
   and the check reads what the Building view draws. */
const setup=async(pg,ev,cmds)=>{const err=await ev(pg,c=>window.__osp.aiRun(c).err,cmds);await pg.click('#vbld');await pg.waitForTimeout(1800);return err};
/* meshes carrying a userData mark, in world space, mm: box, colour, and the highest point */
const marked=(pg,ev,key)=>ev(pg,key=>{const T=window.__osp.T3(),THREE=window.THREE,out=[];T.group.updateMatrixWorld(true);T.group.traverse(m=>{if(!m.isMesh||!m.userData[key])return;const b=new THREE.Box3().setFromObject(m);
  out.push({v:m.userData[key],t:m.geometry.type,x0:Math.round(b.min.x*1000),x1:Math.round(b.max.x*1000),y0:Math.round(b.min.y*1000),y1:Math.round(b.max.y*1000),z0:Math.round(b.min.z*1000),z1:Math.round(b.max.z*1000),col:m.material&&m.material.color?m.material.color.clone().convertLinearToSRGB().getHexString():''})});return out},key);
/* the pitched roof's own mesh (a BufferGeometry with a tiled picture): its extent, mm */
const roofBox=(pg,ev)=>ev(pg,()=>{const T=window.__osp.T3(),THREE=window.THREE;let out=null;T.group.updateMatrixWorld(true);T.group.traverse(m=>{if(out||!m.isMesh||!m.userData.roofPitched)return;const b=new THREE.Box3().setFromObject(m);out={x0:Math.round(b.min.x*1000),x1:Math.round(b.max.x*1000),y0:Math.round(b.min.y*1000),y1:Math.round(b.max.y*1000),z0:Math.round(b.min.z*1000),z1:Math.round(b.max.z*1000)}});return out});
/* a row of four shophouse units, 5.5 m wide and 18 m deep, two storeys, each its own colour, the doors on the y = 18000 side (the front) */
const ROW=par=>[{do:'plan',name:'Row'},{do:'building',ceiling:3200,void:800,slab:250,parapet:1500,facade:'colonial',facade_options:{colonial:{win:1}},roof:'tilegable',pitch:25,roof_parapet:par},{do:'add_floor',total:2},
  ...[0,1,2,3].map(i=>({do:'room',name:'U'+i,x:i*5500,y:0,w:5500,h:18000,floors:'L1-L2',facade:'colonial',facade_colour:i+2})),{do:'floor',floor:'L1',unique:true},{do:'go_floor',floor:'L1'},...[0,1,2,3].map(i=>({do:'door',x:i*5500+2750,y:18000,rotation:0,width:1000}))];
const TOWER=crown=>[{do:'plan',name:'Tower'},{do:'building',ceiling:2800,void:900,slab:250,parapet:1000,facade:'glass',roof:'flat',crown},{do:'add_floor',total:10},{do:'room',name:'T',x:0,y:0,w:20000,h:20000,floors:'L1-L10'}];
export const checks=[
{id:'s-factop-parapet',name:'Roof behind a parapet: a shophouse row with a tiled gable roof and roof_parapet "front" draws a parapet along the front only, one piece per unit in its own colour, taller than the eaves, with the roof\'s eaves behind it; All sides in the Floors panel puts it round every side; None takes it away and the eaves overhang again',
  run:async(pg,{ev})=>{const d={};d.err=await setup(pg,ev,ROW('front'));
    d.front=await marked(pg,ev,'roofPar');d.roof=await roofBox(pg,ev);d.opt=await ev(pg,()=>window.__osp.S().bld.roofPar);
    const walls=d.front.filter(m=>m.v===1),z=walls.map(m=>m.z1),cols=[...new Set(walls.map(m=>m.col))];
    /* along the front (plan y 18000 is z 18 m): every piece's outer face just past it; four colours; the top over the eaves; the roof inside the outline (no overhang) */
    d.chk={n:walls.length,cols:cols.length,front:walls.every(m=>m.z1>18000&&m.z1<18400&&m.z0>17700),top:Math.min(...walls.map(m=>m.y1)),eaves:d.roof&&d.roof.y0,/* the outline is the walls' outer face, 75 mm out */inside:d.roof&&d.roof.x0>=-120&&d.roof.x1<=22120&&d.roof.z0>=-120&&d.roof.z1<=18120};
    await ev(pg,()=>window.__osp.showBldPanel());await pg.waitForTimeout(400);
    const pick=async v=>{await ev(pg,v=>{const e=document.querySelector('#p-bld select[data-bs="roofPar"]');e.value=String(v);e.dispatchEvent(new Event('change',{bubbles:true}))},v);await pg.waitForTimeout(1200);await ev(pg,()=>window.__osp.showBldPanel());await pg.waitForTimeout(300)};
    await pick(15);d.all=(await marked(pg,ev,'roofPar')).filter(m=>m.v===1);d.allSides={back:d.all.some(m=>m.z0<0),left:d.all.some(m=>m.x0<0&&m.x1<300),right:d.all.some(m=>m.x1>22000&&m.x0>21700)};
    await pick(0);d.none=(await marked(pg,ev,'roofPar')).length;d.roof0=await roofBox(pg,ev);d.opt0=await ev(pg,()=>window.__osp.S().bld.roofPar);
    return {pass:!d.err.length&&d.opt===1&&d.chk.n===4&&d.chk.cols===4&&d.chk.front&&d.chk.eaves!=null&&d.chk.top>=d.chk.eaves+1400&&d.chk.inside&&d.allSides.back&&d.allSides.left&&d.allSides.right&&d.none===0&&d.opt0===undefined&&d.roof0&&d.roof0.z1>18300&&!pg.pe.length,detail:d}}},
{id:'s-factop-crown',name:'Tower crowns: a crown band on a flat-roofed tower draws a ring of fins and a rim from the parapet up to its height, in its colour; Dome, Pyramid, Spire and Lantern in the Floors panel each draw their own top over the roof; None takes it away',
  run:async(pg,{ev})=>{const d={};d.err=await setup(pg,ev,TOWER({kind:'band',h:8000,col:11}));
    const roofTop=await ev(pg,()=>{const T=window.__osp.T3(),THREE=window.THREE;let y=-1e9;T.group.updateMatrixWorld(true);T.group.traverse(m=>{if(m.isMesh&&m.geometry.type==='ExtrudeGeometry'){const b=new THREE.Box3().setFromObject(m);y=Math.max(y,b.max.y)}});return Math.round(y*1000)});
    const band=await marked(pg,ev,'crown');d.band={n:band.length,low:Math.min(...band.map(m=>m.y0)),high:Math.max(...band.map(m=>m.y1)),cols:[...new Set(band.map(m=>m.col))],roofTop};
    await ev(pg,()=>window.__osp.showBldPanel());await pg.waitForTimeout(400);
    const pick=async v=>{await ev(pg,v=>{const e=document.querySelector('#p-bld select[data-bs="crown"]');e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))},v);await pg.waitForTimeout(1200);await ev(pg,()=>window.__osp.showBldPanel());await pg.waitForTimeout(300);const m=await marked(pg,ev,'crown');return {kinds:[...new Set(m.map(x=>x.v))],types:[...new Set(m.map(x=>x.t))],high:m.length?Math.max(...m.map(x=>x.y1)):null,n:m.length}};
    d.dome=await pick('dome');d.pyramid=await pick('pyramid');d.spire=await pick('spire');d.lantern=await pick('lantern');d.none=await pick('none');d.opt=await ev(pg,()=>window.__osp.S().bld.crown||null);
    const over=(r,k,t)=>r.kinds.length===1&&r.kinds[0]===k&&r.types.includes(t)&&r.high>roofTop+2000;
    return {pass:!d.err.length&&d.band.n>=60&&Math.abs(d.band.high-(roofTop+1000+8000))<=400&&d.band.low>=roofTop-50&&d.band.cols.length===1&&d.band.cols[0]==='3f4448'&&over(d.dome,'dome','SphereGeometry')&&over(d.pyramid,'pyramid','ConeGeometry')&&over(d.spire,'spire','ConeGeometry')&&d.spire.high>roofTop+7000&&over(d.lantern,'lantern','BoxGeometry')&&d.none.n===0&&d.opt===null&&!pg.pe.length,detail:d}}},
{id:'s-factop-bridge',name:'Sky bridges: two towers joined by a room marked bridge on one floor are not reported as floating, and with columns under overhangs on no column stands under the bridge; the same room without the mark is still reported',
  run:async(pg,{ev})=>{const d={};const B=br=>[{do:'plan',name:'Bridge'},{do:'building',ceiling:2800,void:900,slab:250,parapet:1000,facade:'precast',facade_options:{precast:{win:1}}},{do:'add_floor',total:8},
      {do:'room',name:'West',x:0,y:0,w:12000,h:12000,floors:'L1-L8'},{do:'room',name:'East',x:24000,y:0,w:12000,h:12000,floors:'L1-L8'},Object.assign({do:'room',name:'Sky bridge',x:12000,y:3000,w:12000,h:6000,floors:'L5'},br?{bridge:true}:{})];
    const issues=()=>ev(pg,()=>window.__osp.aiIssues().filter(t=>/floats|past the edge/.test(t)));
    d.err=await setup(pg,ev,B(true));d.with=await issues();d.flag=await ev(pg,()=>{const S=window.__osp.S(),r=S.bld.levels.flatMap(l=>(l.objs||[])).concat(S.objs).find(o=>o.name==='Sky bridge');return !!(r&&r.bridge)});
    d.err2=await ev(pg,c=>window.__osp.aiRun(c).err,[{do:'building',columns_under_overhangs:true}]);await pg.waitForTimeout(1500);
    d.cols=await ev(pg,()=>{const T=window.__osp.T3(),THREE=window.THREE,out=[];T.group.updateMatrixWorld(true);T.group.traverse(m=>{if(m.isMesh&&m.geometry.type==='CylinderGeometry'&&Math.abs(m.geometry.parameters.radiusTop-0.2)<0.001){const w=new THREE.Vector3();m.getWorldPosition(w);if(w.x>12.2&&w.x<23.8)out.push([Math.round(w.x*1000),Math.round(w.z*1000)])}});return out});
    d.err3=await ev(pg,c=>{const o=window.__osp;o.newTab(o.blankPlan());return o.aiRun(c).err},B(false));await pg.waitForTimeout(800);d.without=await issues();
    return {pass:!d.err.length&&!d.err2.length&&!d.err3.length&&d.flag&&d.with.length===0&&d.cols.length===0&&d.without.length===1&&!pg.pe.length,detail:d}}},
];
