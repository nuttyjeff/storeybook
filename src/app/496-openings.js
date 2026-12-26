/* ================= sliding, pocket and folding doors and plain openings: how they are drawn, and what is asked of a door in words =================
   The fields of a door are in 042-openings.js */
/* on the plan, in the door's own frame: the leaves shut or part folded, and an arrow the way they go */
function doorSVG(o){const L=doorOf(o),q=L?Object.assign({},o,L):o,w=o.w,d=o.d,hw=w/2,hd=d/2,l=doorLeaf(q),gl=q.glass?' style="fill-opacity:.15"':'',R=(x,y,a,b,s)=>`<rect class="b" x="${r1(x)}" y="${r1(y)}" width="${r1(a)}" height="${r1(b)}"${s||''}/>`,
    /* the ends of the wall, and nothing across it */jamb=`<path fill="#000" fill-opacity="0" d="M${-hw} ${-hd}H${hw}V${hd}H${-hw}Z"/><path class="d" d="M${-hw} ${-hd}V${hd}M${hw} ${-hd}V${hd}"/>`,
    arrow=(a,b,y)=>{const s=Math.sign(b-a),t=Math.min(70,Math.abs(b-a)/3);return`<path class="d" d="M${r1(a)} ${y}H${r1(b)}M${r1(b-s*t)} ${y-t*0.6}L${r1(b)} ${y}L${r1(b-s*t)} ${y+t*0.6}"/>`};
  if(l==='open')return jamb+`<path class="d" stroke-dasharray="${Math.max(40,w/24)} ${Math.max(30,w/32)}" d="M${-hw} ${-hd}H${hw}M${-hw} ${hd}H${hw}"/>`;
  if(l==='slide')return jamb+R(-hw,hd,w,45,gl)+`<path class="d" stroke-dasharray="60 45" d="M${-hw} ${hd+45}H${-hw-w}V${hd}"/>`+arrow(hw*0.5,-hw*0.5,hd+130);
  if(l==='pocket')return jamb+R(-hw-w*0.35,-22,w,44,gl)+`<path class="d" stroke-dasharray="60 45" d="M${-hw} ${-32}H${-hw-w-30}V32H${-hw}"/>`+arrow(hw*0.75,hw*0.1,hd+90);
  if(l==='slide2'){const n=doorLeaves(q),a=(w+60*(n-1))/n;return jamb+Array.from({length:n},(_,i)=>R(-hw+i*(a-60),i%2?2:-40,a,38,gl)).join('')+`<path class="d" d="M${-hw} ${-hd}H${hw}M${-hw} ${hd}H${hw}"/>`+arrow(hw*0.9,hw-a*0.8,hd+90)}
  /* fold: the leaves half folded, standing towards the hinge */
  const n=doorLeaves(q),p=w/n,x=p*0.8,y=p*0.6;let s=`M${-hw} ${hd}`;for(let i=1;i<=n;i++)s+=`L${r1(-hw+i*x)} ${r1(hd+(i%2?y:0))}`;return jamb+`<path class="d" d="${s}" style="stroke-width:1.8px"/><path class="d" stroke-dasharray="60 45" d="M${r1(-hw+n*x)} ${hd}H${hw}"/>`}
