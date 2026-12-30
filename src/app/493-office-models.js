/* ================= office fit-out: glass doors, desk monitors and toilet cubicles =================
   Library items added with the sample office (22 Dec 2026), so that a glass partition has a glass door in it, a desk reads as a workplace and a toilet as a
   toilet. They are ordinary items: codes DG... (a door like any other, so walls open for it, escape routes go through it and the schedule counts it), MN27 and
   WCC... (a WC like any other, so pipes connect to it). The sizes are drawing defaults, not product sizes and not from a code. */
const isGlassDoor=o=>/^DG\d/.test(o.code||'')||o.glass===true,isCubicle=o=>/^WCC\d/.test(o.code||'');
/* one leaf: the timber slab becomes a pane, with a metal edge all round and a pull handle */
function glassLeaf(o,pv,slab,L,dh,K){const{THREE,mat,s,dark}=K,fr=mat(o.col||(dark?'#2b3138':'#3a434c'),{__hl:0.35}),w=L.len-10,at=v=>L.dir*(v+5);
  slab.material=mat('#a9d3ea',{transparent:true,opacity:0.3,roughness:0.08,metalness:0.1,depthWrite:false});slab.scale.z=0.3;slab.castShadow=false;slab.renderOrder=2;
  const bar=(a,b,y0,y1,z0,z1)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(Math.max(1,b-a)*s,(y1-y0)*s,(z1-z0)*s),fr);m.position.set(at((a+b)/2)*s,(y0+y1)/2*s,(z0+z1)/2*s);m.castShadow=true;pv.add(m)};
  bar(0,45,0,dh,-20,20);bar(w-45,w,0,dh,-20,20);bar(45,w-45,dh-60,dh,-20,20);bar(45,w-45,0,90,-20,20);bar(w-130,w-100,800,1300,20,60);bar(w-130,w-100,800,1300,-60,-20)}
/* on the plan: side panels, the door leaf ajar and the WC; the wall side is the top edge */
function cubicleSVG(o){const w=o.w,d=o.d,hw=w/2,hd=d/2,t=25,dw=Math.min(600,w-200),x0=-dw/2;
  return`<path class="b" d="M${-hw} ${-hd}H${hw}V${hd}H${-hw}Z" style="fill-opacity:.25"/><path class="b" d="M${-hw} ${-hd}h${t}V${hd}h${-t}ZM${hw-t} ${-hd}h${t}V${hd}h${-t}ZM${-hw} ${hd-t}H${x0}V${hd}H${-hw}ZM${x0+dw} ${hd-t}H${hw}V${hd}H${x0+dw}Z"/><path class="d" d="M${x0} ${hd-t}L${x0+dw*0.5} ${hd-t-dw*0.86}"/><rect class="b" x="-200" y="${-hd}" width="400" height="180" rx="30"/><ellipse class="b" cx="0" cy="${-hd+440}" rx="175" ry="260"/>`}
/* what stops the walker: the sides, the front beside the door, and the WC. One made too small to stand in stops the walker whole, as it did, so that nobody is caught inside */
function cubicleBlocks(o){const w=o.w,d=o.d,hw=w/2,hd=d/2,t=25,q=Math.min(600,w-200)/2,wc=-hd+640,R=WALK.R*2;if(q*2<R+20||hd-t-wc<R+20)return bodyLocal(o);
  return[rectP(-hw,-hd,-hw+t,hd),rectP(hw-t,-hd,hw,hd),rectP(-hw,hd-t,-q,hd),rectP(q,hd-t,hw,hd),rectP(-190,-hd,190,wc)]}
/* draws the item in 3D and says true, or leaves it (false) to the other shapes */
function officeModel(o,g,K){if(kitModel(o,g,K))return true;/* 495-office-kit.js */const mn=/^MN\d/.test(o.code||'');if(!mn&&!isCubicle(o))return false;const{M,box}=easeKit(g,K),w=o.w,d=o.d,hw=w/2,hd=d/2,H=Math.max(30,o.h||480);
  if(mn){/* faces +y, as a wall display does */const b=M(o.col||'#1b1f24'),y0=H*0.27;box(-hw,-20,hw,14,y0,H,b);box(-hw+12,14,hw-12,17,y0+16,H-12,M('#3f6f8f',{emissive:'#2b5876',emissiveIntensity:0.35}));box(-25,-45,25,-20,12,y0+60,M('#8c949b'));box(-hw*0.4,-hd,hw*0.4,hd*0.6,0,12,M('#8c949b'));return true}
  const p=M(o.col||'#cfd8d6'),T=1950,f=120,t=25,dw=Math.min(600,w-200),ch=M('#f4f6f7'),lid=M('#e3e8ea');
  box(-hw,-hd,-hw+t,hd,f,T,p);box(hw-t,-hd,hw,hd,f,T,p);box(-hw,hd-t,-dw/2,hd,f,T,p);box(dw/2,hd-t,hw,hd,f,T,p);
  /* the door stands ajar, inwards; in Walk it opens wide as one comes up to it and goes back behind one, as every door does (494-doors.js) */{const m=box(-dw/2,-9,dw/2,9,f,T-40,p),k=o.flip?-1:1,mv=v=>{const a=1.05+(Math.PI/2-1.05)*v;m.position.set(k*(-dw/2+Math.cos(a)*dw/2)*K.s,m.position.y,(hd-t-Math.sin(a)*dw/2)*K.s);m.rotation.y=k*a};
    if(WALK.on&&o.id){m.userData.moves=1;mv(drState(o.id).a/(Math.PI/2));T3.doorPiv[o.id]=[{mv}]}else mv(0)}
  /* the WC, against the back */box(-190,-hd,190,-hd+170,0,790,ch);box(-120,-hd+170,120,-hd+520,0,370,ch);box(-185,-hd+170,185,-hd+640,370,410,lid);return true}
