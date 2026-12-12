/* smoke checks: the facade's extras (balconies, piers, shutter colours) and colours on one floor or one unit.
   Each check gets its own fresh page (see the folder runner in ../smoke.mjs). The building is drawn with the app's own command runner; each option is
   then set through the Floors panel's real control (buttons data-bb="facset", sliders data-fo) where there is one, and the check reads what Building view draws.
   A floor's colour (level fcol) and a unit's colour (room fcol) have no panel control: they are set by the AI's floor and room commands, so those are used */
const BLD=(facade,opt)=>[{do:'plan',name:'Facade'},{do:'building',ceiling:2800,void:900,slab:250,parapet:1000,facade,facade_options:opt?{[facade]:opt}:undefined},{do:'add_floor',total:3},{do:'room',name:'A',x:0,y:0,w:20000,h:12000}];
const setup=async(pg,ev,cmds)=>{const err=await ev(pg,c=>window.__osp.aiRun(c).err,cmds);await pg.click('#vbld');await pg.waitForTimeout(1500);await ev(pg,()=>window.__osp.showBldPanel());await pg.waitForTimeout(400);return err};
const press=async(pg,kind,k,v)=>{const sel=`#p-bld button[data-bb="facset"][data-kind="${kind}"][data-k="${k}"][data-v="${v}"]`;await pg.waitForSelector(sel,{state:'visible',timeout:5000});await pg.click(sel);await pg.waitForTimeout(900)};
/* every mesh Building view draws, in the page: its geometry type and size (mm), colour (sRGB hex), whether it has a picture, its level (0 = lowest floor drawn) */
const scene=(pg,ev)=>ev(pg,()=>{const T=window.__osp.T3(),lv=T.group.children.filter(c=>c.isGroup&&c.children.length>5).sort((a,b)=>a.position.y-b.position.y),out=[];
  lv.forEach((g,i)=>g.traverse(m=>{if(!m.isMesh||!m.material||!m.material.color)return;const p=m.geometry.parameters||{};out.push({lv:i,t:m.geometry.type,w:Math.round((p.width||0)*1000),h:Math.round((p.height||0)*1000),d:Math.round((p.depth||0)*1000),fac:!!m.userData.fac,/* a tinted picture carries its colour by name (the material's own colour is scaled to the picture's brightness) */col:m.material.userData&&m.material.userData.tint||m.material.color.clone().convertLinearToSRGB().getHexString(),map:!!m.material.map,win:!!(m.material.map&&m.material.alphaTest),bays:m.material.userData&&m.material.userData.bays||0})}));return{levels:lv.length,m:out}});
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
/* look fix (12 Dec 2026): a sliver of a window showed at the end of some walls (colonial, mixed shutters, the left end of a long side): one window centred on a short stretch of wall
   between the corner and a door was drawn a whole bay wide, so its shutters ran past the corner and over the door */
{id:'s-facx-window-ends',name:'Facade windows: no part of a facade window (glass, frame or shutter) is drawn past the end of its wall or over a door, on a colonial facade with mixed shutters and doors near the corners',
  run:async(pg,{ev})=>{const d={};d.err=await setup(pg,ev,[{do:'plan',name:'Ends'},{do:'building',ceiling:3200,void:800,slab:250,parapet:900,facade:'colonial',facade_options:{colonial:{win:1,shc:5}}},{do:'add_floor',total:2},
      {do:'room',name:'Hall',x:1250,y:800,w:37400,h:14300,floors:'L1-L2'},{do:'go_floor',floor:'L1'},{do:'door',x:3750,y:15100,width:900},{do:'door',x:35900,y:15100,width:900},{do:'door',x:1250,y:3300,width:900}]);
    Object.assign(d,await ev(pg,()=>{const T=window.__osp.T3(),THREE=window.THREE,cols=new Map(),bad=[];let n=0,seen=0;
      /* which columns of a window picture have anything drawn in them */const opaque=c=>{if(cols.has(c))return cols.get(c);const px=c.getContext('2d').getImageData(0,0,c.width,c.height).data,o=new Uint8Array(c.width);for(let x=0;x<c.width;x++)for(let y=0;y<c.height;y++)if(px[(y*c.width+x)*4+3]>127){o[x]=1;break}cols.set(c,o);return o};
      T.group.traverse(m=>{if(!m.isMesh||!m.material||!m.material.map||!m.material.alphaTest||m.geometry.type!=='BufferGeometry'||!m.parent)return;n++;
        const P=m.geometry.attributes.position,U=m.geometry.attributes.uv;if(!P||!U||P.count!==4)return;m.updateMatrixWorld(true);const w0=new THREE.Vector3(P.getX(0),P.getY(0),P.getZ(0)).applyMatrix4(m.matrixWorld),w1=new THREE.Vector3(P.getX(1),P.getY(1),P.getZ(1)).applyMatrix4(m.matrixWorld);
        /* its wall: the skin it sits 14 mm in front of */let skin=null,l0,l1;m.parent.children.forEach(k=>{if(skin||!k.isMesh||k.geometry.type!=='ShapeGeometry')return;k.updateMatrixWorld(true);const a=k.worldToLocal(w0.clone()),b=k.worldToLocal(w1.clone());if(Math.abs(Math.abs(a.z)-0.014)<0.003&&Math.abs(Math.abs(b.z)-0.014)<0.003&&Math.abs(a.y-b.y)<0.01){skin=k;l0=a;l1=b}});if(!skin)return;seen++;
        const sh=skin.geometry.parameters.shapes,S0=Array.isArray(sh)?sh[0]:sh,xs=S0.getPoints().map(p=>p.x),x0=Math.min(...xs)+0.17,x1=Math.max(...xs)-0.17,holes=S0.holes.map(h=>{const hx=h.getPoints().map(p=>p.x);return[Math.min(...hx),Math.max(...hx)]});
        const c=m.material.map.image,op=opaque(c),u0=U.getX(0),u1=U.getX(1),W=c.width;for(let k=0;k<=Math.ceil(Math.abs(u1-u0)*W);k++){const u=u0+(u1-u0)*Math.min(1,k/(Math.abs(u1-u0)*W)),col=Math.min(W-1,Math.floor((((u%1)+1)%1)*W));if(!op[col])continue;const x=l0.x+(l1.x-l0.x)*(u-u0)/(u1-u0);
          if(x<x0-0.01||x>x1+0.01||holes.some(h=>x>h[0]+0.01&&x<h[1]-0.01)){bad.push({x:+x.toFixed(3),wall:[+x0.toFixed(3),+x1.toFixed(3)],holes:holes.map(h=>h.map(v=>+v.toFixed(3)))});break}}});
      return{windows:n,matched:seen,bad:bad.slice(0,6)}}));
    return {pass:!d.err.length&&d.windows>=8&&d.matched===d.windows&&!d.bad.length&&!pg.pe.length,detail:d}}},