/* in 3D: each leaf on its own pivot, so walking can move it. f: 0 shut, 1 open. Says the pieces that move */
function doorModel(o,K){const{THREE,g,mat,s,dark,H}=K,l=doorLeaf(o),w=o.w,hw=w/2,hd=o.d/2,k=o.flip?-1:1,piv=[];
  if(l==='open'){/* a strip in the floor: there is nothing else to click on */const m=new THREE.Mesh(new THREE.BoxGeometry(w*s,6*s,o.d*s),mat(o.col||(dark?'#6b7178':'#c9c4ba'),{__hl:0.45}));m.position.set(0,3*s,0);m.receiveShadow=true;g.add(m);return piv}
  const col=()=>mat(o.col||(dark?'#b08a63':'#c9a37b'),{__hl:0.35}),leaf=(len,z,mv,dir)=>{const pv=new THREE.Group(),D=dir||1,me=new THREE.Mesh(new THREE.BoxGeometry(Math.max(1,len-10)*s,(H-10)*s,36*s),col());me.position.set(D*len/2*s,H/2*s,0);me.castShadow=true;me.receiveShadow=true;pv.position.z=z*s;pv.add(me);
      if(isGlassDoor(o))glassLeaf(o,pv,me,{len,dir:D},H-10,{THREE,mat,s,dark});else if(l!=='fold'){/* the pull */const h=new THREE.Mesh(new THREE.BoxGeometry(24*s,240*s,(l==='pocket'?38:56)*s),mat(dark?'#2b3138':'#3a434c',{__hl:0.35}));h.position.set((D>0?(k>0?len-90:90):-90)*s,Math.min(1050,H/2)*s,0);pv.add(h)}
      g.add(pv);piv.push({pv,mv:f=>mv(pv,f)})},x=(pv,v)=>{pv.position.x=v*s};
  if(l==='slide'){leaf(w,hd+25,(pv,f)=>x(pv,-hw-k*f*w));const r=new THREE.Mesh(new THREE.BoxGeometry(w*2*s,40*s,30*s),mat('#7d868e',{metalness:0.4,roughness:0.5}));r.position.set(-k*hw*s,(H+20)*s,(hd+25)*s);g.add(r)}
  else if(l==='pocket')leaf(w,0,(pv,f)=>x(pv,-hw-k*f*(w-60)));
  else if(l==='slide2'){const n=doorLeaves(o),a=(w+60*(n-1))/n;for(let i=0;i<n;i++){const j=k>0?i:n-1-i,at=-hw+j*(a-60),to=k>0?-hw:hw-a;leaf(a,(i%2?1:-1)*22,(pv,f)=>x(pv,at+(to-at)*f))}}
  else{const n=doorLeaves(o),p=w/n;for(let i=0;i<n;i++)leaf(p,hd-20,(pv,f)=>{const t=f*1.42,c=p*Math.cos(t),q=p*Math.sin(t);pv.position.set(k*(-hw+i*c)*s,0,(hd-20+(i%2?q:0))*s);pv.rotation.y=-k*(i%2?-t:t)},k)}
  return piv}
/* what is in the way when it is open: the leaves that stand behind each other, or folded up, still fill a part of it */
function doorBlocks(o,ds){const l=doorLeaf(o),hw=o.w/2,k=o.flip?-1:1;if(l==='open')return null;if(!ds)return null;if(!ds.open)return[-hw,hw];if(l==='slide2'){const n=doorLeaves(o),a=(o.w+60*(n-1))/n;return k>0?[-hw,-hw+a]:[hw-a,hw]}return null}
/* ---------- a door asked for in words ---------- */
const DOOR_WORDS=[['opening',/^(plain |cased )?opening|no.?door|gap|archway/],['folding',/fold/],['pocket',/pocket|cavity/],['sliding_double',/slid.*(double|two|2|pair|leaves|doors)|(double|two|2|pair).*slid/],['sliding',/slid/],['double',/double|pair|two/],['single',/single|swing|hinged|^door$/]];
const doorKindBy=v=>{const t=String(v||'').toLowerCase().replace(/[_-]+/g,' ').trim(),h=DOOR_WORDS.find(q=>q[1].test(t));return h?h[0]:null};
const doorWidthNo=(k,w)=>{const K=DOOR_KIND[k];return w>=K.lo&&w<=K.hi?'':`a ${k.replace('sliding_double','pair of sliding doors').replace('sliding','sliding door').replace(/^(single|double|pocket|folding)$/,'$1 door').replace(/^pair/,'pair')} can be ${fmt(K.lo)} to ${fmt(K.hi)} wide here, and this one is ${fmt(w)}. These are the app's own starting limits, not a rule`};
/* the rooms on the two sides of it, along its opening: {into, back}, each a list */
function doorRooms(o){const D=doorDir(o),R=S.objs.filter(q=>q.t==='room'),at=s=>{const L=new Set();[250,450].forEach(v=>[0,-0.3,0.3].forEach(u=>{const x=o.x+D.into[0]*s*(v+o.d/2)+D.along[0]*u*o.w,y=o.y+D.into[1]*s*(v+o.d/2)+D.along[1]*u*o.w;R.forEach(r=>{if(pointInPoly(x,y,r.pts))L.add(r)})}));return[...L]};return{into:at(1),back:at(-1)}}
/* put a door the way it was asked for. What cannot be done is thrown */
function doorOpensInto(o,v){const t=String(v==null?'':v).trim(),k=t.toLowerCase(),D=doorDir(o),c=DOOR_COMPASS[k];if(!t)throw new Error('opens_into needs a room, outside, or north, south, east or west');
  if(c){const q=c[0]*D.into[0]+c[1]*D.into[1];if(Math.abs(q)<0.35)throw new Error(`this door cannot open to the ${k}: its wall runs that way. It can open to the ${doorWay(D.into)} or the ${doorWay(D.into.map(n=>-n))}`);doorTurn(o,c);return}
  const N=doorRooms(o),is=r=>r.id===v||(r.name||'').trim().toLowerCase()===k,has=r=>(r.name||'').toLowerCase().includes(k),pick=f=>{const a=N.into.some(f),b=N.back.some(f);return a||b?{a,b}:null};
  if(/^(outside|outdoors)$/.test(k)&&!N.into.concat(N.back).some(is)){if(!N.into.length)return;if(!N.back.length){doorTurn(o,D.into.map(n=>-n));return}throw new Error('there is a room on both sides of this door, so it does not open to the outside')}
  const h=pick(is)||pick(has);if(!h)throw new Error(`${JSON.stringify(t.slice(0,60))} is on neither side of this door: there is ${N.into.concat(N.back).map(r=>r.name||'a room').join(' and ')||'no room'} there`);if(h.b&&!h.a)doorTurn(o,D.into.map(n=>-n))}
