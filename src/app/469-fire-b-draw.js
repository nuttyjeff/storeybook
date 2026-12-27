/* ================= fire protection: symbols, 3D models and the buttons ================= */
/* Plan symbols in red (rule SVC-D03: rising mains, breeching inlets, alarm panels and call points are painted red). At least a few pixels across at any zoom, like the outlets (467).
   The shapes are this app's own simple signs, not taken from a standard */
const FIRE_COL='#c0271c';
function fireSVG(o){const m=fs(3.5),r=Math.max(Math.min(o.w,o.d)/2,m),w=Math.max(o.w/2,m*1.6),d=Math.max(o.d/2,m*0.8),sw=`stroke-width="${fs(1.2)}"`,col=o.col||FIRE_COL,st=`style="stroke:${col}"`,hit=`<circle r="${Math.max(w,r)+fs(2)}" fill="#000" fill-opacity="0"/>`,B=(x,y,X,Y)=>`<rect class="b dev" ${st} ${sw} x="${x}" y="${y}" width="${X-x}" height="${Y-y}"/>`,L=p=>`<path class="dev-l" ${st} ${sw} d="${p}"/>`,fill=(x,y,k)=>`<circle class="dev-f" style="fill:${col}" cx="${x}" cy="${y}" r="${k}"/>`;
  switch(o.shape){
    /* a cabinet with a reel in it */case'fhr':{const k=Math.min(w,Math.max(d,m))*0.8;return hit+B(-w,-d,w,d)+`<circle class="b dev" ${st} ${sw} r="${k}"/>`+fill(0,0,k*0.35)}
    /* a bottle with a hose */case'fex':return hit+`<circle class="b dev" ${st} ${sw} r="${r}"/>`+L(`M${-r*0.45} ${r*0.55}V${-r*0.25}H${r*0.45}V${r*0.55}ZM0 ${-r*0.25}V${-r*0.65}H${r*0.6}`);
    case'fcp':return hit+B(-r*1.2,-r*1.2,r*1.2,r*1.2)+fill(0,0,r*0.55);
    case'fbl':return hit+`<path class="b dev" ${st} ${sw} d="M${-r*1.2} ${-r*0.5}A${r*1.2} ${r*1.2} 0 0 0 ${r*1.2} ${-r*0.5}Z"/>`+fill(0,r*0.95,r*0.28);
    case'fsd':return hit+`<path class="b dev" ${st} ${sw} d="M${-r*0.5} ${-r}H${r*0.5}L${r*1.2} ${r}H${-r*1.2}Z"/>`+L(`M0 ${r*1.15}V${r*1.8}M${r*0.7} ${r*1.15}L${r*1.1} ${r*1.7}M${-r*0.7} ${r*1.15}L${-r*1.1} ${r*1.7}`);
    case'fap':return hit+B(-w,-d,w,d)+L(`M${-w*0.6} 0H${w*0.6}`)+fill(-w*0.75,0,d*0.35)+fill(w*0.75,0,d*0.35);
    /* a valve: two triangles point to point, and the outlet */case'flv':return hit+`<path class="b dev" ${st} ${sw} d="M${-r*1.2} ${-r*0.8}V${r*0.8}L${r*1.2} ${-r*0.8}V${r*0.8}Z"/>`+L(`M0 0V${r*1.5}M${-r*0.5} ${r*1.5}H${r*0.5}`);
    /* breeching inlet: a box with its inlets facing out */default:return hit+B(-w,-d,w,d)+[-0.6,-0.2,0.2,0.6].slice(...(o.w<450?[1,3]:[])).map(k=>fill(w*k,0,Math.min(d*0.45,w*0.14))).join('')+L(`M${-w*0.4} ${d}V${d*1.6}M${w*0.4} ${d}V${d*1.6}`)}}
