/* smoke checks: the facade's extras (balconies, piers, shutter colours) and colours on one floor or one unit.
   Each check gets its own fresh page (see the folder runner in ../smoke.mjs). The building is drawn with the app's own command runner; each option is
   then set through the Floors panel's real control (buttons data-bb="facset", sliders data-fo) where there is one, and the check reads what Building view draws.
   A floor's colour (level fcol) and a unit's colour (room fcol) have no panel control: they are set by the AI's floor and room commands, so those are used */
const BLD=(facade,opt)=>[{do:'plan',name:'Facade'},{do:'building',ceiling:2800,void:900,slab:250,parapet:1000,facade,facade_options:opt?{[facade]:opt}:undefined},{do:'add_floor',total:3},{do:'room',name:'A',x:0,y:0,w:20000,h:12000}];
const setup=async(pg,ev,cmds)=>{const err=await ev(pg,c=>window.__osp.aiRun(c).err,cmds);await pg.click('#vbld');await pg.waitForTimeout(1500);await ev(pg,()=>window.__osp.showBldPanel());await pg.waitForTimeout(400);return err};
const press=async(pg,kind,k,v)=>{const sel=`#p-bld button[data-bb="facset"][data-kind="${kind}"][data-k="${k}"][data-v="${v}"]`;await pg.waitForSelector(sel,{state:'visible',timeout:5000});await pg.click(sel);await pg.waitForTimeout(900)};
/* every mesh Building view draws, in the page: its geometry type and size (mm), colour (sRGB hex), whether it has a picture, its level (0 = lowest floor drawn) */
const scene=(pg,ev)=>ev(pg,()=>{const T=window.__osp.T3(),lv=T.group.children.filter(c=>c.isGroup&&c.children.length>5).sort((a,b)=>a.position.y-b.position.y),out=[];
  lv.forEach((g,i)=>g.traverse(m=>{if(!m.isMesh||!m.material||!m.material.color)return;const p=m.geometry.parameters||{};out.push({lv:i,t:m.geometry.type,w:Math.round((p.width||0)*1000),h:Math.round((p.height||0)*1000),d:Math.round((p.depth||0)*1000),fac:!!m.userData.fac,col:m.material.color.clone().convertLinearToSRGB().getHexString(),map:!!m.material.map,win:!!(m.material.map&&m.material.alphaTest),bays:m.material.userData&&m.material.userData.bays||0})}));return{levels:lv.length,m:out}});
const hexes=a=>[...new Set(a.map(x=>x.col))];
export const checks=[
/* balconies (Jeff, 11 Dec 2026): a slab a stride out with a solid front, along every side of every floor */
{id:'s-facx-balcony',name:'Facade balconies: Every floor in the Floors panel draws a balcony slab and front on each side of each floor; None takes them away',
  run:async(pg,{ev})=>{const d={};d.err=await setup(pg,ev,BLD('brick',{win:1}));
    const bal=s=>s.m.filter(x=>x.fac&&x.t==='BoxGeometry'&&((x.h===160&&x.d===1300)||(x.h===1050&&x.d===100)));
    d.before=bal(await scene(pg,ev)).length;await press(pg,'brick','bal',1);const s=await scene(pg,ev),b=bal(s);d.levels=s.levels;d.on=b.length;d.perLevel=[...Array(s.levels).keys()].map(i=>b.filter(x=>x.lv===i).length);
    d.opt=await ev(pg,()=>window.__osp.facOpt('brick','bal'));await press(pg,'brick','bal',0);d.off=bal(await scene(pg,ev)).length;
    return {pass:!d.err.length&&d.before===0&&d.opt===1&&d.levels===3&&d.perLevel.every(n=>n===8)&&d.off===0&&!pg.pe.length,detail:d}}},
/* piers up the wall in a colour of their own */
{id:'s-facx-piers',name:'Facade piers: the Pier spacing slider draws piers a stride apart up every side of every floor, in the Pier colour picked from its swatches',
  run:async(pg,{ev})=>{const d={};d.err=await setup(pg,ev,BLD('render',{win:1}));
    const piers=s=>s.m.filter(x=>x.fac&&x.t==='BoxGeometry'&&x.w===700&&x.d===600);
    d.before=piers(await scene(pg,ev)).length;
    await ev(pg,()=>{const e=document.querySelector('#p-bld input[data-fo="render.pier"]');[2000,3000].forEach(v=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))});e.dispatchEvent(new Event('change',{bubbles:true}))});await pg.waitForTimeout(900);
    let s=await scene(pg,ev),p=piers(s);d.opt=await ev(pg,()=>window.__osp.facOpt('render','pier'));d.n=p.length;d.perLevel=[...Array(s.levels).keys()].map(i=>p.filter(x=>x.lv===i).length);d.col0=hexes(p);
    /* a 20 x 12 m floor at 3 m: 6 or 7 along each long side, 3 or 4 along each short one */
    await ev(pg,()=>window.__osp.showBldPanel());await pg.waitForTimeout(300);await press(pg,'render','pc',6);s=await scene(pg,ev);p=piers(s);d.col1=hexes(p);
    return {pass:!d.err.length&&d.before===0&&d.opt===3000&&d.perLevel.length===3&&d.perLevel.every(n=>n>=16&&n<=24&&n===d.perLevel[0])&&d.col0.length===1&&d.col0[0]==='e9e9e6'&&d.col1.length===1&&d.col1[0]==='a83232'&&p.length===d.n&&!pg.pe.length,detail:d}}},