function doorHinge(o,v){const k=String(v==null?'':v).toLowerCase().trim();if(!canFlip(o))throw new Error(doorLeaf(o)==='open'?'an opening has no hinge':'a double door has a hinge on both sides');
  /* left and right are as you stand in the room it opens into and look at the door */if(k==='left'||k==='right'){if((k==='right')!==!!o.flip){if(o.flip)delete o.flip;else o.flip=true}return}
  const c=DOOR_COMPASS[k],D=doorDir(o);if(!c)throw new Error('hinge must be left or right, as seen from the room the door opens into, or north, south, east or west');const q=c[0]*D.hinge[0]+c[1]*D.hinge[1];if(Math.abs(q)<0.35)throw new Error(`the hinge cannot be to the ${k}: this wall runs the other way. It can be to the ${doorWay(D.hinge)} or the ${doorWay(D.hinge.map(n=>-n))}`);doorTurn(o,null,c)}
function doorHeight(o,v){if(v==='full'||v===0||/^(full|ceiling|full.height)$/i.test(String(v))){o.full=true;return}const n=+v;if(!isFinite(n)||n<600||n>12000)throw new Error('the height of a door must be from 600 to 12,000 mm, or "full" for up to the ceiling');o.h=Math.round(n);delete o.full}
/* an exit that slides or folds: no rule in use here says whether it may */
const doorExitSay=o=>o.exit&&/^(slide|slide2|pocket|fold)$/.test(doorLeaf(o))?`The exit at ${Math.round(o.x)},${Math.round(o.y)} is a ${doorKind(o).replace('_double','')} door. Whether an exit door may be of this kind is not checked here: ask a qualified person.`:'';
/* {"do":"door"}: made whole and measured before it is put on the plan, so a refused one leaves nothing behind */
function doorCmd(c,{put,not,info}){const say=c.kind!=null?doorKindBy(c.kind):null;if(c.kind!=null&&!say)throw new Error(`no kind of door called ${JSON.stringify(String(c.kind).slice(0,30))}: there is ${Object.keys(DOOR_KIND).join(', ')}`);
  const W0=c.width??c.w,wn=W0==null||W0===''?null:+W0;if(wn!=null&&!(wn>0))throw new Error('the width of a door must be a size in mm');const k=say||(wn>=1600?'double':'single'),w=wn==null?DOOR_KIND[k].w:Math.round(wn),bad=doorWidthNo(k,w);if(bad)throw new Error(bad);
  if(![c.x,c.y].every(v=>v==null||isFinite(+v)))throw new Error('a door needs x and y, the middle of the opening on the wall');
  const o=itemFromLib(LIB.find(l=>l.shape==='door'&&l.w===w)||aiLib('DR900')||defLib().find(l=>l.code==='DR900'),Math.round(aiNum(c.x,0)),Math.round(aiNum(c.y,0)),((aiNum(c.rotation,0)%360)+360)%360);o.name='';doorMake(o,k,w,c.glass===true||/glass|glazed/i.test(String(c.kind||'')));if(+c.leaves>=2&&/^(slide2|fold)$/.test(o.leaf))o.leaves=Math.min(12,Math.round(+c.leaves));if(c.label)o.label=String(c.label).slice(0,60);
  /* it lies in its wall: a door set across the wall it is on would leave a slot, and one beside it no gap at all */
  const wl=wallAt([o.x,o.y],400),at=`Door at ${o.x},${o.y}`;if(wl){const a=((Math.atan2(wl.b[1]-wl.a[1],wl.b[0]-wl.a[0])*180/Math.PI)%180+180)%180,off=Math.abs(Math.sin((o.r-a)*Math.PI/180));
      if(off>0.02){const was=c.rotation!=null;o.r=Math.round((Math.abs(((o.r-a)%360+540)%360-180)<=90?a:a+180)*10)/10;if(was&&off>0.25)info.push(`${at}: turned to lie in its wall, which runs at ${Math.round(a)} degrees.`)}
      if(wl.pd>1&&wl.pd<=400&&Math.abs(wl.pd)>2){const ux=(wl.b[0]-wl.a[0])/wl.L,uy=(wl.b[1]-wl.a[1])/wl.L,al=Math.max(0,Math.min(wl.L,wl.along));o.x=Math.round(wl.a[0]+ux*al);o.y=Math.round(wl.a[1]+uy*al);if(wl.pd>60)info.push(`${at}: moved ${Math.round(wl.pd)} mm on to its wall.`)}
      if(w>wl.L+20)not(`the door at ${o.x},${o.y} is ${fmt(w)} wide and its wall is ${fmt(wl.L)} long: it is drawn as wide as you said`)}
  else if(c.kind!=null||c.opens_into!=null||c.hinge!=null)not(`there is no wall within 400 mm of the door at ${o.x},${o.y}, so it stands free`);
  const tr=f=>{try{f()}catch(e){not(`door at ${o.x},${o.y}: ${e.message}`)}},hinge=c.hinge??c.slides_to;if(c.opens_into!=null)tr(()=>doorOpensInto(o,c.opens_into));if(hinge!=null)tr(()=>doorHinge(o,hinge));if(c.height!=null)tr(()=>doorHeight(o,c.height));
  if(c.exit===true)o.exit=true;const x=doorExitSay(o);if(x)info.push(x);put(o);return c.kind==null?'door':`${DOOR_KIND[k].n.toLowerCase()} ${w}`}