/* look fix (12 Dec 2026): a colour on a textured facade (brick, timber...) multiplied into a muddy dark tone */
{id:'s-facx-tint',name:'Facade colour on textured facades: Blue on brick, timber, stone, precast, metal and aluminium panel units comes out Blue on average (the picture\'s light and shade times the colour), not a dark muddy tone',
  run:async(pg,{ev})=>{const d={};const K=['brick','timber','stone','precast','metal','acp'];
    d.err=await setup(pg,ev,[{do:'plan',name:'Tint'},{do:'building',ceiling:3000,void:800,slab:250,parapet:900,facade:'render'},{do:'add_floor',total:2}].concat(K.map((k,i)=>({do:'room',name:k,x:i*8000,y:0,w:8000,h:8000,facade:k,facade_colour:9,floors:'L1-L2'}))));
    d.kinds=await ev(pg,K=>{const T=window.__osp.T3(),means=new Map(),lin=v=>v<=0.04045?v/12.92:Math.pow((v+0.055)/1.055,2.4),want=new window.THREE.Color('#3f6fa8').convertSRGBToLinear(),out={};
      const mean=img=>{if(means.has(img))return means.get(img);const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);const p=x.getImageData(0,0,c.width,c.height).data,r=[0,0,0];for(let i=0;i<p.length;i+=4)for(let k=0;k<3;k++)r[k]+=lin(p[i+k]/255);const n=p.length/4,m=r.map(v=>v/n);means.set(img,m);return m};
      T.group.traverse(o=>{if(!o.isMesh||o.geometry.type!=='ShapeGeometry'||!o.material||!o.material.map||o.material.alphaTest)return;const mt=o.material,m=mean(mt.map.image),eff=[mt.color.r*m[0],mt.color.g*m[1],mt.color.b*m[2]],
        /* how far the wall's average colour is from the colour chosen, as a fraction of it, channel by channel; metal darkens what it is given by its metalness */off=Math.max(...[want.r,want.g,want.b].map((w,k)=>Math.abs(eff[k]*(1-mt.metalness)-w)/w));
        const key=(mt.userData.tint||mt.color.clone().convertLinearToSRGB().getHexString())+'|'+mt.metalness;out[key]=Math.max(out[key]||0,+off.toFixed(3))});return out},K);
    const offs=Object.entries(d.kinds);d.worst=Math.max(...offs.map(e=>e[1]));
    return {pass:!d.err.length&&offs.length>=2&&offs.every(e=>e[0].startsWith('3f6fa8|'))&&d.worst<=0.15&&!pg.pe.length,detail:d}}},