/* shutter colours on the colonial facade, and Mixed: one colour to a window, six in turn */
{id:'s-facx-shutters',name:'Facade shutters: Red in the Floors panel paints the colonial windows\' shutters red; Mixed gives six colours in turn along the wall',
  run:async(pg,{ev})=>{const d={};d.err=await setup(pg,ev,BLD('colonial',{win:1}));
    /* the window picture's colours: how many pixels near each wanted colour, and the picture's width in bays */
    const pic=want=>ev(pg,want=>{const T=window.__osp.T3();let m=null;T.group.traverse(o=>{if(!m&&o.isMesh&&o.material&&o.material.map&&o.material.alphaTest)m=o.material});if(!m)return null;
      const c=m.map.image,x=c.getContext('2d'),px=x.getImageData(0,0,c.width,c.height).data,h=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),W=want.map(h),n=W.map(()=>0);
      for(let i=0;i<px.length;i+=4)if(px[i+3]>200)W.forEach((w,k)=>{if(Math.abs(px[i]-w[0])<6&&Math.abs(px[i+1]-w[1])<6&&Math.abs(px[i+2]-w[2])<6)n[k]++});return{bays:m.userData.bays||1,w:c.width,n}},want);
    const MIX=['#2f8f5b','#e0b12f','#d9762f','#c23b3b','#3f6fa8','#7b4fa0'];
    await press(pg,'colonial','shc',3);d.red=await pic(['#a83232','#2f5d50']);d.optRed=await ev(pg,()=>window.__osp.facOpt('colonial','shc'));
    await ev(pg,()=>window.__osp.showBldPanel());await pg.waitForTimeout(300);await press(pg,'colonial','shc',5);d.mix=await pic(MIX);
    return {pass:!d.err.length&&d.optRed===3&&d.red&&d.red.bays===1&&d.red.n[0]>200&&d.red.n[1]===0&&d.mix&&d.mix.bays===6&&d.mix.w===256*6&&d.mix.n.every(v=>v>200)&&!pg.pe.length,detail:d}}},
/* a colour on one floor: the floor command's facade_colour (level fcol) */
{id:'s-facx-floor-colour',name:'Facade colour on one floor: Blue on L2 of a plain render building draws L2\'s outside walls blue and leaves L1 and L3 as they were',
  run:async(pg,{ev})=>{const d={};d.err=await setup(pg,ev,BLD('render').concat([{do:'floor',floor:'L2',facade_colour:9}]));
    const s=await scene(pg,ev),skin=s.m.filter(x=>x.t==='ShapeGeometry'&&!x.win&&x.col==='3f6fa8');d.levels=s.levels;d.blue=[0,1,2].map(i=>skin.filter(x=>x.lv===i).length);
    d.fcol=await ev(pg,()=>window.__osp.S().bld.levels.map(l=>l.fcol||0));
    return {pass:!d.err.length&&d.levels===3&&d.blue[0]===0&&d.blue[1]===4&&d.blue[2]===0&&d.fcol.join()==='0,9,0'&&!pg.pe.length,detail:d}}},
/* a colour on one unit: the room command's facade and facade_colour (room fcol) */
{id:'s-facx-unit-colour',name:'Facade colour on one unit: a brick unit in Terracotta beside a plain one is drawn terracotta on every floor, only along its own walls',
  run:async(pg,{ev})=>{const d={};d.err=await setup(pg,ev,BLD('render').concat([{do:'room',name:'Unit',x:20000,y:0,w:8000,h:12000,facade:'brick',facade_colour:5}]));
    const s=await scene(pg,ev),tc=s.m.filter(x=>x.t==='ShapeGeometry'&&x.map&&!x.win&&x.col==='b5563c');d.levels=s.levels;d.per=[0,1,2].map(i=>tc.filter(x=>x.lv===i).length);
    d.other=hexes(s.m.filter(x=>x.t==='ShapeGeometry'&&x.map&&!x.win&&x.col!=='b5563c'));
    d.fcol=await ev(pg,()=>{const r=window.__osp.floorRooms()[0].rooms;return window.__osp.S().objs.filter(o=>o.t==='room').map(o=>o.name+':'+(o.facade||'')+':'+(o.fcol||0))});
    /* the unit's three outside sides on each floor (the fourth is shared with the plain room) */
    return {pass:!d.err.length&&d.levels===3&&d.per.every(n=>n===3)&&!d.other.length&&d.fcol.includes('Unit:brick:5')&&!pg.pe.length,detail:d}}},
];