/* for a linked AI that reads the plan: how the door it sees opens */
const doorSay=o=>{const D=doorDir(o),l=doorLeaf(o);return l==='open'?'plain opening'+(o.full?', up to the ceiling':''):`${doorKind(o).replace('_double',', two or more leaves')}${o.glass?', glass':''}, opens to the ${doorWay(D.into)}${canFlip(o)?`, ${l?'leaves go':'hinge'} to the ${doorWay(D.hinge)}`:''}${o.full?', up to the ceiling':''}${o.exit?', exit':''}`};
/* ---------- the same door in a drawing file and in a building model ---------- */
/* lines of the door in its own frame, {p: points, closed}: the ends of the wall, the leaves, and the swing as short straight pieces */
function doorLines(o){const w=o.w,d=o.d,hw=w/2,hd=d/2,k=o.flip?-1:1,l=doorLeaf(o),L=[{p:[[-hw,-hd],[-hw,hd]]},{p:[[hw,-hd],[hw,hd]]}],box=(x,y,a,b)=>L.push({p:rectP(x,y,x+a,y+b),closed:true}),arc=(cx,r,s)=>{const p=[];for(let i=0;i<=12;i++){const t=i/12*Math.PI/2;p.push([cx+s*r*Math.sin(t),hd+r*Math.cos(t)])}L.push({p})};
  if(l==='open')L.push({p:[[-hw,-hd],[hw,-hd]]},{p:[[-hw,hd],[hw,hd]]});else if(l==='slide')box(-hw,hd,w,45);else if(l==='pocket')box(-hw-w*0.35,-22,w,44);
  else if(l==='slide2'){const n=doorLeaves(o),a=(w+60*(n-1))/n;for(let i=0;i<n;i++)box(-hw+i*(a-60),i%2?2:-40,a,38)}
  else if(l==='fold'){const n=doorLeaves(o),p=w/n,q=[[-hw,hd]];for(let i=1;i<=n;i++)q.push([-hw+i*p*0.8,hd+(i%2?p*0.6:0)]);L.push({p:q})}
  else if(o.shape==='door2'){[-1,1].forEach(s=>{L.push({p:[[s*hw,hd],[s*hw,hd+hw]]});arc(s*hw,hw,-s)})}
  else{L.push({p:[[-hw,hd],[-hw,hd+w]]});arc(-hw,w,1)}
  return L.map(q=>({closed:q.closed,p:q.p.map(v=>[v[0]*k,v[1]])}))}