/* a ring or disc facing the room, a bottle, a box: enough to know each at a glance in 3D and Walk */
function fireModel(o,g,K){if(!fireItem(o))return false;const{THREE,mat,s,dark}=K,M=(c,q)=>mat(c,Object.assign({},q||{},{__hl:0.3})),red=M(o.col||'#c3281d',{roughness:0.5}),blk=M('#22272c'),wht=M(dark?'#d9dde0':'#f6f7f7'),brs=M('#b08a3c',{metalness:0.6,roughness:0.35}),steel=M('#a9b0b6',{metalness:0.5,roughness:0.4}),w=o.w,d=o.d,h=Math.max(20,o.h||100),hw=w/2,hd=d/2;
  const add=(geo,m,x,y,z)=>{const e=new THREE.Mesh(geo,m);e.position.set(x*s,y*s,z*s);e.castShadow=true;e.receiveShadow=true;g.add(e);return e},box=(x0,z0,x1,z1,a,b,m)=>add(new THREE.BoxGeometry(Math.max(1,x1-x0)*s,Math.max(1,b-a)*s,Math.max(1,z1-z0)*s),m,(x0+x1)/2,(a+b)/2,(z0+z1)/2),
    cy=(r,a,b,x,z,m,t)=>add(new THREE.CylinderGeometry((t==null?r:t)*s,r*s,Math.max(1,b-a)*s,20),m,x,(a+b)/2,z),cz=(r,a,b,x,y,m)=>{const e=new THREE.CylinderGeometry(r*s,r*s,Math.max(1,b-a)*s,24);e.rotateX(Math.PI/2);return add(e,m,x,y,(a+b)/2)};
  /* no wall behind it, as on the roof: a post down to the floor */if(o.post){const z=+o.z||0;box(-30,-hd-40,30,-hd,-z,h,steel);box(-150,-hd-120,150,hd,-z,-z+20,steel)}
  switch(o.shape){
    case'fhr':{const r=Math.min(hw,h/2);box(-60,-hd,60,-hd+40,h/2-90,h/2+90,steel);cz(r*0.82,-hd+60,hd-60,0,h/2,blk);cz(r,-hd+40,-hd+60,0,h/2,red);cz(r,hd-60,hd-40,0,h/2,red);cz(r*0.22,hd-40,hd,0,h/2,brs);break}
    case'fex':{const r=Math.min(hw,hd);cy(r,0,h*0.78,0,0,red);cy(r,h*0.78,h*0.86,0,0,red,r*0.35);cy(r*0.3,h*0.86,h*0.94,0,0,blk);box(-r*0.2,-r*0.2,r*0.9,r*0.2,h*0.92,h,blk);cy(r*0.14,h*0.25,h*0.9,r*1.05,0,blk);box(-r*0.6,r*0.96,r*0.6,r*1.02,h*0.3,h*0.6,wht);break}
    case'fcp':box(-hw,-hd,hw,hd,0,h,red);box(-hw*0.62,hd,hw*0.62,hd+3,h*0.25,h*0.75,wht);cz(hw*0.22,hd+3,hd+6,0,h/2,blk);break;
    case'fbl':cz(hw,hd*0.1,hd,0,h/2,red);cz(hw*0.55,-hd,hd*0.1,0,h/2,blk);cz(hw*0.15,hd,hd+8,0,h/2,steel);break;
    case'fsd':box(-hw,-hd,hw,0,0,h,red);cz(hw*0.8,0,hd*0.8,0,h*0.42,red);cz(hw*0.35,hd*0.8,hd,0,h*0.42,blk);box(-hw*0.6,0,hw*0.6,hd*0.6,h*0.8,h*0.98,M('#fff4f2',{emissive:'#ff5a4a',emissiveIntensity:0.5}));break;
    case'fap':box(-hw,-hd,hw,hd,0,h,red);box(-hw*0.8,hd,hw*0.8,hd+3,h*0.55,h*0.88,blk);box(-hw*0.8,hd,hw*0.8,hd+3,h*0.12,h*0.45,wht);for(let i=0;i<5;i++)cz(12,hd+3,hd+8,-hw*0.6+i*hw*0.3,h*0.36,red);break;
    case'flv':{const y=h*0.5,r=Math.min(hw,h/2)*0.55;cz(r*0.8,-hd,hd*0.2,0,y,red);cy(r,y-r*1.1,y+r*1.1,0,hd*0.1,red);cy(r*0.22,y+r*1.1,h*0.92,0,hd*0.1,steel);cy(hw*0.8,h*0.92,h,0,hd*0.1,red);cz(r*0.95,hd*0.2,hd,0,y,brs);break}
    default:{box(-hw,-hd,hw,hd*0.2,0,h,red);const n=w<450?2:4;for(let i=0;i<n;i++){const x=-hw+w*(i+0.5)/n;cz(Math.min(w/n*0.32,h*0.2),hd*0.2,hd,x,h*0.42,brs)}box(-hw*0.8,hd*0.2,hw*0.8,hd*0.2+4,h*0.74,h*0.92,wht)}}
  return true}