/* look fix (12 Dec 2026): pale hairlines at the floor joints of a tall coloured facade seen from afar (the rooms' floors showed through the facade) */
{id:'s-facx-joints',name:'Facade floor joints: a 30-storey teal facade seen whole from afar, straight on and at an angle, shows no pale hairline between floors',
  timeout:120000,
  run:async(pg,{ev})=>{const d={};
    d.err=await ev(pg,c=>window.__osp.aiRun(c).err,[{do:'plan',name:'Joints'},{do:'building',ceiling:2800,void:900,slab:250,parapet:1000,facade:'render',facade_options:{render:{col:8,win:0}}},{do:'add_floor',total:30},{do:'room',name:'Tower',x:0,y:0,w:30000,h:20000,floors:'L1-L30'}]);
    await pg.click('#vbld');await pg.waitForTimeout(2500);
    /* a pale pixel with the facade's teal a few pixels above and below it: a hairline across the wall */
    const lines=(az,el,zoom)=>ev(pg,([az,el,zoom])=>{const T=window.__osp.T3(),c=T.controls.target.clone(),dd=T.camera.position.distanceTo(c)/zoom,a=az*Math.PI/180,e=el*Math.PI/180;T.camera.position.set(c.x+dd*Math.cos(e)*Math.sin(a),c.y+dd*Math.sin(e),c.z+dd*Math.cos(e)*Math.cos(a));T.camera.lookAt(c);T.controls.update();
      T.renderer.render(T.scene,T.camera);const src=T.renderer.domElement,cv=document.createElement('canvas');cv.width=src.width;cv.height=src.height;const x=cv.getContext('2d');x.drawImage(src,0,0);const W=cv.width,H=cv.height,p=x.getImageData(0,0,W,H).data;
      const at=(i,j)=>{const k=(j*W+i)*4;return[p[k],p[k+1],p[k+2]]},teal=q=>q[1]>q[0]+25&&q[2]>q[0]+25&&q[1]<200,pale=q=>q[0]>170&&q[1]>170&&q[2]>170;let n=0,wall=0;
      for(let j=6;j<H-6;j++)for(let i=0;i<W;i++){const q=at(i,j);if(teal(q))wall++;else if(pale(q)&&teal(at(i,j-5))&&teal(at(i,j+5)))n++}return{n,wall,dist:Math.round(dd)}},[az,el,zoom]);
    d.views=[await lines(25,10,1),await lines(0,3,1),await lines(40,20,0.7)];
    /* a hairline at every joint is thousands of pixels (5583, 4001, 4261 before the fix); a few stray ones are left from the depth buffer's precision at 370 m */
    return {pass:!d.err.length&&d.views.every(v=>v.wall>3000&&v.n<=60)&&!pg.pe.length,detail:d}}},
];