const doorDxf=(o,poly)=>doorLines(o).forEach(q=>poly(toW(o,q.p),'DOORS',!!q.closed));
/* IFC says left and right as seen looking the way the door opens */
const doorIfc=o=>{const l=doorLeaf(o),s=o.flip?'LEFT':'RIGHT';return l==='slide'||l==='pocket'?'SLIDING_TO_'+s:l==='slide2'?'DOUBLE_DOOR_SLIDING':l==='fold'?'FOLDING_TO_'+s:o.shape==='door2'?'DOUBLE_DOOR_SINGLE_SWING':'SINGLE_SWING_'+s};
/* ---------- Details, for people ---------- */
const DOOR_PICK={single:'Swing, one leaf',double:'Swing, two leaves',sliding:'Sliding, along the wall',sliding_double:'Sliding, two or more leaves',pocket:'Sliding into the wall',folding:'Folding',opening:'Opening, no door'};
function doorPanel(o){const k=doorKind(o),l=doorLeaf(o),D=doorDir(o),rm=doorRooms(o).into.map(r=>r.name||'Room')[0];
  return`<div class="sec">Door</div><div class="fld"><label class="full">Opens by<select data-door="kind">${Object.keys(DOOR_PICK).map(q=>`<option value="${q}"${q===k?' selected':''}>${DOOR_PICK[q]}</option>`).join('')}</select></label>${/^(slide2|fold)$/.test(l)?`<label>Leaves<input type="number" min="2" max="12" step="1" data-door="leaves" value="${doorLeaves(o)}"></label>`:''}<label class="full" style="color:var(--ink)"><input type="checkbox" data-door="full"${o.full?' checked':''}> Up to the ceiling</label>${l==='open'?'':`<label class="full" style="color:var(--ink)"><input type="checkbox" data-door="glass"${isGlassDoor(o)?' checked':''}> Glass</label>`}</div>
    <p class="muted">${l==='open'?'Nothing closes this opening.':`${l&&l!=='fold'?'On the side of':'Opens into'} ${rm?esc(rm):'the '+doorWay(D.into)}${canFlip(o)?`, ${l?'leaves go':'hinge'} to the ${doorWay(D.hinge)}`:''}.`}</p>
    ${l==='open'?'':`<div class="row">${canFlip(o)?`<button class="btn sm" type="button" data-act="dflip">${l?'Leaves to the other side':'Hinge to the other side'} · X</button>`:''}<button class="btn sm" type="button" data-act="dswing">${l&&l!=='fold'?'Other side of the wall':'Swing the other way'} · Shift X</button></div>`}`}
