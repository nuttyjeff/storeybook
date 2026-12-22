/* ================= sun / daylight study =================
   Screen-up is North, +X is East (adjustable with a north offset). Solar azimuth/elevation from latitude, date and local clock time (approx — a design aid, not an almanac). */
const SUN={on:false,month:new Date().getMonth(),day:21,min:720,lat:1.35,north:0};
const COMPASS=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
function dayOfYear(mon,day){const d=new Date(2025,mon,day);return Math.round((d-new Date(2025,0,0))/864e5)}
function sunPos(lat,doy,hour){
  const rad=Math.PI/180;const decl=23.45*Math.sin(rad*360*(284+doy)/365);
  const H=15*(hour-12);const la=lat*rad,de=decl*rad,ha=H*rad;
  const sinEl=Math.sin(la)*Math.sin(de)+Math.cos(la)*Math.cos(de)*Math.cos(ha);
  const el=Math.asin(Math.max(-1,Math.min(1,sinEl)));
  let az=Math.atan2(Math.sin(ha),Math.cos(ha)*Math.sin(la)-Math.tan(de)*Math.cos(la));/* from south, clockwise */
  az=(az/rad+180+360)%360;/* convert to from-north clockwise */
  return{az,el:el/rad};
}
function sunReadout(p){if(p.el<=0)return'Sun below the horizon (night)';const c=COMPASS[Math.round(p.az/22.5)%16];return`Sun from the ${c} (${Math.round(p.az)}°), ${Math.round(p.el)}° above horizon`}
/* bearing of screen-up, derived from the plan's north arrow */
const northUp=()=>((360-num(S.north,0))%360+360)%360;
function sunVec(az,el){const sa=(az-northUp())*Math.PI/180,e=el*Math.PI/180,ce=Math.cos(e);return[ce*Math.sin(sa),Math.sin(e),-ce*Math.cos(sa)]}
function applySun(){kick3D();
  if(!T3||!T3.renderer)return;const{THREE,dir,hemi,scene}=T3,s=0.001;const sg=T3.sunGroup;while(sg.children.length){const c=sg.children.pop();if(c.geometry)c.geometry.dispose();if(c.material)c.material.dispose()}
  const active=SUN.on&&is3D&&!WALK.on;
  if(!active){sg.visible=false;dir.visible=true;{const rl=is3D&&!WALK.on&&!bldView;dir.intensity=rl?ROOM_LIGHT.dir:0.7;hemi.intensity=rl?ROOM_LIGHT.hemi:0.8}dir.color.set(0xffffff);if(!WALK.on)scene.background=new THREE.Color(cssColor('--paper')).convertSRGBToLinear();const rd=$('#sun-read');if(rd)rd.textContent='';return}
  sg.visible=true;
  const doy=dayOfYear(SUN.month,SUN.day),hour=SUN.min/60,p=sunPos(SUN.lat,doy,hour);
  const[cx,cz]=T3.center||[0,0],span=T3.span||10,R=span*1.35;
  const v=sunVec(p.az,p.el);
  if(p.el>0){dir.visible=true;dir.position.set(cx+v[0]*R,v[1]*R,cz+v[2]*R);dir.target.position.set(cx,0,cz);dir.target.updateMatrixWorld();
    const k=Math.sin(Math.max(0,p.el)*Math.PI/180);dir.intensity=0.35+1.15*k;hemi.intensity=0.5;
    /* warm at low sun, white high */const warm=new THREE.Color().setHSL(0.11,0.6-0.5*k,0.5+0.45*k);dir.color.copy(warm);
    const sky=new THREE.Color().setHSL(0.58,0.45,0.18+0.42*k);scene.background=sky.convertSRGBToLinear();
  }else{dir.visible=false;dir.intensity=0;hemi.intensity=0.22;scene.background=new THREE.Color('#0b1016').convertSRGBToLinear()}
  /* sun disc */
  if(p.el>0){const disc=new THREE.Mesh(new THREE.SphereGeometry(span*0.03,20,16),new THREE.MeshBasicMaterial({color:0xffdf7a}));disc.position.set(cx+v[0]*R,v[1]*R,cz+v[2]*R);disc.userData.noExport=true;sg.add(disc);
    /* beam to building */const bg=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(cx+v[0]*R,v[1]*R,cz+v[2]*R),new THREE.Vector3(cx,span*0.12,cz)]);sg.add(new THREE.Line(bg,new THREE.LineBasicMaterial({color:0xffcf6a,transparent:true,opacity:0.5})))}
  /* day path arc: sample the whole day where the sun is up */
  const arc=[];for(let h=0;h<=24;h+=0.25){const pp=sunPos(SUN.lat,doy,h);if(pp.el<=0)continue;const vv=sunVec(pp.az,pp.el);arc.push(new THREE.Vector3(cx+vv[0]*R,vv[1]*R,cz+vv[2]*R))}
  if(arc.length>1){const ag=new THREE.BufferGeometry().setFromPoints(arc);sg.add(new THREE.Line(ag,new THREE.LineDashedMaterial({color:0xffb347,dashSize:span*0.03,gapSize:span*0.02,transparent:true,opacity:0.8})).computeLineDistances())}
  const rd=$('#sun-read');if(rd)rd.textContent=sunReadout(p);
  if(is3D&&!T3.raf)T3.renderer.render(scene,camera);
}
function sunBar(){const b=$('#v3-sun');if(!b)return;const show=is3D&&!WALK.on;b.style.display=show?'':'none';b.classList.toggle('on',SUN.on);$('#sun-bar').hidden=!(show&&SUN.on);placeSunBar()}
/* the sun bar sits just below the 3D toolbar however many rows that toolbar wraps to, so it never covers its buttons */
function placeSunBar(){const sb=$('#sun-bar'),v=$('#v3 .v3bar')||$('.v3bar');if(!sb||sb.hidden||!v||!v.offsetParent)return;const m=$('#main').getBoundingClientRect(),vr=v.getBoundingClientRect();const top=Math.round(vr.bottom-m.top+6);sb.style.top=top+'px';const bar=$('#mbar'),br=bar&&bar.offsetParent?bar.getBoundingClientRect():null;sb.style.maxHeight=Math.max(48,(br?br.top:m.bottom)-m.top-top-8)+'px';sb.style.overflowY='auto'
  /* keep it beside an open drawer rather than under it */
  const dl=$('#d-lib'),di=$('#d-insp'),vis=d=>d&&!d.hidden&&d.offsetParent&&getComputedStyle(d).display!=='none';const L=vis(dl)&&!PHONE()?dl.getBoundingClientRect().right-m.left+8:null,R=vis(di)&&!PHONE()?m.right-di.getBoundingClientRect().left+8:null;
  if(L!=null||R!=null){sb.style.left=(L!=null?L:12)+'px';sb.style.right=(R!=null?R:12)+'px';sb.style.transform='none';sb.style.maxWidth='none'}else{sb.style.left='';sb.style.right='';sb.style.transform='';sb.style.maxWidth=''}}
window.addEventListener('resize',()=>setTimeout(placeSunBar,60));

