/* =====================================================================================
   The soft leather book's shape (owner, 13 Dec 2026: "copy the style of the sample book ... softer on the edges, i dont want those hard brass
   edges and rigid spine"), after the cognac sample folio: padded boards with a rolled edge all round, rounded corners, a gently domed cover and a
   rounded spine that curves into the boards. Built in a board's own frame: x from the spine (0) to the fore edge (W), y from the inner face (0)
   to the outer face (TC), z along the spine (-HC/2 .. HC/2). Loaded with the rest of the book (landing.*.js), not in the page.
   ===================================================================================== */
var SOFT={rc:.075,pil:.01,pw:.4,rr:TC/2};
/* how far a point lies inside the board's rounded outline (negative outside) */
function softIn(x,z){var rc=SOFT.rc,qx=Math.abs(x-W/2)-(W/2-rc),qz=Math.abs(z)-(HC/2-rc);
  return rc-Math.hypot(Math.max(qx,0),Math.max(qz,0))-Math.min(Math.max(qx,qz),0);}
/* the padding: the cover rises gently towards its middle, level where the rolled edge begins */
function softH(x,z){var u=Math.min(Math.max(softIn(x,z)/SOFT.pw,0),1);return SOFT.pil*u*u*(3-2*u);}
/* the rounded outline, anticlockwise from the spine side: points with their outward direction, close enough that the cover can bend */
function softOutline(){
  var rc=SOFT.rc,hz=HC/2,pts=[],k,cs=[[W-rc,-hz+rc,-Math.PI/2],[W-rc,hz-rc,0],[rc,hz-rc,Math.PI/2],[rc,-hz+rc,Math.PI]];
  for(var c=0;c<4;c++){var C=cs[c],N=c===3?cs[0]:cs[c+1];
    for(k=0;k<=12;k++){var a=C[2]+k/12*Math.PI/2;pts.push([C[0]+Math.cos(a)*rc,C[1]+Math.sin(a)*rc,Math.cos(a),Math.sin(a)]);}
    /* the straight run to the next corner */
    var a1=C[2]+Math.PI/2,sx=C[0]+Math.cos(a1)*rc,sz=C[1]+Math.sin(a1)*rc,ex=N[0]+Math.cos(a1)*rc,ez=N[1]+Math.sin(a1)*rc,L=Math.hypot(ex-sx,ez-sz),n=Math.max(1,Math.round(L/.05));
    for(k=1;k<n;k++){pts.push([sx+(ex-sx)*k/n,sz+(ez-sz)*k/n,Math.cos(a1),Math.sin(a1)]);}
  }
  return pts;
}
/* a face of the board inside the outline: a grid whose corner cells are pulled onto the rounded corners; y0 its level, up +1 or -1, dome
   whether it is padded (the cover's outer face) */
function softFace(m,y0,up,dome,uvf){
  var nx=50,nz=68,hz=HC/2,rc=SOFT.rc,i,j,G=[];
  function P(x,z){var cx=Math.min(Math.max(x,rc),W-rc),cz=Math.min(Math.max(z,-hz+rc),hz-rc),dx=x-cx,dz=z-cz,l=Math.hypot(dx,dz);
    if(l>rc){x=cx+dx*rc/l;z=cz+dz*rc/l;}
    var h=dome?softH(x,z):0,e=.004,n=[0,1,0];
    if(dome){n=vnorm([-(softH(x+e,z)-softH(x-e,z))/(2*e),1,-(softH(x,z+e)-softH(x,z-e))/(2*e)]);}
    return {p:[x,y0+up*h,z],n:[n[0]*up,n[1]*up,n[2]*up],uv:uvf(x,z)};}
  for(j=0;j<=nz;j++){G.push([]);for(i=0;i<=nx;i++){G[j].push(P(W*i/nx,-hz+HC*j/nz));}}
  for(j=0;j<nz;j++){for(i=0;i<nx;i++){var a=G[j][i],b=G[j][i+1],c=G[j+1][i+1],d=G[j+1][i];
    m.v(a.p,a.n,a.uv[0],a.uv[1]);m.v(b.p,b.n,b.uv[0],b.uv[1]);m.v(c.p,c.n,c.uv[0],c.uv[1]);m.v(a.p,a.n,a.uv[0],a.uv[1]);m.v(c.p,c.n,c.uv[0],c.uv[1]);m.v(d.p,d.n,d.uv[0],d.uv[1]);}}
}
/* the rolled edge: a half round from the outer face over to the inner face, the leather wrapping over the board, all the way round */
function softRim(m){
  var O=softOutline(),r=SOFT.rr,S=10,i,k;
  function V(b,a){var s=Math.sin(a),c=Math.cos(a);return {p:[b[0]+b[2]*r*s,TC/2+r*c,b[1]+b[3]*r*s],n:[b[2]*s,c,b[3]*s]};}
  for(i=0;i<O.length;i++){var b0=O[i],b1=O[(i+1)%O.length];
    for(k=0;k<S;k++){var a0=k/S*Math.PI,a1=(k+1)/S*Math.PI,A=V(b0,a0),B=V(b1,a0),C=V(b1,a1),D=V(b0,a1);
      m.v(A.p,A.n,0,a0/Math.PI);m.v(B.p,B.n,1,a0/Math.PI);m.v(C.p,C.n,1,a1/Math.PI);m.v(A.p,A.n,0,a0/Math.PI);m.v(C.p,C.n,1,a1/Math.PI);m.v(D.p,D.n,0,a1/Math.PI);}}
}
/* the spine: a soft round back from the back board up to the cover's hinge, its ends drawn in like a head cap */
function softSpine(m){
  var ry=HY/2,yc=HY/2,rx=.05,hz=HC/2-.02,NT=16,NZ=40,i,k,G=[];
  for(i=0;i<=NZ;i++){var z=-hz+2*hz*i/NZ,e=Math.max(0,(Math.abs(z)-(hz-.06))/.06),s=Math.sqrt(Math.max(0,1-e*e));G.push([]);
    for(k=0;k<=NT;k++){var t=k/NT*Math.PI,x=-rx*s*Math.sin(t),y=yc-ry*Math.cos(t);
      G[i].push({p:[x,y,z],n:vnorm([-Math.sin(t)/(rx*Math.max(s,.2)),-Math.cos(t)/ry,(e>0?Math.sign(z)*e*3:0)])});}}
  for(i=0;i<NZ;i++){for(k=0;k<NT;k++){var a=G[i][k],b=G[i+1][k],c=G[i+1][k+1],d=G[i][k+1];
    m.v(a.p,a.n,0,0);m.v(b.p,b.n,0,0);m.v(c.p,c.n,0,0);m.v(a.p,a.n,0,0);m.v(c.p,c.n,0,0);m.v(d.p,d.n,0,0);}}
}
/* raise a part that sits on the cover (the bolt's plate) onto the padding, vertex by vertex, or all of it by one amount */
function softSit(m,by){for(var i=0;i<m.d.length;i+=8){m.d[i+1]+=by===undefined?softH(m.d[i],m.d[i+2]):by;}return m;}