$('#p-sel').addEventListener('change',e=>{const f=e.target.dataset&&e.target.dataset.door,o=selList()[0];/* another width: the name the app gave it, and the room it swings in, follow */if(e.target.dataset&&e.target.dataset.f==='w'&&isDoorItem(o)&&selList().length===1&&!doorWidthNo(doorKind(o),o.w)){doorMake(o,doorKind(o),Math.round(o.w),isGlassDoor(o));setTimeout(()=>{if(byId(o.id)===o){clashDirty=true;render();renderInspector()}},0);return}if(e.target.dataset&&e.target.dataset.f==='h'&&isDoorItem(o)&&o.full&&selList().length===1){/* a height of its own */delete o.full;setTimeout(()=>{render();renderInspector();schedule3D()},0);return}if(!f||!isDoorItem(o))return;e.stopImmediatePropagation();const again=()=>{markDirty();clashDirty=true;render();renderInspector();schedule3D()};
  if(f==='kind'){const k=e.target.value;checkpoint();/* a width that this kind cannot have goes to the nearest it can */const K=DOOR_KIND[k],w=Math.max(K.lo,Math.min(K.hi,o.w)),was=o.w,g=isGlassDoor(o);if(T3&&T3.doorState)delete T3.doorState[o.id];doorMake(o,k,w,g);if(w!==was)toast(`A door of this kind starts at ${fmt(K.lo)} and ends at ${fmt(K.hi)} mm wide, so it is ${fmt(w)} now`)}
  else if(f==='leaves'){const n=Math.round(num(e.target.value,0));if(!(n>=2&&n<=12)){toast('From 2 to 12 leaves');renderInspector();return}checkpoint();o.leaves=n}
  else{checkpoint();if(f==='full'){if(e.target.checked)o.full=true;else delete o.full}else doorMake(o,doorKind(o),o.w,e.target.checked)}again()},true);
feature({name:'openings',
  sets:[{k:'kind',on:'door',t:'text',n:30,put:(o,v)=>{const k=doorKindBy(v);if(!k)throw new Error('kind must be '+Object.keys(DOOR_KIND).join(', '));const b=doorWidthNo(k,o.w);if(b)throw new Error(b);doorMake(o,k,o.w,isGlassDoor(o))},say:'how a door opens: '+Object.keys(DOOR_KIND).join(', ')},
    {k:'hinge',on:'door',t:'text',n:20,put:(o,v)=>doorHinge(o,v),say:'the side of a door\'s hinge, or where its leaves go: left or right as seen from the room it opens into, or north, south, east or west'},
    {k:'opens_into',on:'door',t:'text',n:60,put:(o,v)=>doorOpensInto(o,v),say:'the room a door opens into, by name or id, or outside, north, south, east or west'},
    {k:'glass',on:'door',t:'yes',put:(o,v)=>{if(doorLeaf(o)==='open')throw new Error('an opening has no leaves');doorMake(o,doorKind(o),o.w,v)},say:'glass leaves in a door'},
    {k:'full_height',on:'door',t:'yes',put:(o,v)=>{if(v)o.full=true;else delete o.full},say:'a door or an opening that goes up to the ceiling'},
    {k:'leaves',on:'door',t:'num',lo:2,hi:12,whole:true,put:(o,v)=>{if(!/^(slide2|fold)$/.test(doorLeaf(o)))throw new Error('leaves is for sliding doors with two or more leaves and for folding doors');o.leaves=v},say:'how many leaves sliding or folding doors have'},
    {k:'h',on:'door',t:'num',lo:600,hi:12000,put:(o,v)=>doorHeight(o,v),say:'height of a door, mm'},
    {k:'w',on:'door',t:'num',lo:1,hi:1e6,put:(o,v)=>{const k=doorKind(o),b=doorWidthNo(k,v);if(b)throw new Error(b);doorMake(o,k,Math.round(v),isGlassDoor(o))},say:'width of a door, mm'}],
  clean:{item(o){const d=/^door2?$/.test(o.shape||'');if(o.leaf!=null&&(!d||!/^(slide|slide2|pocket|fold|open)$/.test(o.leaf)))delete o.leaf;if(o.leaves!=null&&!(d&&/^(slide2|fold)$/.test(o.leaf)&&Number.isInteger(o.leaves)&&o.leaves>=2&&o.leaves<=12))delete o.leaves;
    if(o.glass!=null&&!(d&&o.glass===true))delete o.glass;if(o.full!=null&&!(d&&o.full===true))delete o.full;/* a row's shape is not an item's: a plan made by hand or by a script */const L=doorOf(o);if(L){o.shape=L.shape;o.leaf=L.leaf;if(L.glass&&L.leaf!=='open')o.glass=true}}}});
