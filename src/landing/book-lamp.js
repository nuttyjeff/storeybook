/* =====================================================================================
   The table lamp (owner, 13 Dec 2026): a portable table lamp on the table beside the book's top left corner. It is the key light: the bulb under
   its domed opal shade lights the book. Its ball knob on top is the switch. Loaded with the rest of the book (landing.*.js), not in the page.
   The profile follows the owner's reference picture, measured in its pixels (x from the lamp's axis, y down from the top of the picture) and
   scaled so the lamp stands LAMP.h tall (about 30 cm), its shade about two thirds of that across.
   ===================================================================================== */
var LAMP={h:1.25,x:-.2,z:-1.56};
var LAMP_PX={foot:1148,top:52};
function lampS(){return LAMP.h/(LAMP_PX.foot-LAMP_PX.top);}
function lampY(py){return (LAMP_PX.foot-py)*lampS();}
/* the solid parts, as one outline (measured row by row from the picture, 13 Dec 2026) from the foot's middle up into the shade: the recessed
   foot ring, the base plate with its lip, the plate rising into the stem's long trumpet flare, the slender stem with its joint line about two
   thirds of the way down, widening again just under the shade */
var LAMP_BODY=[[0,1148],[143.5,1147],[183.5,1142],[189.5,1134],[190,1110],[191,1074],[228,1070],[239,1066],[239.5,1060],[238.5,1054],[222,1050],[181,1046],
  [159.5,1038],[145,1030],[131,1020],[109.5,1000],[94,980],[81,960],[70,940],[60,920],[52,900],[44,880],[38,860],[33,840],[29,820],[26,800],[24,780],[22,760],
  [21,735],[20,710],[20,687],[18.8,684],[18.8,681],[20,678],[20,660],[21,635],[22,610],[24,585],[26.5,560],[29,540],[33,520],[37.5,498],[39.5,490],[42.5,478],[46,466],[46,430]];
/* the shade: outside a half sphere ending in a thin lip, the inside a slightly smaller half sphere (where the light is) */
var LAMP_SHADE={cy:458,rx:361.5,ry:359,lip:3,t:5};
var LAMP_KNOB={cy:76,r:24.5};
/* the bulb: on the axis inside the shade, a little above its rim */
function lampBulb(){return [LAMP.x,lampY(LAMP_SHADE.cy-40),LAMP.z];}
function lampKnobTop(){return [LAMP.x,lampY(LAMP_KNOB.cy-LAMP_KNOB.r),LAMP.z];}
/* a solid of revolution about the y axis from an outline of [radius, height] points (world units); smooth normals; uv: (around, along) */
function lampLathe(m,pr,seg,flip){
  var i,j,n=pr.length,N=[];
  for(j=0;j<n;j++){var a=pr[Math.max(0,j-1)],b=pr[Math.min(n-1,j+1)],dr=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dr,dy)||1;N.push([dy/l*(flip?-1:1),-dr/l*(flip?-1:1)]);}
  for(i=0;i<seg;i++){var t0=i/seg*Math.PI*2,t1=(i+1)/seg*Math.PI*2,c0=Math.cos(t0),s0=Math.sin(t0),c1=Math.cos(t1),s1=Math.sin(t1);
    for(j=0;j<n-1;j++){var A=pr[j],B=pr[j+1],nA=N[j],nB=N[j+1];
      var p00=[A[0]*c0,A[1],A[0]*s0],p10=[A[0]*c1,A[1],A[0]*s1],p11=[B[0]*c1,B[1],B[0]*s1],p01=[B[0]*c0,B[1],B[0]*s0];
      var n00=[nA[0]*c0,nA[1],nA[0]*s0],n10=[nA[0]*c1,nA[1],nA[0]*s1],n11=[nB[0]*c1,nB[1],nB[0]*s1],n01=[nB[0]*c0,nB[1],nB[0]*s0];
      m.v(p00,n00,i/seg,j/n);m.v(p10,n10,(i+1)/seg,j/n);m.v(p11,n11,(i+1)/seg,(j+1)/n);m.v(p00,n00,i/seg,j/n);m.v(p11,n11,(i+1)/seg,(j+1)/n);m.v(p01,n01,i/seg,(j+1)/n);}}
}
function lampPx(pts){var s=lampS();return pts.map(function(p){return [p[0]*s,lampY(p[1])];});}
/* the meshes, about the lamp's own axis at the table's level: body (stem and base), shade outside (with its lip), shade inside, knob */
function lampMeshes(){
  var s=lampS(),S=LAMP_SHADE,K=LAMP_KNOB,i,out=[],inn=[],kn=[],body=new Mesh(),shO=new Mesh(),shI=new Mesh(),knob=new Mesh();
  lampLathe(body,lampPx(LAMP_BODY),48);
  for(i=0;i<=24;i++){var a=i/24*Math.PI/2;out.push([Math.sin(a)*S.rx,S.cy-Math.cos(a)*S.ry]);}
  out.push([S.rx,S.cy+S.lip]);out.push([S.rx-S.t,S.cy+S.lip]);
  lampLathe(shO,lampPx(out),72,true);
  for(i=24;i>=0;i--){var b=i/24*Math.PI/2;inn.push([Math.sin(b)*(S.rx-S.t),S.cy+S.lip-1-Math.cos(b)*(S.ry-S.t)]);}
  lampLathe(shI,lampPx(inn),72,true);
  /* the polished ball, its bottom just into the shade's crown */
  for(i=0;i<=20;i++){var c=i/20*Math.PI;kn.push([Math.sin(c)*K.r,K.cy+Math.cos(c)*K.r]);}
  lampLathe(knob,lampPx(kn),32);
  return {body:body,shadeOut:shO,shadeIn:shI,knob:knob};
}