/* ---- the buttons, in the Services tool's Details ---- */
const FIRE_BTN=[['fire_all','Lay out all'],['fire_mains','Rising mains and inlets'],['fire_reels','Hose reels'],['fire_alarm','Fire alarm'],['fire_extinguishers','Extinguishers'],['fire_exits','Exit signs and lights']];
const FIRE_CODES=[['FEXT','Extinguisher'],['SD','Smoke detector'],['HD','Heat detector'],['FBELL','Bell'],['FSND','Sounder with light'],['FAP','Alarm panel'],['BRIN','Breeching inlet']];
/* take a library item in hand, as a click on its row does; also used by the command search (600) */
function libTake(l){if(is3D&&libCeil(l))set3D(false);if(!!P.rcp!==libCeil(l))setRCP(libCeil(l),true);placeLib=l;placeRot=0;placeFlip=false;setTool('place');renderLib()}
let fireNotes=[];
function fireToolHTML(){const sty='style="min-height:44px!important"';return`<div class="sec" id="fire-tool">Fire protection · all floors</div><p class="muted">Places rising mains with their landing valves and breeching inlets, hose reels, extinguishers, call points, sounders, the alarm panel and exit signs by the rules in use. Sprinklers have their own button above. It adds only what is missing, and one undo takes a run back. ${FIRE_ADV}</p>
    <div class="row" style="flex-wrap:wrap">${FIRE_BTN.map(([k,t],i)=>`<button class="btn sm${i?'':' primary'}" type="button" ${sty} data-firerun="${k}">${t}</button>`).join('')}</div>
    <div id="fire-notes" aria-live="polite">${fireNotes.map(t=>`<p class="muted">${esc(t)}</p>`).join('')}</div>
    <p class="muted">Place by hand. No rule in use says where detectors go, so the app neither places nor checks them:</p>
    <div class="row" style="flex-wrap:wrap">${FIRE_CODES.filter(([c])=>LIB.some(l=>l.code===c)).map(([c,t])=>`<button class="btn sm" type="button" ${sty} data-fireput="${c}">${t}</button>`).join('')}</div>`}
/* run one of the buttons: one undo step, and the tool stays as it was (as elecDo does, 467) */
function fireDo(which){if(!FIRE_STEP[which]&&which!=='fire_all')return null;if(roofMode){toast('Go to a floor first: fire protection works on the floors');return null}if(typeof AI!=='undefined'&&AI.pending){toast('Accept or undo the AI changes first');return null}const snap=snapState(),t0=tool,in0=P.insp;let R;
  /* pressing Fire alarm is asking for them, whatever the building is */try{R=fireRun(which,{all:which==='fire_alarm'})}catch(e){console.error(e);restoreState(snap);render();toast('The fire protection layout stopped: '+(e.message||e));return null}
  fireNotes=R.notes.concat(R.err.length?[`${R.err.length} could not be drawn: ${R.err.slice(0,3).join('; ')}`]:[]);if(R.n>0){pushPast(snap);future=[];markDirty()}clashDirty=true;svcClashDirty=true;if(tool!==t0)setTool(t0);if(P.insp!==in0){P.insp=in0;applyDrawers()}render();renderInspector();schedule3D();toast(R.n>0?`${R.n} fire protection item${R.n>1?'s':''} added. One undo takes it all back`:'Nothing to add');return R}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-firerun],[data-fireput]');if(!t)return;if(t.dataset.firerun)return void fireDo(t.dataset.firerun);const l=LIB.find(q=>q.code===t.dataset.fireput);if(l)libTake(l)});
