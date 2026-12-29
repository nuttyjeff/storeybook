/* =====================================================================================
   Renderer 1: the WebGL scene. Its textures come from HTML-in-Canvas where the browser has it ("hic"), else from the painter ("raster")
   ===================================================================================== */
/* Paper under the pointer (owner, 12 Dec 2026): where the pointer is, the sheet lifts a little, and moving it sends out a soft, damped ripple
   (up to six at once), like paper disturbed by a breath. Heights are in world units (1 unit is about 240 mm at this folio's scale), measured in the
   sheet's own coordinates (across from the spine, along the spine). The vertex shader moves the surface; the fragment shader bends the normal by the
   same function, so the ripple shows as light moving across the paper and the foil. The sheet is held still at the spine. */
var RIP=`uniform vec4 uImp[6];uniform vec4 uPtr;uniform float uRipA;
float ripH(vec2 p){
  vec2 d=p-uPtr.xy;float h=uPtr.z*exp(-dot(d,d)*30.);
  for(int i=0;i<6;i++){vec4 m=uImp[i];if(m.w==0.)continue;
    float r=length(p-m.xy),x=(r-.08-m.z*.4)*4.6;
    h+=m.w*exp(-m.z*1.8)*exp(-x*x)*cos(x*3.2)/(1.+r*2.2);}
  return h*uRipA*smoothstep(0.,.18,p.x);
}`;
var VS=`#version 300 es
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNrm;layout(location=2) in vec2 aUV;layout(location=3) in vec3 aTan;
uniform mat4 uVP,uModel;uniform int uMode;uniform vec4 uCurve,uPage;uniform float uPageY,uSlide,uWarp;
out vec3 vW,vN,vT;out vec2 vUV,vL;
${RIP}
void main(){
  vec3 w,n,t,ap=aPos,an=aNrm;vec2 L=vec2(0.);
  if(uMode==1){ /* a sheet hinged on the spine whose angle changes along its width: the cover, the tracing sheet, and the bolt riding on the cover
                 (its rod drawn slid back towards the spine by uSlide) */
    float s=ap.x-uSlide,a=uCurve.z+uCurve.w*s,h=uCurve.w*s*.5,sc=abs(h)<1e-4?1.:sin(h)/h,am=uCurve.z+h;
    vec2 c=s*sc*vec2(cos(am),sin(am)),T=vec2(cos(a),sin(a)),N=vec2(-T.y,T.x);
    /* a board is never quite flat: a slight bow, highest mid-board, nothing at the spine or the edges */
    c+=ap.y*N+N*uWarp*sin(3.1416*clamp(ap.x/1.5,0.,1.))*cos(1.5708*clamp(ap.z/1.03,-1.,1.));w=vec3(uCurve.xy+c,ap.z);n=vec3(an.x*T+an.y*N,an.z);t=vec3(T,0.);L=vec2(s,ap.z);
  }else if(uMode==2){ /* the right-hand sheet: dips into the gutter, flattens and grows at the hand-over */
    float x=ap.x*uPage.y,sl=uPage.w/.16*exp(-x/.16);
    w=vec3(uPage.x+x,uPageY-uPage.w*exp(-x/.16),ap.z*uPage.z);n=normalize(vec3(-sl,1.,0.));t=normalize(vec3(1.,sl,0.));L=vec2(x,ap.z*uPage.z);
  }else if(uMode==3){w=ap;n=an;t=aTan; /* the bookmark ribbon and its tassel: moved every frame, in world coordinates, with their own thread direction */
  }else{w=(uModel*vec4(ap,1.)).xyz;n=mat3(uModel)*an;t=mat3(uModel)*vec3(1.,0.,0.);}
  if(uRipA!=0.){w+=n*ripH(L);}
  vW=w;vN=n;vT=t;vUV=aUV;vL=L;gl_Position=uVP*vec4(w,1.);
}`;
var FS=`#version 300 es
precision highp float;
in vec3 vW,vN,vT;in vec2 vUV,vL;
uniform int uMat;uniform sampler2D uTex,uTex2;uniform vec2 uTexel;uniform float uHasTex,uSU;
${RIP}
uniform vec3 uCam,uLight,uGlint,uAim;uniform float uLamp,uTime,uHand,uOpen,uMargin,uHover,uGlow;uniform vec4 uCover,uTable;uniform vec3 uHasp;
uniform vec4 uRib[24];uniform int uRibN;uniform vec4 uRibBB;uniform float uFine;uniform samplerCube uEnvC;uniform float uEnvOn,uWalOn;uniform sampler2D uWal;uniform sampler2D uShadow,uClothT;uniform mat4 uLVP;uniform vec4 uShP;uniform vec2 uDofP;uniform sampler2D uRugA,uRugN;uniform float uRugOn;uniform vec4 uLampP;
out vec4 o;
/* the lamp, the dark room, and the lamp as the book is seen under it (a little less orange, as the eye adapts),
   with a faint cool bounce from the room so the blue cloth stays blue */
/* (owner, 13 Dec 2026: more dramatic, the light on the book) a warm spot of about 2800 K from above left, aimed at the book; a very low,
   cool fill for the rest of the room; a faint cool kick from behind right that catches the cover's edges and the brass */
const vec3 WARM=vec3(1.,.8,.6);const vec3 AMB=vec3(.016,.015,.018);
const vec3 BOOK=vec3(1.,.88,.76);const vec3 FILL=vec3(.018,.026,.05);
const vec3 KICK=vec3(.42,.5,.66);const vec3 KDIR=vec3(.62,.36,-.7);
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+17.;a*=.5;}return s;}
/* two octaves: enough for slow wander and tone, at half the cost */
float fbm2(vec2 p){return .5*noise(p)+.25*noise(p*2.03+17.)+.2;}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
/* shadow of the turning cover: a ray to the lamp against the cover, solved in the plane across the spine */
float coverShadow(vec3 P){
  vec2 d=vec2(cos(uCover.z),sin(uCover.z)),e=uLight.xy-P.xy,q=uCover.xy-P.xy;
  float den=e.x*d.y-e.y*d.x;if(abs(den)<1e-5)return 1.;
  float a=(q.x*d.y-q.y*d.x)/den,b=(q.x*e.y-q.y*e.x)/den;
  if(a<=.002||a>=1.)return 1.;
  float z=P.z+a*(uLight.z-P.z),soft=.012+.45*a;
  float inb=smoothstep(-soft*.4,soft*.4,b)*(1.-smoothstep(uCover.w-soft,uCover.w+soft,b));
  return 1.-inb*(1.-smoothstep(1.03-soft,1.03+soft,abs(z)))*.82;
}
float bookShadow(vec3 P){
  float a=(.25-P.y)/(uLight.y-P.y);if(a<=0.)return 1.;
  vec3 q=P+a*(uLight-P);float soft=.02+.6*a;
  float inx=smoothstep(-.045-soft,-.045+soft,q.x)*(1.-smoothstep(1.5-soft,1.5+soft,q.x));
  return 1.-inx*(1.-smoothstep(1.03-soft,1.03+soft,abs(q.z)))*.8;
}
float haspShadow(vec3 P){ /* the bolt's keeper on the fore edge, where it stands on the table */
  vec2 d=max(abs(P.xz-vec2(uHasp.x,0.))-vec2(uHasp.y,.05),0.);float l=length(d);return 1.-uHasp.z*(.4*exp(-l*20.)+.3*exp(-l*80.));
}
/* the bookmark ribbon's shadow on the table: the ribbon's line as the lamp throws it (worked out per point on the CPU: where it lands, its height,
   its width), softer and fainter the higher the silk is */
float ribShadow(vec2 P){
  if(uRibN<2||length(P-uRibBB.xy)>uRibBB.z){return 1.;}
  float k=1.;
  for(int i=0;i<23;i++){if(i>=uRibN-1)break;vec4 a=uRib[i],b=uRib[i+1];
    vec2 ab=b.xy-a.xy,ap=P-a.xy;float t=clamp(dot(ap,ab)/max(dot(ab,ab),1e-6),0.,1.);float d=length(ap-ab*t),h=mix(a.z,b.z,t),w=mix(a.w,b.w,t)*.5;
    float soft=.006+.3*h;k*=1.-smoothstep(w+soft,w-soft*.5,d)*.62*exp(-h*5.);}
  return k;
}
/* the spot: its pool, soft-edged, on the book; very little spills past it */
float lampAt(vec3 P){
  /* the table lamp (owner, 13 Dec 2026): its bulb under the domed shade lights only what lies below the shade's rim, falling off with the
     square of the distance; a little more towards the book (the bulb's reflector), so the table's far edges still fall to dark */
  vec3 d=uLight-P;float r2=dot(d,d);vec3 l=normalize(-d);
  float dn=smoothstep(.03,.2,-l.y),c=dot(l,normalize(uAim-uLight)),k=mix(.16,1.,smoothstep(.62,.96,c));
  return 11.*dn*k/(r2+2.2); /* (the +1: a bulb of some size, so the lamp's own foot is not burnt white) */
}
/* with the lamp off: a faint cool moonlight from a window high on the right, so the book is still just there */
vec3 moon(vec3 N){return (1.-uLampP.z)*vec3(.012,.018,.034)*(.4+.6*max(dot(N,normalize(vec3(.5,1.,.35))),0.));}
/* the spot's shadow map: soft shadows whose penumbra widens with the distance from what casts them (PCSS: a blocker search, then a filter
   sized by it), from a lamp about 6 cm across. uShP: on, texel size, taps (low or high), the light's near and far planes are fixed */
float lz(float z){float n=.2,f=12.,zn=z*2.-1.;return 2.*n*f/(f+n-zn*(f-n));} /* depth in the map back to distance from the lamp */
float shadowAt(vec3 P,vec3 N){
  if(uShP.x<.5){return 1.;}
  vec4 c=uLVP*vec4(P+N*.006,1.);vec3 q=c.xyz/c.w*.5+.5;
  if(q.x<.002||q.x>.998||q.y<.002||q.y>.998||q.z>=1.){return 1.;}
  float zr=q.z-.0004,tx=uShP.y,ang=hash(gl_FragCoord.xy)*6.2832,ca=cos(ang),sa=sin(ang);mat2 rot=mat2(ca,sa,-sa,ca);
  vec2 PD[12];PD[0]=vec2(-.613,.617);PD[1]=vec2(.17,-.04);PD[2]=vec2(-.299,-.792);PD[3]=vec2(.645,.494);PD[4]=vec2(-.651,-.112);PD[5]=vec2(.421,-.669);
  PD[6]=vec2(-.05,.95);PD[7]=vec2(.95,-.12);PD[8]=vec2(-.94,.32);PD[9]=vec2(.21,.43);PD[10]=vec2(-.27,.15);PD[11]=vec2(.12,-.95);
  float sum=0.,n=0.;int T=int(uShP.z);
  for(int i=0;i<12;i++){if(i>=T){break;}float d=texture(uShadow,q.xy+rot*PD[i]*tx*22.).r;if(d<zr){sum+=d;n+=1.;}}
  if(n<.5){return 1.;}
  float dr=lz(zr),db=lz(sum/n),penW=.35*(dr-db)/db,texW=2.*dr*1.19*tx; /* a large source (about 20 cm): long soft penumbrae */
  float pen=clamp(penW/texW,1.5,30.);
  float lit=0.;
  for(int i=0;i<12;i++){if(i>=T){break;}vec2 o2=rot*PD[i]*tx*pen;lit+=step(zr,texture(uShadow,q.xy+o2).r);}
  return lit/float(T);
}
/* physically based specular: GGX distribution, Smith visibility, Schlick Fresnel (returns the BRDF times N.L) */
vec3 ggx(vec3 N,vec3 V,vec3 L,float r,vec3 F0){
  vec3 H=normalize(L+V);float NL=max(dot(N,L),0.),NV=max(dot(N,V),1e-3),NH=max(dot(N,H),0.),VH=max(dot(V,H),0.);
  float a=max(r*r,.002),a2=a*a,dd=NH*NH*(a2-1.)+1.,D=a2/(3.14159*dd*dd),k=a*.5,Vis=1./((NV*(1.-k)+k)*(NL*(1.-k)+k));
  return D*Vis*.25*(F0+(1.-F0)*pow(1.-VH,5.))*NL;
}
/* the round walnut table in plan: centre and radius in uTable */
float tableSD(vec2 p){return length(p-uTable.xy)-uTable.z;}




vec3 irr(vec3 N,vec3 P,float sh){return moon(N)+AMB*(.7+.3*N.y)+WARM*uLamp*lampAt(P)*max(dot(N,normalize(uLight-P)),0.)*sh;}
vec3 irrB(vec3 N,vec3 P,float sh){return moon(N)*1.5+FILL*(.6+.4*N.y)+BOOK*.95*uLamp*lampAt(P)*max(dot(N,normalize(uLight-P)),0.)*sh;}
/* the lamp's specular on a dielectric (cloth, paper): g is the old glossiness, turned into a roughness; k scales it */
vec3 spec(vec3 N,vec3 V,vec3 P,float sh,float g,float k){float r=clamp(sqrt(2./(g+2.))*1.2,.08,1.);
  return BOOK*uLamp*lampAt(P)*sh*ggx(N,V,normalize(uLight-P),r,vec3(.04))*3.14159*(k/.04)+KICK*ggx(N,V,KDIR,max(r,.35),vec3(.04))*3.14159*(k/.04)*.35;}
/* the room as a rough surface sees it: the lamp's lobe widened and the room averaged, by roughness (a cheap stand-in for a prefiltered map) */
vec3 envR(vec3 r,float rg);
vec3 env(vec3 r){
  float up=clamp(r.y*.5+.5,0.,1.);vec3 c=mix(vec3(.02,.014,.01),vec3(.42,.27,.13),up*up);
  c+=vec3(1.,.8,.5)*pow(max(dot(r,normalize(uLight-vW)),0.),9.)*.75*uLamp;
  c+=vec3(.5,.42,.3)*smoothstep(.2,.9,sin(r.x*5.+r.z*3.)*.5+.5)*up*.35;return c;
}vec3 envR0(vec3 r,float rg);
vec3 envR(vec3 r,float rg){if(uEnvOn>.5){return textureLod(uEnvC,r,clamp(rg,0.,1.)*4.).rgb*uLamp;}return envR0(r,rg);}
vec3 envR0(vec3 r,float rg){
  float up=clamp(r.y*.5+.5,0.,1.);vec3 dif=mix(vec3(.012,.01,.009),vec3(.16,.1,.05),up)+vec3(1.,.8,.5)*.05*uLamp;
  vec3 sh=env(r);float w=smoothstep(.05,.6,rg);
  vec3 lobe=vec3(1.,.8,.5)*pow(max(dot(r,normalize(uLight-vW)),0.),mix(9.,2.,w))*.75*uLamp;
  return mix(sh,dif+lobe*.5,w);
}

/* brass: metallic, its roughness varying (wear, a few fingerprints, a slight patina in the hollows); the room, the lamp, the pointer's glint and
   the kick light in its reflection */
float MW=1.; /* how worn the metal is: 1 aged, near 0 freshly polished (the bolt and corners, owner 13 Dec 2026) */
vec3 metal(vec3 tint,vec3 N,vec3 V,vec3 P,float sh,float gloss){
  float r=clamp(sqrt(2./(gloss+2.))*1.4,.07,.6)+MW*(.1*(fbm2(P.xz*38.+P.y*11.)-.45)+.16*smoothstep(.6,.82,noise(P.xz*21.+P.y*7.+3.)));
  vec3 R=reflect(-V,N),F0=tint*1.25;float NV=max(dot(N,V),1e-3);
  vec3 Fe=F0+(1.-F0)*pow(1.-NV,5.)*(1.-r);
  vec3 c=envR(R,r)*Fe;
  /* brushed: a highlight stretched across the brushing (the board's length) */
  vec3 Tb=normalize(vT),Hh=normalize(normalize(uLight-P)+V);float th=dot(Tb,Hh);
  c+=tint*BOOK*uLamp*lampAt(P)*sh*pow(max(1.-th*th,0.),24./(r+.05))*max(dot(N,normalize(uLight-P)),0.)*.35;
  c+=BOOK*uLamp*lampAt(P)*sh*ggx(N,V,normalize(uLight-P),r,F0)*3.14159;
  c+=vec3(1.,.93,.8)*ggx(N,V,normalize(uGlint-P),r*.8,F0)*1.2;
  c+=KICK*ggx(N,V,KDIR,r,F0)*3.14159*.6;
  /* polished metal shows the bright room above it (a soft overhead glow), so fresh brass reads as bright metal, not bronze */
  c+=mix(F0*F0,vec3(.9,.8,.6),.3)*smoothstep(.1,.85,R.y)*(1.-MW)*.45*uLamp;
  return c*(1.-.25*MW*smoothstep(.55,.85,noise(P.xz*9.+5.))*vec3(1.,.9,.95)); /* patina */
}
/* silver foil: a paler, greyer reflection of the room than brass gets, a broad sheen and a highlight. Toned down (owner's review, 12 Dec 2026):
   a dimmer, greyer reflection and a darker body, so between highlights it reads as metal rather than white print */
vec3 silver(vec3 N,vec3 V,vec3 P,float sh,float gloss){
  vec3 r=reflect(-V,N);float fr=pow(1.-max(dot(N,V),0.),5.);
  vec3 H=normalize(normalize(uLight-P)+V),H2=normalize(normalize(uGlint-P)+V);
  vec3 e=env(r);e=mix(vec3(lum(e)),e,.3)*1.05+.012;
  float nh=max(dot(N,H),0.),la=uLamp*lampAt(P)*sh;
  vec3 F0=vec3(.9,.92,.95);float rr=clamp(sqrt(2./(gloss+2.))*1.5,.12,.5);
  vec3 c=e*(.42+.6*fr)+vec3(1.,.93,.84)*la*ggx(N,V,normalize(uLight-P),rr,F0)*3.14159*.55;
  c+=vec3(1.,.98,.95)*ggx(N,V,normalize(uGlint-P),rr*.8,F0)*1.1+KICK*ggx(N,V,KDIR,rr,F0)*1.2;
  return c*vec3(.72,.75,.8)*1.25;
}
/* a restrained grade after the filmic curve: a touch of contrast, blacks deep but lifted off zero */
vec3 grade(vec3 c){c=mix(c,c*c*(3.-2.*c),.12);return c*.988+vec3(.011,.0085,.0075);}
float ridged(vec2 p){return 1.-abs(2.*noise(p)-1.);}
float pebble(vec2 p){return ridged(p)*.6+ridged(p*2.3+7.)*.3+noise(p*6.)*.1;}
/* cognac leather (owner, 13 Dec 2026): full-grain saddle tan with a natural patina (a mottle of darker and lighter areas, lighter worn highs),
   a fine pebble grain, a few soft creases; q is in the book's units (about 20 cm) */
float LCR,LSC;
vec3 leaCol(vec2 q,float wear){
  float m=fbm(q*1.6+3.),m2=fbm2(q*6.+11.),m3=noise(q*24.);
  vec3 c=mix(lin(vec3(.23,.095,.05)),lin(vec3(.47,.235,.13)),smoothstep(.15,.85,m));
  c*=.8+.3*m2+.07*m3;
  /* fine scuffs: short pale scratches in two directions, where the grain has been rubbed */
  vec2 s1=mat2(.8,.6,-.6,.8)*q,s2=mat2(.5,-.87,.87,.5)*q;
  float sc=smoothstep(.95,.995,ridged(s1*vec2(14.,140.)))*smoothstep(.72,.86,noise(s1*vec2(9.,3.)+3.))+smoothstep(.95,.995,ridged(s2*vec2(12.,150.)))*smoothstep(.74,.88,noise(s2*vec2(8.,3.)+9.));
  LSC=clamp(sc,0.,1.)*.7;c=mix(c,lin(vec3(.6,.4,.27)),LSC*.4);
  return mix(c,lin(vec3(.56,.33,.2)),clamp(wear,0.,1.)*.5);
}
vec3 leaN(vec3 N,vec3 T,vec3 B,vec2 q,float k){
  vec2 g=q*150.;float h=pebble(g),hx=pebble(g+vec2(.3,0.))-h,hy=pebble(g+vec2(0.,.3))-h;
  vec2 c=q*vec2(2.2,4.6)+vec2(fbm2(q*2.6),fbm2(q*2.6+5.))*1.6;float c0=ridged(c),cx=ridged(c+vec2(.015,0.))-c0,cy=ridged(c+vec2(0.,.015))-c0;
  LCR=smoothstep(.93,.99,c0)*smoothstep(.5,.72,noise(q*1.5+2.))*.8;
  return normalize(N-(T*hx+B*hy)*.22*k-(T*cx+B*cy)*LCR*2.*k);
}
/* the cover texture's three tones: gold foil (bright), leather (middle), the pressed drawing (dark) */
vec2 lmask(vec3 c){float l=lum(c);return vec2(smoothstep(.56,.7,l),smoothstep(.3,.17,l));}
vec3 tone(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
/* plain weave of bookcloth: height, its slope, and a per-thread shade */
/* the bookcloth's weave from its detail texture (made at start-up, clothTexture in book-gl.js): height, slope across and along, and the
   shade of the thread on top; 32 threads to a tile, mipmapped, so at a distance it averages out instead of shimmering */
vec4 clothT(vec2 wp){vec4 c=texture(uClothT,wp/32.);return vec4(c.b,(c.r-.5)*6.,(c.g-.5)*6.,c.a);}
vec4 weave(vec2 wp){
  vec2 c=floor(wp),f=fract(wp);float chk=mod(c.x+c.y,2.);
  float sx=sin(3.1416*f.x),sy=sin(3.1416*f.y),cx=cos(3.1416*f.x),cy=cos(3.1416*f.y);
  float h=mix(sy*(.78+.22*sx),sx*(.78+.22*sy),chk);
  vec2 dh=mix(vec2(.69*cx*sy,3.1416*cy*(.78+.22*sx)),vec2(3.1416*cx*(.78+.22*sy),.69*cy*sx),chk);
  float thr=hash(chk<.5?vec2(c.y,3.):vec2(c.x,7.));
  return vec4(h,dh,thr);
}
void main(){
  vec3 N=normalize(vN);vec3 V=normalize(uCam-vW);
  /* the ripple's slope, per pixel, so the light moves smoothly across it whatever the mesh */
  vec3 N0=N;if(uRipA!=0.){float e=.004,h0=ripH(vL);N=normalize(N-normalize(vT)*(ripH(vL+vec2(e,0.))-h0)/e-vec3(0.,0.,1.)*(ripH(vL+vec2(0.,e))-h0)/e);}
  float front=step(0.,dot(N,V));if(uMat==7&&front<.5){N=-N;N0=-N0;}
  vec3 L=normalize(uLight-vW);
  vec3 T=normalize(vT)*uSU,B=vec3(0.,0.,-1.);
  vec3 col=vec3(0.),raw=vec3(0.);float alpha=1.,unlit=0.;
  if(uMat==10){ /* the floor: the rug (owner, 13 Dec 2026): a seamless image of a warm sand pile with ivory speckle and its normal map (src/landing/rug),
                     one tile about 1.3 m of rug. A second, rotated and larger sample blends in by a slow drift, so no repeat shows; a slow tint, a
                     few pale silky patches add the reference rug's character (no thin lines: the owner read them as hairs, 13 Dec 2026). The lamp's light shows the high and low pile */
    vec2 p=vW.xz;
    vec2 u1=p/5.6;mat2 rt=mat2(.799,.602,-.602,.799);vec2 u2=rt*p/6.7+vec2(.37,.71);
    float dr=smoothstep(.3,.7,fbm(p*.11+4.));
    vec3 alb=vec3(.8,.74,.65),tn=vec3(0.,0.,1.);
    if(uRugOn>.5){
      vec3 a1=texture(uRugA,u1).rgb,a2=texture(uRugA,u2).rgb;alb=mix(a1,a2,dr);
      vec3 n1=texture(uRugN,u1).xyz*2.-1.,n2=texture(uRugN,u2).xyz*2.-1.;n2.xy=n2.xy*rt; /* the second sample's slope, turned back */
      tn=normalize(mix(n1,n2,dr));
    }
    /* marbled cloud drifts, very low contrast: a domain-warped noise shifts the tone between a soft taupe and a paler sand */
    vec2 wq=vec2(fbm(p*.3+1.),fbm(p*.3+7.));float marb=fbm(p*.62+wq*1.7)*.75+.25*fbm(p*1.6+wq);
    vec3 fl=lin(alb*vec3(.99,1.,1.02))*mix(vec3(.8,.79,.8),vec3(1.1,1.09,1.07),smoothstep(.22,.78,marb));
    /* pale silky patches: where the drift is palest, their edges broken up by the pile's own speckle */
    float spk=dot(alb,vec3(.33))+.25*(noise(p*60.)-.5)*(1.-smoothstep(.2,.8,length(fwidth(p))*60.));
    float silk=smoothstep(.53,.62,marb+(spk-.72)*.9);
    fl=mix(fl,lin(vec3(.95,.92,.86)),silk*.6);
    vec3 Nr=normalize(vec3(tn.x*1.3,tn.z,-tn.y*1.3)*mix(1.,.6,silk));
    float a=(-.08-vW.y)/(uLight.y-vW.y);vec2 q=p+a*(uLight.xz-p);float ts=smoothstep(-.25,.6,tableSD(q));if(uShP.x>.5){ts=min(ts,shadowAt(vW,vec3(0.,1.,0.)));}
    float d=tableSD(p),ao=mix(.45,1.,smoothstep(-.6,1.,d));
    float la=lampAt(vW),nl=max(dot(Nr,L)*.8+.2,0.); /* wool scatters light: a soft, wrapped falloff */
    /* the lamp's broad spill across the room, its pool where it falls, a soft fill: the rug is the palest large surface in the room */
    vec3 lit=moon(Nr)*.3*ao+AMB*1.*ao+WARM*uLamp*(la*.09+.004)*nl*mix(.15,1.,ts)+vec3(.022,.019,.016)*(.6+.4*Nr.y)*ao;
    col=fl*lit;
    /* a soft fibre sheen, stronger on the silky patches */
    col+=fl*WARM*uLamp*(la*.5+.12)*ts*pow(1.-max(dot(Nr,V),0.),2.)*(.12+.25*silk);
  }else if(uMat==0){ /* the round walnut table (owner, 13 Dec 2026, from the leather-folio picture): figured walnut, rich chocolate brown, long
                         gently wavy grain with darker streaks (a seamless veneer image, src/landing/walnut), under a deep satin-gloss finish */
    float top=step(.9,N.y);
    /* the grain runs diagonally to the book, at 45 degrees (owner, 13 Dec 2026); one tile of the veneer is about a metre of table */
    vec2 p=mat2(.7071,.7071,-.7071,.7071)*(vW.xz-uTable.xy);
    float zc=p.y;
    vec3 wt=uWalOn>.5?texture(uWal,p/2.8+vec2(.31,.17)).rgb:vec3(.27,.16,.09);
    vec3 wood=lin(max(mix(vec3(.19,.104,.074),wt,1.6),0.));float wl=dot(wt,vec3(.3,.59,.11));
    float lines=clamp((.2-wl)*5.,0.,1.),pores=0.;
    float xg=p.x;
    /* the edge: the same wood, its grain running round the table */
    if(top<.5){float an=atan(p.y,p.x)*uTable.z;wood=uWalOn>.5?lin(texture(uWal,vec2(an/4.2,vW.y*2.)).rgb)*.85:lin(vec3(.2,.11,.06));}
    float la=lampAt(vW),shb=uShP.x>.5?shadowAt(vW,N)*mix(1.,haspShadow(vW),.4):min(bookShadow(vW),coverShadow(vW))*haspShadow(vW)*ribShadow(vW.xz);
    float sh=mix(1.,shb,top);
    vec2 dd=max(abs(vW.xz-vec2(.72,0.))-vec2(.78,1.03),0.);float ao=(1.-.8*exp(-length(dd)*10.))*(1.-.4*exp(-length(dd)*60.)); /* plus a tight contact shadow where the book meets the table */
    float lr=length(vW.xz-uLampP.xy);ao*=(1.-.5*exp(-max(lr-.2,0.)*7.))*(1.-.5*smoothstep(.3,.215,lr)); /* the lamp's foot on the table */
    col=wood*(AMB*1.5*ao+moon(N)*ao+WARM*uLamp*la*.6*max(dot(N,L),0.)*sh);
    /* satin oil finish, physically based: the wood's own sheen (rough, about 0.4) and a thin clear coat over it (smoother); the grain and pores
       show through (the oil sits in them) */
    vec3 Nw=N;float fr=pow(1.-max(dot(Nw,V),0.),5.),gp=1.-pores*.6-lines*.45;vec3 H=normalize(L+V);
    vec3 lampC=WARM*uLamp*la*sh*3.14159;
    col+=lampC*(ggx(Nw,V,L,.6,vec3(.04))*gp*.8+ggx(Nw,V,L,.34,vec3(.04))*.12); /* a broad satin sheen where the light falls (the cognac picture's table) */
    col+=KICK*ggx(Nw,V,KDIR,.4,vec3(.04))*3.14159*.25;
    /* the room in the clear coat; near the book the book itself is what it reflects (a dark blue, slightly darkening the reflection) */
    vec3 R=reflect(-V,Nw),rc=envR(R,.22);
    vec3 bi=1./(R+1e-5),t0=(vec3(-.06,0.,-1.04)-vW)*bi,t1=(vec3(1.52,.29,1.04)-vW)*bi,tn=min(t0,t1),tf=max(t0,t1);
    float tin=max(max(tn.x,tn.y),tn.z),tout=min(min(tf.x,tf.y),tf.z);
    if(top>.5&&tout>max(tin,0.)&&tin<2.5){rc=mix(rc,lin(vec3(.45,.22,.1))*(FILL*8.+BOOK*uLamp*.25),.85);}
    col+=rc*(.01+.15*fr)*mix(1.,shb,.6)*top*(1.-lines*.4);
    /* the rounded edge: a soft sheen that runs along it, and a faint rim light so the table's outline holds against the rug */
    col+=(1.-top)*(lampC*ggx(N,V,L,.35,vec3(.04))+wood*.5*fr);
    col+=(1.-top)*vec3(1.,.72,.45)*.03*smoothstep(-.2,.7,N.y)*(.5+.5*fr);
    col+=wood*vec3(.2,.3,.5)*uGlow*.5*exp(-dot(vW.xz-vec2(.75,0.),vW.xz-vec2(.75,0.))*.5);
  }else if(uMat==1){ /* the cognac leather cover (owner, 13 Dec 2026). The real HTML cover gives three tones: leather, the drawing (debossed:
                         pressed in and burned dark brown) and the title (gold foil, slightly raised); the leather itself is drawn here */
    vec2 m0=lmask(texture(uTex,vUV).rgb),mL=lmask(texture(uTex,vUV-vec2(uTexel.x,0.)).rgb),mR=lmask(texture(uTex,vUV+vec2(uTexel.x,0.)).rgb);
    vec2 mD=lmask(texture(uTex,vUV-vec2(0.,uTexel.y)).rgb),mU=lmask(texture(uTex,vUV+vec2(0.,uTexel.y)).rgb);
    vec2 gg=vec2(mR.x-mL.x,mU.x-mD.x),gi=vec2(mR.y-mL.y,mU.y-mD.y);
    vec2 q=vUV*vec2(1.49,2.04);
    /* the board's rounded outline (book-shape.js: corners of 0.075), in the book's units: ed is how far inside it this point is */
    vec2 pp=vec2((vUV.x-.5)*1.5,(vUV.y-.5)*2.06),qq=abs(pp)-vec2(.675,.955);
    float ed=.075-length(max(qq,0.))-min(max(qq.x,qq.y),0.);
    /* hand stitching a few millimetres in from the rolled edge, following it round the corners, in matching tan thread: slanted stitches,
       the holes between them */
    float al=(qq.x>0.&&qq.y>0.?atan(qq.y,qq.x)*.045+pp.x+pp.y:(qq.x>qq.y?pp.y:pp.x))/.022,fa=fract(al),dl=(ed-.03)/.0035;
    float st=smoothstep(.9,.45,abs(dl+(fa-.4)*.5))*smoothstep(.02,.1,fa)*smoothstep(.76,.66,fa);
    float hole=smoothstep(.75,.25,length(vec2((fa-.86)*6.2,dl)))*(1.-st);
    float wear=smoothstep(.03,.0,ed)*(.55+.45*noise(q*60.))+.45*smoothstep(.58,.86,fbm(q*1.1+7.));
    vec3 alb=leaCol(q,wear);
    vec3 Nl=leaN(N,T,B,q,smoothstep(.05,.45,abs(dot(N,V)))); /* the grain fades out seen edge-on, where it would only alias into stripes */
    alb*=(1.-LCR*.12)*(1.-.18*smoothstep(3.,0.,abs(dl)));
    /* the drawing: pressed in, its walls catching the light; burned to a dark brown */
    Nl=normalize(Nl-(T*gi.x+B*gi.y)*.28);
    alb=mix(alb,lin(vec3(.15,.065,.03))*(.85+.3*noise(q*90.)),m0.y*.9);
    float sh=shadowAt(vW,N),nv=max(dot(Nl,V),0.);
    vec3 L1=normalize(uLight-vW),lc=BOOK*uLamp*lampAt(vW)*sh*3.14159;
    /* a soft waxy sheen (rough, about 0.55) and a slight oily highlight over it */
    vec3 cl=alb*irrB(Nl,vW,sh)+lc*(ggx(Nl,V,L1,.55,vec3(.04))*.8+ggx(Nl,V,L1,.3,vec3(.04))*(.25+.5*clamp(wear,0.,1.)))*(1.-m0.y*.4)*(1.-LSC*.5)
      +KICK*vec3(1.,.8,.6)*ggx(Nl,V,KDIR,.5,vec3(.04))*3.14159*.12+envR(reflect(-V,Nl),.55)*vec3(1.,.86,.72)*pow(1.-nv,4.)*.3;
    /* the thread: round, waxed linen */
    vec2 od=sign(pp)*(qq.x>0.&&qq.y>0.?normalize(qq):(qq.x>qq.y?vec2(1.,0.):vec2(0.,1.)));vec3 Nt=normalize(N+(T*od.x+B*od.y)*clamp(dl,-1.,1.)*.6);
    vec3 th=lin(vec3(.6,.42,.25))*irrB(Nt,vW,sh)+lc*ggx(Nt,V,L1,.4,vec3(.04))*.6;
    cl=mix(cl,th,st)*(1.-hole*.55);
    /* the title: gold foil, slightly raised, polished */
    vec3 Ng=normalize(N+(T*gg.x+B*gg.y)*.7+(T*(noise(q*300.)-.5)+B*(noise(q*300.+9.)-.5))*.05);
    MW=.4;vec3 cg=metal(vec3(.92,.68,.3),Ng,V,vW,sh,260.);MW=1.;
    col=mix(cl,cg,m0.x);
  }else if(uMat==2){ /* inside cover: cloth turn-ins, paper and cyanotype; samples the real HTML */
    vec3 t=texture(uTex,vUV).rgb;vec3 base=lin(t)*(.95+.09*fbm2(vUV*vec2(110.,150.)));
    float gut=mix(.55,1.,smoothstep(0.,.09,1.-vUV.x));
    col=base*irrB(N,vW,shadowAt(vW,N))*gut+spec(N,V,vW,1.,20.,.008)*gut;
    col+=base*vec3(.3,.45,.8)*uGlow*.2*smoothstep(.0,.6,vUV.x);
  }else if(uMat==3){ /* the right-hand drawing sheet: paper margin, sheet border, title strip, the live app inside */
    float m=uMargin;vec2 q=(vUV-m)/(1.-2.*m);
    vec2 ib=smoothstep(vec2(0.),vec2(.003),q)*smoothstep(vec2(0.),vec2(.003),1.-q);float inside=mix(ib.x*ib.y,1.,step(m,.0005));
    vec3 ac=texture(uTex,clamp(q,0.,1.)).rgb;
    vec3 paper=lin(vec3(.93,.94,.92))*(.95+.08*fbm2(vUV*vec2(50.,66.)));
    float ink=0.;
    if(m>.0005){
      vec2 pm=abs(q-.5)-.5;ink=smoothstep(.0045,.0015,abs(max(pm.x,pm.y)-.012));
      float bl=m-.012*(1.-2.*m);vec2 sq=(vUV-vec2(bl,.0065))/vec2(1.-2.*bl,bl-.0105);
      if(sq.x>0.&&sq.x<1.&&sq.y>0.&&sq.y<1.){ink=max(ink,texture(uTex2,sq).a);}
    }
    paper=mix(paper,lin(vec3(.09,.14,.23)),ink*.9);
    float sh=uShP.x>.5?shadowAt(vW,N):coverShadow(vW),gut=mix(.5,1.,smoothstep(0.,.15,vUV.x));
    vec3 lit=irrB(N,vW,sh)*gut;
    vec3 a=lin(ac);
    col=mix(paper*lit+spec(N,V,vW,sh,18.,.02),a*(lit*.62+vec3(.7)*uGlow)+spec(N,V,vW,sh,120.,.08),inside);
    /* the open book's page, under the pointer: a faint lift and glow, to say it can be clicked */
    col=col*(1.+.12*uHover)+vec3(.012,.02,.035)*uHover*inside;
    raw=ac;unlit=smoothstep(.15,.8,uHand)*inside;
  }else if(uMat==4){ /* the stack of drawing sheets at the edges */
    float l=hash(vec2(floor(vW.y*900.),2.));
    float sh=uShP.x>.5?shadowAt(vW,N):min(coverShadow(vW),1.);
    /* paper seen edge-on: sheet lines, a fine fibrous tooth, the block a touch darker towards the board, and a rough paper sheen */
    float fib=noise(vec2((vW.x+vW.z)*260.,vW.y*1800.));
    col=lin(vec3(.9,.9,.87))*(.8+.2*l)*(.93+.1*fib)*mix(.85,1.,smoothstep(.04,.12,vW.y))*(irrB(N,vW,sh)+vec3(.3,.26,.2)*uLamp)+spec(N,V,vW,sh,4.,.03); /* plus the warm light the table and room throw back */
  }else if(uMat==5){ /* brass: the bolt (plate, guides, rod, keeper) and the corners */
    float e=1.;vec3 Nb=N;float pat=fbm(vW.xz*14.+vW.y*9.);
    if(uHasTex>.5){
      float c0=texture(uTex,vUV).r,cx=texture(uTex,vUV+vec2(uTexel.x*2.,0.)).r,cy=texture(uTex,vUV+vec2(0.,uTexel.y*2.)).r;
      e=c0;Nb=normalize(N+(T*(cx-c0)+B*(cy-c0))*.9*step(.5,abs(N.y)+abs(N.x)));
    }
    Nb=normalize(Nb+vec3(noise(vW.xz*90.)-.5,0.,noise(vW.zx*90.+5.)-.5)*.07);
    /* fine scratches and brushing along the metal's length, seen only where they catch the light */
    vec3 Tm=normalize(vT);float scr=noise(vec2(dot(vW,Tm)*6.,dot(vW,cross(N,Tm))*900.))-.5;float sx=smoothstep(.42,.5,noise(vec2(dot(vW,Tm)*40.,dot(vW,cross(N,Tm))*260.)));
    Nb=normalize(Nb+cross(N,Tm)*(scr*.06+sx*.05)*.25);
    MW=.15;col=metal(vec3(.8,.58,.24),Nb,V,vW,shadowAt(vW,N),220.)*(.8+.2*pat)*mix(.2,1.,e);MW=1.;
    col+=vec3(.12,.08,.03)*AMB*3.;
    float band=exp(-pow((vUV.x-fract(uTime*.55)*1.8+.4)*5.,2.));
    col+=vec3(1.,.85,.55)*uHover*(.04+.5*band)*uHasTex*mix(.3,1.,e);
  }else if(uMat==6){ /* the same cognac leather: back board, spine, board edges (the rolled edges a little worn and lighter) */
    vec2 q=abs(N.y)>.5?vW.xz:(abs(N.x)>.5?vW.zy:vW.xy);
    vec3 Nl=leaN(N,T,B,q,.8*smoothstep(.05,.45,abs(dot(N,V))));vec3 alb=leaCol(q,.45*(1.-abs(N.y))+.3*smoothstep(.58,.86,fbm(q*1.1+7.)))*(1.-LCR*.12);
    float sh=uShP.x>.5?shadowAt(vW,N):mix(1.,coverShadow(vW),uSU>.5?0.:1.);
    vec3 L1=normalize(uLight-vW),lc=BOOK*uLamp*lampAt(vW)*sh*3.14159;
    col=alb*irrB(Nl,vW,sh)+lc*(ggx(Nl,V,L1,.55,vec3(.04))*.8+ggx(Nl,V,L1,.3,vec3(.04))*.3);
  }else if(uMat==7){ /* tracing paper: frosted, translucent, graphite on the drawn side */
    vec4 t=texture(uTex,vUV);
    float ink=t.a*front;float lay=smoothstep(.8,1.,uOpen);
    float fr=pow(1.-abs(dot(N,V)),3.);
    vec3 sp=spec(N,V,vW,1.,40.,.05);
    vec3 sheet=lin(vec3(.95,.96,.955))*(irrB(N,vW,1.)+BOOK*uLamp*lampAt(vW)*max(dot(-N,L),0.)*.45)*(.94+.1*fbm(vUV*vec2(40.,52.)));
    col=mix(sheet,lin(vec3(.16,.18,.21))*irrB(N,vW,1.),ink*.9)+sp;
    alpha=clamp((.46+.1*fbm(vUV*vec2(9.,12.)))*(1.-.78*lay)+ink*.55+fr*.2*(1.-lay)+lum(sp)*.4*(1.-.7*lay),0.,1.);
  }
  else if(uMat>=11){ /* the table lamp: glossy opal lacquer (11 the stem and base, 12 the shade outside, 13 the shade inside), the polished ball (14) */
    vec3 Nn=dot(N,V)<0.?-N:N;float nv=max(dot(Nn,V),0.),fr=.04+.96*pow(1.-nv,5.),on=uLampP.z;
    vec3 base=lin(vec3(.88,.86,.79)),R=reflect(-V,Nn);
    if(uMat==14){MW=0.;col=metal(vec3(.78,.79,.8),Nn,V,vW,1.,900.);MW=1.;col+=lin(vec3(1.,.85,.62))*on*.25*smoothstep(-.2,-.9,R.y);}
    else if(uMat==13){ /* under the shade: lit by the bulb, a warm glow, brightest round the bulb */
      float rr=length(vW.xz-uLampP.xy);col=base*(moon(Nn)+AMB)+lin(vec3(1.,.84,.6))*on*(1.1+2.4*exp(-rr*rr*30.));
      raw=col;}
    else{
      float sh=uMat==11?.22:1.; /* the foot: the bulb's holder and the stem keep the light straight below off it */
      col=base*irr(Nn,vW,sh)+envR(R,.08)*fr*.9+lampAt(vW)*uLamp*sh*ggx(Nn,V,L,.1,vec3(.04))*3.14159+KICK*ggx(Nn,V,KDIR,.12,vec3(.04))*1.5;
      col+=base*(vec3(.012)+vec3(1.,.86,.66)*.09*on*uLamp)*(.5+.5*Nn.y); /* and the warm light the table throws back up onto it */
      /* the opal shade glows from inside when the lamp is on: brighter towards the rim, where the light reaches it most */
      if(uMat==12){float yy=clamp((vW.y-.83)/.28,0.,1.);col+=lin(vec3(1.,.83,.6))*on*(.05+.75*exp(-yy*5.))*(.6+.4*nv);}
    }
  }
  else if(uMat==8||uMat==9){ /* silk: the bookmark ribbon and the tassel's threads (8), the tassel's head with its gold-thread collar (9) */
    if(uMat==8){float ed=min(vUV.x,1.-vUV.x)/max(fwidth(vUV.x),1e-4);alpha=clamp(ed*1.2,0.,1.);}
    vec3 Ns=dot(N,V)<0.?-N:N;vec3 Tn=normalize(vT);
    float across=vUV.x,edge=smoothstep(.0,.08,across)*smoothstep(1.,.92,across);
    vec3 base=lin(vec3(.56,.07,.1))*(uMat==8?mix(.72,1.,edge):1.);
    if(uMat==8&&uHasTex>.5){Ns=normalize(Ns+cross(Tn,Ns)*(across-.5)*1.6);} /* a thread is round: its normal turns across it */
    float rb=.5+.5*sin(vUV.y*900.);base*=uMat==8&&uHasTex<.5?.94+.06*rb*uFine:1.;
    if(uMat==8&&uHasTex>.5){float th=abs(sin(across*6.2832*2.5+vUV.y*.7));base*=(.45+.5*sqrt(th))*.85;}
    /* the head: silk laid lengthwise over the mould, thread by thread */
    if(uMat==9){float rid=sin(vUV.y*6.2832*7.+vUV.x*6.2832*9.)*.6+.4*sin(vUV.y*6.2832*7.-vUV.x*6.2832*9.);Ns=normalize(Ns+cross(Tn,Ns)*rid*.5);base*=.82+.18*rid;} /* braided: crossing ridges */
    float la=lampAt(vW);
    float nl=dot(Ns,L),dif=max(nl,0.)*.85+max(-nl,0.)*.12;
    vec3 H=normalize(L+V);float th=dot(Tn,H),sinth=sqrt(max(0.,1.-th*th));
    float an=pow(sinth,70.)*.9+pow(sinth,12.)*.12;
    float ssh=shadowAt(vW,Ns);col=base*(AMB*2.4+FILL*.8+WARM*uLamp*la*dif*ssh)+WARM*uLamp*la*ssh*an*mix(base*3.,vec3(1.,.86,.8),.12)*.4;
    col+=base*pow(1.-max(dot(Ns,V),0.),3.)*.06*uLamp;
    /* satin: the room's light along the threads as the silk bends, and the pointer's glint */
    vec3 H2=normalize(normalize(uGlint-vW)+V),H3=normalize(vec3(0.,1.,0.)+V);float t2=dot(Tn,H2),t3=dot(Tn,H3);
    col+=mix(base*3.,vec3(1.,.85,.8),.08)*(pow(sqrt(max(0.,1.-t2*t2)),90.)*.12+pow(sqrt(max(0.,1.-t3*t3)),24.)*.015)*max(dot(Ns,vec3(0.,1.,0.))*.5+.5,0.);
    if(uMat==9){
      float band=0.;
      float wr=.6+.4*sin(vUV.x*520.);
      vec3 g=metal(vec3(.85,.62,.24),normalize(Ns+Tn*(wr-.6)*.4),V,vW,1.,40.)*(.55+.45*wr);
      col=mix(col,min(g,vec3(.8,.58,.25)),band);
    }
  }
  /* the ripple as moving light: the change in the lamp's light that the bent normal makes, and a soft sheen on the side that turns towards it.
     It also reaches the app page, which is drawn mostly as its own light */
  if(uRipA!=0.){vec3 Lr=normalize(uLight-vW),Hr=normalize(Lr+V);float rd=dot(N,Lr)-dot(N0,Lr),rh=max(dot(N,Hr)-dot(N0,Hr),0.);
    col=col*clamp(1.+rd*3.5,.78,1.5)+BOOK*uLamp*(max(rd,0.)*.55-min(rd,0.)*.0+lampAt(vW)*rh*.08);}
  col=grade(pow(tone(col*1.25),vec3(1./2.2)));
  col=mix(col,raw,unlit);
  /* fine film grain (about 1.5 %, finer in the shadows), which also keeps the dark gradients from banding */
  col+=(hash(gl_FragCoord.xy*.731+fract(uTime*7.13))-.5)*(.006+.014*sqrt(max(lum(col),0.)));
  /* depth of field (high tier): the circle of confusion goes out in alpha for the finishing pass (opaque surfaces only; blended ones keep it).
     uDofP: focus distance, strength */
  float coc=(length(uCam-vW)-uDofP.x)/length(uCam-vW)*uDofP.y;coc=clamp(coc<0.?coc*.35:coc,-1.,1.); /* nearer than the book: only a little softer */
  o=vec4(col,uMat==7||uMat==8?alpha:coc*.5+.5);
}`;
var VS_DUST=`#version 300 es
layout(location=0) in vec4 aSeed;uniform mat4 uVP;uniform float uTime,uPx;uniform vec3 uLight,uAim;out float vA;
void main(){
  vec3 p=vec3(mix(-2.6,3.4,aSeed.x),mix(.35,3.,aSeed.y),mix(-2.8,2.6,aSeed.z));
  p.x+=sin(uTime*.11+aSeed.w*40.)*.3+sin(uTime*.031+aSeed.y*9.)*.5;p.y+=sin(uTime*.07+aSeed.x*30.)*.25;p.z+=cos(uTime*.09+aSeed.w*20.)*.3;
  vec3 d=p-uLight;vec3 ax=normalize(uAim-uLight);float c=dot(normalize(d),ax);
  vA=smoothstep(.92,.99,c)*(.35+.65*abs(sin(uTime*(.3+aSeed.w)+aSeed.x*50.)))*(.4+.6*aSeed.w);
  gl_Position=uVP*vec4(p,1.);gl_PointSize=uPx*(2.+5.*aSeed.w)/gl_Position.w;
}`;
var FS_DUST=`#version 300 es
precision mediump float;in float vA;uniform float uK;out vec4 o;
void main(){float r=length(gl_PointCoord-.5);float a=smoothstep(.5,.05,r)*vA*uK;o=vec4(vec3(1.,.82,.58)*a,1.);}`;
var VS_VIG=`#version 300 es
out vec2 v;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));v=p*2.-1.;gl_Position=vec4(v,0.,1.);}`;
var FS_VIG=`#version 300 es
precision mediump float;in vec2 v;uniform float uK,uFade;out vec4 o;
void main(){float r=length(v*vec2(.82,.9));float k=mix(1.,1.-.6*smoothstep(.4,1.35,r),uK);o=vec4(vec3(k*uFade),1.);}`;
/* the finishing passes (high quality only): a 9-tap blur at quarter size, then the composite: a glow from the bright, saturated parts only (the lamp's
   light and the brass highlights, not the white paper), a gentle softening of the far table and room while the book is closed, and dither */
var FS_DEPTH=`#version 300 es
precision mediump float;out vec4 o;void main(){o=vec4(1.);}`;
/* screen-space ambient occlusion (scalable AO, at half size) from a depth pre-pass: positions from depth, normals from their slopes, a spiral
   of 12 samples within about 10 cm */
var FS_SAO=`#version 300 es
precision highp float;in vec2 v;uniform sampler2D uD;uniform vec2 uPx;uniform float uTn,uAsp;out vec4 o;
float lz(float z){float n=.3,f=60.;return 2.*n*f/(f+n-(z*2.-1.)*(f-n));}
vec3 pos(vec2 q){float z=lz(texture(uD,q).r);return vec3((q*2.-1.)*vec2(uTn*uAsp,uTn)*z,-z);}
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 q=v*.5+.5;vec3 P=pos(q);if(-P.z>40.){o=vec4(1.);return;}
  vec3 Nn=normalize(cross(pos(q+vec2(uPx.x,0.))-P,pos(q+vec2(0.,uPx.y))-P));
  float rad=.42/(-P.z*uTn)*.5,occ=0.,ga=hash(gl_FragCoord.xy)*6.2832;
  for(int i=0;i<12;i++){float t=(float(i)+.5)/12.;float an=float(i)*2.39996+ga;vec2 off=vec2(cos(an),sin(an))*rad*t;
    vec3 d=pos(q+off)-P;float dd=dot(d,d);occ+=max(dot(d,Nn)-.004*(-P.z),0.)/(dd+.01)*smoothstep(.36,.0,dd);}
  float ao=clamp(1.-occ/12.*1.6,0.,1.);o=vec4(ao,ao,ao,1.);}`;
/* the room the shiny things reflect, baked once into a small cube map with blurrier levels for rougher surfaces: dim warm walls, the lamp,
   a faint cool window-like glow to one side, a dark floor */
var FS_ENV=`#version 300 es
precision highp float;in vec2 v;uniform int uFace;uniform float uRough;uniform vec3 uLd;out vec4 o;
vec3 dirOf(vec2 p){if(uFace==0)return vec3(1.,-p.y,-p.x);if(uFace==1)return vec3(-1.,-p.y,p.x);if(uFace==2)return vec3(p.x,1.,p.y);if(uFace==3)return vec3(p.x,-1.,-p.y);if(uFace==4)return vec3(p.x,-p.y,1.);return vec3(-p.x,-p.y,-1.);}
vec3 room(vec3 r){float up=clamp(r.y*.5+.5,0.,1.);vec3 c=mix(vec3(.012,.009,.007),vec3(.09,.06,.035),up*up);
  float g=pow(max(dot(r,uLd),0.),mix(900.,8.,uRough));c+=vec3(1.,.8,.55)*g*mix(30.,1.2,sqrt(uRough));
  /* the key light is a large soft source (owner, 13 Dec 2026): a broad warm glow round it, which polished brass shows as a bright sheen */
  c+=vec3(1.,.84,.62)*smoothstep(.72,.95-uRough*.15,dot(r,uLd))*1.6;
  vec3 wd=normalize(vec3(-.85,.25,.45));float w=smoothstep(.86,.97-uRough*.2,dot(r,wd));c+=vec3(.08,.1,.14)*w;
  c+=vec3(.05,.035,.02)*smoothstep(.2,.9,sin(r.x*5.+r.z*3.)*.5+.5)*up*(1.-uRough);return c;}
void main(){vec3 d=normalize(dirOf(v));vec3 acc=vec3(0.);
  /* a few jittered directions around d stand in for the blur of a rough surface */
  vec3 t1=normalize(cross(abs(d.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),d)),t2=cross(d,t1);
  for(int i=0;i<16;i++){float a=float(i)*2.39996,rr=sqrt((float(i)+.5)/16.)*uRough*.9;acc+=room(normalize(d+(t1*cos(a)+t2*sin(a))*rr));}
  o=vec4(acc/16.,1.);}`;
var FS_BLUR=`#version 300 es
precision mediump float;in vec2 v;uniform sampler2D uS;uniform vec2 uDir;out vec4 o;
void main(){vec2 q=v*.5+.5;vec3 c=texture(uS,q).rgb*.227;
  c+=(texture(uS,q+uDir*1.385).rgb+texture(uS,q-uDir*1.385).rgb)*.316;
  c+=(texture(uS,q+uDir*3.231).rgb+texture(uS,q-uDir*3.231).rgb)*.07;o=vec4(c,1.);}`;
var FS_POST=`#version 300 es
precision highp float;in vec2 v;uniform sampler2D uS,uB,uAO;uniform float uBloom,uDof,uDofR,uAOk;uniform vec2 uPx;out vec4 o;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 q=v*.5+.5;vec4 C=texture(uS,q);vec3 c=C.rgb,b=texture(uB,q).rgb;
  /* depth of field: each pixel gathers from a disc (a golden-angle spiral of 24 taps) the neighbours whose own blur reaches it; a sharp
     surface in front is not smeared by the blurred background behind it. The blur circle comes from the scene (alpha), focused on the book */
  if(uDof>0.){
    float r0=abs(C.a*2.-1.)*uDofR*uDof;vec3 acc=c;float ws=1.,ga=hash(gl_FragCoord.xy)*6.2832;
    for(int i=0;i<24;i++){float t=(float(i)+.5)/24.,rad=sqrt(t)*uDofR*uDof,an=float(i)*2.39996+ga;vec4 Sm=texture(uS,q+vec2(cos(an),sin(an))*rad*uPx);
      float sc=abs(Sm.a*2.-1.)*uDofR*uDof,w=smoothstep(rad-1.,rad+.5,sc);if(Sm.a>C.a){w=min(w,smoothstep(rad-1.,rad+.5,r0));}acc+=Sm.rgb*w;ws+=w;}
    c=acc/ws;
  }
  /* ambient occlusion (from the half-size pass): creases where the book meets the table, under the bolt, round the tassel */
  if(uAOk>0.){c*=mix(1.,texture(uAO,q).r,uAOk);}
  /* a touch of lateral chromatic aberration towards the corners, as a real lens has */
  vec2 ca=(q-.5)*dot(q-.5,q-.5)*.006;c.r+=texture(uS,q+ca).r-C.r;c.b+=texture(uS,q-ca).b-C.b;
  float l=max(b.r,max(b.g,b.b)),s=(l-min(b.r,min(b.g,b.b)))/max(l,.001);
  c+=b*smoothstep(.6,.95,l)*smoothstep(.3,.62,s)*smoothstep(.04,.16,b.r-b.b)*uBloom; /* warm light only: brass and lamp, never the blue cyanotype */
  c+=(hash(gl_FragCoord.xy*.913)-.5)/255.;o=vec4(c,1.);}`;

/* small matrix kit */
function vsub(a,b){return[a[0]-b[0],a[1]-b[1],a[2]-b[2]];}
function vcross(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
function vdot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
function vnorm(a){var l=Math.sqrt(vdot(a,a))||1;return[a[0]/l,a[1]/l,a[2]/l];}
function vlerp(a,b,t){return[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];}
function persp(fy,asp,n,f){var t=1/Math.tan(fy/2);return[t/asp,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0];}
function lookAt(e,c,u){var z=vnorm(vsub(e,c)),x=vnorm(vcross(u,z)),y=vcross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-vdot(x,e),-vdot(y,e),-vdot(z,e),1];}
function mmul(a,b){var o=new Array(16),c,r;for(c=0;c<4;c++){for(r=0;r<4;r++){o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];}}return o;}
function mproj(m,p){var w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w,(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w,w];}
var IDENT=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];

/* mesh builder: position, normal, uv */
function Mesh(){this.d=[];}
Mesh.prototype.v=function(p,n,u,v){this.d.push(p[0],p[1],p[2],n[0],n[1],n[2],u,v);};
Mesh.prototype.tri=function(a,b,c,n,ua,ub,uc){this.v(a,n,ua[0],ua[1]);this.v(b,n,ub[0],ub[1]);this.v(c,n,uc[0],uc[1]);};
Mesh.prototype.quad=function(a,b,c,d,n,uv){uv=uv||[0,0,1,0,1,1,0,1];
  this.v(a,n,uv[0],uv[1]);this.v(b,n,uv[2],uv[3]);this.v(c,n,uv[4],uv[5]);this.v(a,n,uv[0],uv[1]);this.v(c,n,uv[4],uv[5]);this.v(d,n,uv[6],uv[7]);};
/* a quad whose two long edges get their own normals: a flat face shaded as if its edges were rounded over (a bevel's highlight, cheaply) */
Mesh.prototype.quadN=function(a,b,c,d,na,nb,nc,nd){this.v(a,na,0,0);this.v(b,nb,1,0);this.v(c,nc,1,1);this.v(a,na,0,0);this.v(c,nc,1,1);this.v(d,nd,0,1);};
/* a box whose four sides are shaded as rounded over at top and bottom (k: how far the normals lean) */
Mesh.prototype.bevelBox=function(x0,y0,z0,x1,y1,z1,k){
  var T=function(n,s){return vnorm([n[0],s,n[2]]);};
  this.quad([x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],[0,1,0]);this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0]);
  var sides=[[[0,0,1],[x0,z1],[x1,z1]],[[0,0,-1],[x0,z0],[x1,z0]],[[1,0,0],[x1,z0],[x1,z1]],[[-1,0,0],[x0,z0],[x0,z1]]];
  for(var i=0;i<4;i++){var n=sides[i][0],a=sides[i][1],b=sides[i][2],lo=T(n,-k*.7),hi=T(n,k);
    this.quadN([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],lo,lo,hi,hi);}};
Mesh.prototype.box=function(x0,y0,z0,x1,y1,z1){
  this.quad([x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1],[0,1,0]);this.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0]);
  this.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1]);this.quad([x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[0,0,-1]);
  this.quad([x1,y0,z0],[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],[1,0,0]);this.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0]);};
/* strip of quads along x on the plane y=const */
Mesh.prototype.sheet=function(x0,x1,y,z0,z1,n,ny,uvf,nz){nz=nz||1;
  for(var j=0;j<nz;j++){var za=lerp(z0,z1,j/nz),zb=lerp(z0,z1,(j+1)/nz);
  for(var i=0;i<n;i++){var a=lerp(x0,x1,i/n),b=lerp(x0,x1,(i+1)/n),ua=uvf(a,za),ub=uvf(b,za),uc=uvf(b,zb),ud=uvf(a,zb);
    this.quad([a,y,za],[b,y,za],[b,y,zb],[a,y,zb],[0,ny,0],[ua[0],ua[1],ub[0],ub[1],uc[0],uc[1],ud[0],ud[1]]);}}};
/* flat shape (x,z points, fanned from c) extruded from y0 to y1 */
Mesh.prototype.prism=function(pts,c,y0,y1,uvf){
  var n=pts.length,i;uvf=uvf||function(){return[0,0];};
  for(i=0;i<n;i++){var a=pts[i],b=pts[(i+1)%n];
    this.tri([c[0],y1,c[1]],[a[0],y1,a[1]],[b[0],y1,b[1]],[0,1,0],uvf(c[0],c[1]),uvf(a[0],a[1]),uvf(b[0],b[1]));
    this.tri([c[0],y0,c[1]],[a[0],y0,a[1]],[b[0],y0,b[1]],[0,-1,0],uvf(c[0],c[1]),uvf(a[0],a[1]),uvf(b[0],b[1]));
    var ex=b[0]-a[0],ez=b[1]-a[1],mx=(a[0]+b[0])/2-c[0],mz=(a[1]+b[1])/2-c[1],nx=ez,nz=-ex;if(nx*mx+nz*mz<0){nx=-nx;nz=-nz;}
    var l=Math.sqrt(nx*nx+nz*nz)||1,ua=uvf(a[0],a[1]),ub=uvf(b[0],b[1]);
    this.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],[nx/l,0,nz/l],[ua[0],ua[1],ub[0],ub[1],ub[0],ub[1],ua[0],ua[1]]);}};
Mesh.prototype.dome=function(cx,cz,y0,r,h){
  var seg=12,rings=3,i,j;
  function P(i,j){var a=i/seg*Math.PI*2,b=j/rings*Math.PI/2;return{p:[cx+Math.cos(a)*r*Math.cos(b),y0+h*Math.sin(b),cz+Math.sin(a)*r*Math.cos(b)],n:vnorm([Math.cos(a)*Math.cos(b)*h,Math.sin(b)*r,Math.sin(a)*Math.cos(b)*h])};}
  for(i=0;i<seg;i++){for(j=0;j<rings;j++){var a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);
    this.v(a.p,a.n,0,0);this.v(b.p,b.n,0,0);this.v(c.p,c.n,0,0);this.v(a.p,a.n,0,0);this.v(c.p,c.n,0,0);this.v(d.p,d.n,0,0);}}};
Mesh.prototype.barrel=function(cx,cy,r,z0,z1){
  var seg=12,i;for(i=0;i<seg;i++){var a=i/seg*Math.PI*2,b=(i+1)/seg*Math.PI*2,m=(a+b)/2;
    var ax=cx+Math.cos(a)*r,ay=cy+Math.sin(a)*r,bx=cx+Math.cos(b)*r,by=cy+Math.sin(b)*r;
    this.quad([ax,ay,z0],[bx,by,z0],[bx,by,z1],[ax,ay,z1],[Math.cos(m),Math.sin(m),0]);
    this.tri([cx,cy,z1],[ax,ay,z1],[bx,by,z1],[0,0,1],[0,0],[0,0],[0,0]);this.tri([cx,cy,z0],[ax,ay,z0],[bx,by,z0],[0,0,-1],[0,0],[0,0],[0,0]);}};

Mesh.prototype.rodX=function(x0,x1,cy,cz,r){
  var seg=16,i;for(i=0;i<seg;i++){var a=i/seg*Math.PI*2,b=(i+1)/seg*Math.PI*2,m=(a+b)/2;
    var ay=cy+Math.cos(a)*r,az=cz+Math.sin(a)*r,by=cy+Math.cos(b)*r,bz=cz+Math.sin(b)*r;
    this.quad([x0,ay,az],[x1,ay,az],[x1,by,bz],[x0,by,bz],[0,Math.cos(m),Math.sin(m)]);
    this.tri([x1,cy,cz],[x1,ay,az],[x1,by,bz],[1,0,0],[0,0],[0,0],[0,0]);this.tri([x0,cy,cz],[x0,ay,az],[x0,by,bz],[-1,0,0],[0,0],[0,0],[0,0]);}};
/* a solid of revolution about the x axis: prof is a list of [x, radius]; uv.x runs along it, uv.y round it */
Mesh.prototype.lathe=function(prof,seg){
  var i,j,L=prof[prof.length-1][0]-prof[0][0]||1;
  for(j=0;j<prof.length-1;j++){var a=prof[j],b=prof[j+1],sl=Math.atan2(b[1]-a[1],b[0]-a[0]);
    for(i=0;i<seg;i++){var t0=i/seg*Math.PI*2,t1=(i+1)/seg*Math.PI*2;
      var n0=[-Math.sin(sl),Math.cos(sl)*Math.cos(t0),Math.cos(sl)*Math.sin(t0)],n1=[-Math.sin(sl),Math.cos(sl)*Math.cos(t1),Math.cos(sl)*Math.sin(t1)];
      var P=function(q,t){return[q[0],q[1]*Math.cos(t),q[1]*Math.sin(t)];},ua=(a[0]-prof[0][0])/L,ub=(b[0]-prof[0][0])/L;
      this.v(P(a,t0),n0,ua,i/seg);this.v(P(b,t0),n0,ub,i/seg);this.v(P(b,t1),n1,ub,(i+1)/seg);
      this.v(P(a,t0),n0,ua,i/seg);this.v(P(b,t1),n1,ub,(i+1)/seg);this.v(P(a,t1),n1,ua,(i+1)/seg);}}};

var R; /* the active renderer */
var GLR=(function(){
  var progA,UA={},progE,UE={},envCube=null,aoR=null,progS,US={},CU={},SHM=null,shSig='',LVP=null,prog,U={},progD,UD={},progV,UV={},progB,UB={},progP,UP={},meshes={},tex={},list=[],aniso=null,dustN=REDUCED?0:520,dustVao=null,VP=IDENT,cam=null;
  /* quality: "high" draws into a 4x multisampled buffer and adds the glow and the far softening; "low" (phones, and any screen that cannot keep up)
     draws straight to the screen with the browser's own antialiasing. Both keep the HTML textures, the shading, the ripple, the grade and the dither.
     A test may ask for one with window.__SB_TIER before the book starts; sbLanding.fx turns single effects on or off to measure them */
  var FX=API.fx={post:true,bloom:true,dof:true,ripple:!REDUCED,dust:!SOFTGL&&PROF.p==='high'};
  var coarse=!!(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches);
  var postChecked=false,TIER=window.__SB_TIER||(SOFTGL||PROF.p!=='high'||coarse||Math.min(screen.width||9999,screen.height||9999)<700?'low':'high'),post=null,perf=API.perf={tier:TIER,ms:0,frames:0};
  var lastDt=.016,anisoMax=8,PX1=new Uint8Array(4),hold=null,rafId=0,appLive=null,appSig='',paintN=0;
  /* where the texture elements live: inside the canvas for HTML-in-Canvas, in an invisible holder (laid out, never shown) for the painter */
  function home(){return RASTER?hold:canvas;}
  /* test hooks: the colour of the scene at a point on the next frame (sbLanding.probe(x, y), then sbLanding.probed), and where the book is on screen */
  var probeAt=null;API.probe=function(x,y){probeAt=[x,y];API.probed=null;req();};
  API.bookRect=function(){if(!cam){return null;}var open=S.theta>TMAX/2,xs=open?[-1.52,1.66]:[-.06,1.62],x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    xs.forEach(function(x){[0,.32].forEach(function(y){[-1.06,1.06].forEach(function(z){var q=toPx([x,y,z]);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);});});});
    return{left:x0,top:y0,right:x1,bottom:y1,open:open};};
  API.textures=function(){var o={};Object.keys(tex).forEach(function(k){o[k]={ready:!!tex[k].ready,w:tex[k].w,h:tex[k].h};});return o;};
  API.tierNow=function(){return{tier:TIER,fallback:API.tierFallback||null};};
  /* ---- quality, scaled gracefully (owner's report, 13 Dec 2026: laggy and pixelated on a large desktop screen) ----
     The drawing buffer is the screen's size at its pixel ratio, capped at 2 and at about 3.7 million pixels. When frames come too slowly the
     scene steps down a ladder: first the render scale (the browser smooths the smaller picture up to the screen), then the soft focus, then the
     glow, and only last the antialiased buffer; with headroom again it steps back up, one rung at a time, and a rung that just failed waits
     longer before it is tried again. Phones (the plain tier) only use the scale rungs. A test may fix the tier (window.__SB_TIER) or feed
     made-up frame times (window.__SB_FAKE_MS) to see the ladder move */
  var BASE=TIER,LADDER=BASE==='high'?[[1,1,1,1,1],[.85,1,1,1,1],[.85,0,1,1,1],[.85,0,1,1,0],[.72,0,1,1,0],[.72,0,0,1,0],[.62,0,0,0,0]]:[[1,0,0,0,0],[.85,0,0,0,0],[.72,0,0,0,0]]; /* scale, soft focus, glow, antialiasing, ambient occlusion: depth of field goes first, then occlusion, then scale and shadow taps, the antialiasing last */
  var Q={level:0,ema:16.7,vs:16.7,slowT:0,fastT:0,failUntil:{},lastUp:-1,lastUpAt:-99,t:0,scale:1};
  /* the medium profile starts a little smaller (render scale about 0.75); the ladder still moves from there */
  if(PROF.p==='medium'&&!window.__SB_TIER&&LADDER.length>2){Q.level=2;Q.scale=LADDER[2][0];}
  API.quality=function(){var r=LADDER[Q.level];return{level:Q.level,levels:LADDER.length,scale:r[0],dof:!!r[1]&&FX.dof,bloom:!!r[2]&&FX.bloom,msaa:!!post,frameMs:+Q.ema.toFixed(1),vsync:+Q.vs.toFixed(1),canvas:[canvas.width,canvas.height],dpr:window.devicePixelRatio||1};};
  function applyLevel(l){
    Q.level=clamp(l,0,LADDER.length-1);var r=LADDER[Q.level];Q.scale=r[0];
    var wantPost=BASE==='high'&&r[3]===1;if(wantPost!==(TIER==='high')){TIER=perf.tier=wantPost?'high':'low';}
    resize(true);
  }
  function adapt(raw){
    var fake=window.__SB_FAKE_MS;if(window.__SB_TIER&&!fake){return;}
    var ft=fake||raw;if(!(ft>0)||ft>1000||!(raw>0)){return;}
    var h=Math.min(raw,250)/1000;Q.t+=h; /* timed by the clock, whatever the frame times say */
    Q.ema+=(ft-Q.ema)*.1;Q.vs=Math.max(6,Q.vs+(ft-Q.vs)*(ft<Q.vs?.05:.002)); /* the screen's own frame interval, learnt from the quicker frames */
    if(camBusy()||S.dragging){return;} /* no change of quality while the view or the cover is moving: it would show as a hitch */
    var slow=Q.ema>Math.max(Q.vs*1.5,22),fast=Q.ema<Q.vs*1.2+.5;
    Q.slowT=slow?Q.slowT+h:0;Q.fastT=fast?Q.fastT+h:0;
    if(Q.slowT>.8&&Q.level<LADDER.length-1){
      if(Q.lastUp===Q.level&&Q.t-Q.lastUpAt<4){Q.failUntil[Q.level]=Q.t+30;} /* the rung we just climbed to was too much: wait before trying it again */
      applyLevel(Q.level+1);Q.slowT=0;Q.fastT=0;
    }else if(Q.fastT>3&&Q.level>0&&!(Q.failUntil[Q.level-1]>Q.t)){
      applyLevel(Q.level-1);Q.lastUp=Q.level;Q.lastUpAt=Q.t;Q.fastT=0;Q.slowT=0;
    }
  }
  /* the next frame; on a software renderer after a pause of about 66 ms first, so input gets through between frames */
  var softT=0;
  function req(){if(stopped){stopped=false;woke=true;idleAt=performance.now();} /* woken: draw at least a moment before resting again */
    if(SOFTGL){if(!softT&&!rafId){softT=window.setTimeout(function(){softT=0;req2();},66);}return;}req2();}
  function req2(){if(RASTER){if(!rafId){rafId=window.requestAnimationFrame(function(){rafId=0;frame();});}}else{canvas.requestPaint();}}
  /* the round walnut table (owner, 13 Dec 2026): its radius and thickness, and the floor (the rug) below. Its centre (TBL, in plan) is set with the
     framing in camera(): the table fills most of the screen with its curved edge, a small corner of rug at the top left and more of it on the right */
  /* the spot: where it hangs (above left of the book) and where it is aimed (the book) */
  var LIGHT=lampBulb(),AIM=[.75,.12,.1],WARP=.007,LAMPM=[1,0,0,0,0,1,0,0,0,0,1,0,LAMP.x,0,LAMP.z,1]; /* the key light is the table lamp's bulb (book-lamp.js) */
  var TABLE_R0=2.7,TABLE_R=2.7,TABLE_T=.17,FLOOR_Y=-3,TBL=[-.35,.55],TMODEL=IDENT.slice();
  /* programs: with KHR_parallel_shader_compile the driver compiles them on its own threads while the page goes on (fonts, textures); the first
     frame waits until they are done (14 Dec 2026, faster start). Without it, or when asked (now=true), it waits at once as before */
  var KPC=null,pendingP=[];
  function sh(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s;}
  function program(vs,fs,names,now){var p=gl.createProgram(),a=sh(gl.VERTEX_SHADER,vs),b=sh(gl.FRAGMENT_SHADER,fs);gl.attachShader(p,a);gl.attachShader(p,b);gl.linkProgram(p);
    var o={p:p,u:{},names:names,sh:[a,b],done:false};if(KPC&&!now){pendingP.push(o);}else{linked(o);}return o;}
  function linked(o){if(o.done){return;}
    if(!gl.getProgramParameter(o.p,gl.LINK_STATUS)){var why=gl.getShaderInfoLog(o.sh[0])||gl.getShaderInfoLog(o.sh[1])||gl.getProgramInfoLog(o.p);throw new Error('shader: '+why);}
    o.names.forEach(function(n){o.u[n]=gl.getUniformLocation(o.p,n);});o.done=true;}
  function programsReady(){for(var i=0;i<pendingP.length;i++){var o=pendingP[i];if(o.done){continue;}if(!gl.getProgramParameter(o.p,KPC.COMPLETION_STATUS_KHR)){return false;}linked(o);}pendingP=[];return true;}
  function upload(m){var vao=gl.createVertexArray();gl.bindVertexArray(vao);var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.d),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,32,12);
    gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.FLOAT,false,32,24);gl.bindVertexArray(null);return{vao:vao,n:m.d.length/8};}
  function build(){
    var m,i,k,hz=HC/2;
    /* the round walnut table, built about its own centre (placed by uModel): the top, a rounded edge with a softened underside, the underside,
       and a turned pedestal down to the floor */
    var TR=TABLE_R0,seg=160,prof=[],k;
    m=new Mesh();
    for(i=0;i<seg;i++){var t0=i/seg*Math.PI*2,t1=(i+1)/seg*Math.PI*2;m.tri([0,0,0],[Math.cos(t1)*(TR-.05),0,Math.sin(t1)*(TR-.05)],[Math.cos(t0)*(TR-.05),0,Math.sin(t0)*(TR-.05)],[0,1,0],[0,0],[0,0],[0,0]);}
    /* the edge profile (radius out from the centre, height): a quarter round on top, a straight side, a small round underneath */
    for(k=0;k<=8;k++){var q=k/8*Math.PI/2;prof.push([TR-.05+Math.sin(q)*.05,-.05+Math.cos(q)*.05,Math.sin(q),Math.cos(q)]);}
    prof.push([TR,-TABLE_T+.025,1,0]);
    for(k=1;k<=5;k++){var q2=k/5*Math.PI/2;prof.push([TR-.025+Math.cos(q2)*.025,-TABLE_T+.025-Math.sin(q2)*.025,Math.cos(q2),-Math.sin(q2)]);}
    prof.push([TR-.3,-TABLE_T,0,-1]);prof.push([.6,-TABLE_T-.06,0,-1]);
    /* the pedestal: a column flaring to a round foot on the floor */
    var ped=[[.6,-TABLE_T-.06],[.26,-TABLE_T-.12],[.2,-.7],[.17,FLOOR_Y+.9],[.24,FLOOR_Y+.5],[.55,FLOOR_Y+.14],[.62,FLOOR_Y+.06],[.62,FLOOR_Y]];
    for(k=0;k<ped.length-1;k++){var e0=ped[k],e1=ped[k+1],dx=e1[0]-e0[0],dy=e1[1]-e0[1],ll=Math.hypot(dx,dy)||1;prof.push([e1[0],e1[1],-dy/ll,dx/ll]);}
    for(i=0;i<seg;i++){var c0=Math.cos(i/seg*Math.PI*2),s0=Math.sin(i/seg*Math.PI*2),c1=Math.cos((i+1)/seg*Math.PI*2),s1=Math.sin((i+1)/seg*Math.PI*2);
      for(k=0;k<prof.length-1;k++){var A=prof[k],B=prof[k+1];
        m.quad([c0*A[0],A[1],s0*A[0]],[c1*A[0],A[1],s1*A[0]],[c1*B[0],B[1],s1*B[0]],[c0*B[0],B[1],s0*B[0]],vnorm([(c0+c1)/2*(A[2]+B[2]),A[3]+B[3],(s0+s1)/2*(A[2]+B[2])]));}}
    meshes.desk=upload(m);
    m=new Mesh();m.quad([-60,FLOOR_Y,-60],[60,FLOOR_Y,-60],[60,FLOOR_Y,60],[-60,FLOOR_Y,60],[0,1,0]);meshes.floor=upload(m);
    /* the back board and the spine, their edges shaded as rounded (the spine fully: a rounded back) */
    /* the soft leather book (book-shape.js): the back board with its rolled edge, and the round spine */
    m=new Mesh();softFace(m,TC,1,false,function(){return[0,0];});softFace(m,0,-1,false,function(){return[0,0];});softRim(m);softSpine(m);meshes.body=upload(m);
    m=new Mesh();var bx=PAGE_X+PAGE_W,bz=PAGE_D/2;
    /* the page block's edges, set back inside the covers' overhang, shaded softly rounded (a book block is never quite square) */
    var pe=function(n,s){return vnorm([n[0],s,n[2]]);};
    m.quadN([bx,TC,-bz],[bx,TC,bz],[bx,.252,bz],[bx,.252,-bz],pe([1,0,0],-.45),pe([1,0,0],-.45),pe([1,0,0],.45),pe([1,0,0],.45));
    for(i=0;i<16;i++){var pa=lerp(PAGE_X,bx,i/16),pb=lerp(PAGE_X,bx,(i+1)/16);
      m.quadN([pa,TC,bz],[pb,TC,bz],[pb,.252,bz],[pa,.252,bz],pe([0,0,1],-.45),pe([0,0,1],-.45),pe([0,0,1],.45),pe([0,0,1],.45));
      m.quadN([pa,TC,-bz],[pb,TC,-bz],[pb,.252,-bz],[pa,.252,-bz],pe([0,0,-1],-.45),pe([0,0,-1],-.45),pe([0,0,-1],.45),pe([0,0,-1],.45));}
    meshes.edges=upload(m);
    m=new Mesh();m.sheet(0,1,0,-.5,.5,32,1,function(x,z){return[x,.5-z];},40);meshes.page=upload(m);
    /* the cover: its padded outer face (the leather, with the pressed drawing), its inner face (the endpaper), its rolled edge */
    m=new Mesh();softFace(m,TC,1,true,function(x,z){return[x/W,.5-z/HC];});meshes.coverOut=upload(m);
    m=new Mesh();softFace(m,0,-1,false,function(x,z){return[1-x/W,.5-z/HC];});meshes.coverIn=upload(m);
    m=new Mesh();softRim(m);meshes.coverEdge=upload(m);
    /* no brass corners (owner, 13 Dec 2026: no hard brass edges); the bolt is the only brass */
    m=new Mesh();m.sheet(0,TIS_L,0,-.965,.965,36,1,function(x,z){return[x/TIS_L,.5-z/1.93];},36);meshes.tissue=upload(m);
    /* the brass door bolt (from the shophouse prototype), in the cover's own frame (x along the board, y off its face): a shaped back plate with a
       raised, engraved face, two guides the rod runs in, four screws; the rod with its turned knob (drawn slid back by the bolt's travel); and the
       keeper, a strap up the fore edge with a box the rod runs into */
    m=new Mesh();var bpl=[],bpl2=[],bc=(BOLT_A+BOLT_B)/2,bh=(BOLT_B-BOLT_A)/2;
    for(k=0;k<36;k++){var an=k/36*Math.PI*2,ca=Math.cos(an),sa=Math.sin(an);
      bpl.push([bc+Math.sign(ca)*Math.pow(Math.abs(ca),.6)*bh,Math.sign(sa)*Math.pow(Math.abs(sa),.6)*.1]);
      bpl2.push([bc+Math.sign(ca)*Math.pow(Math.abs(ca),.6)*(bh-.01),Math.sign(sa)*Math.pow(Math.abs(sa),.6)*.09]);}
    var buv=function(x,z){return[(x-BOLT_A)/(BOLT_B-BOLT_A),.5-z/.2];};
    m.prism(bpl,[bc,0],TC-.002,TC+.004,buv);m.prism(bpl2,[bc,0],TC+.004,TC+.008,buv);meshes.boltPlate=upload(softSit(m));var HB=softH(bc,0);
    m=new Mesh();m.box(BOLT_A+.02,TC+.008,-.036,BOLT_A+.052,TC+.06,.036);m.box(BOLT_B-.05,TC+.008,-.036,BOLT_B-.018,TC+.06,.036);
    m.rodX(BOLT_A+.02,BOLT_A+.052,BOLT_Y,0,.03);m.rodX(BOLT_B-.05,BOLT_B-.018,BOLT_Y,0,.03);
    [[-.07,-.072],[-.07,.072],[.07,-.072],[.07,.072]].forEach(function(p){m.dome(bc+p[0]*1.12,p[1],TC+.008,.012,.008);});
    meshes.boltGuides=upload(softSit(m,HB));
    m=new Mesh();m.rodX(BOLT_A+.008,W+.075+SOFT.rr,BOLT_Y,0,.021);
    var kx=bc-.005;m.rodX(kx-.011,kx+.011,BOLT_Y,0,.026);
    m.box(kx-.008,BOLT_Y,-.008,kx+.008,BOLT_Y+.058,.008);m.dome(kx,0,BOLT_Y+.05,.03,.03);m.dome(kx,0,BOLT_Y+.048,.031,-.012);
    meshes.boltRod=upload(softSit(m,HB));
    /* the keeper stands off the fore edge by the rolled edge's depth */
    var KX=W+SOFT.rr;m=new Mesh();m.box(KX+.004,.012,-.048,KX+.016,HY+TC-.004,.048);m.rodX(KX+.004,KX+.014,HY+TC-.004,0,.048);
    m.box(KX+.004,HY+TC-.02,-.05,KX+.02,HY+TC+.06+HB,.05);
    m.rodX(KX+.018,KX+.072,HY+BOLT_Y+HB,0,.031);m.rodX(KX+.03,KX+.06,HY+BOLT_Y+HB,0,.034);
    meshes.keeper=upload(m);
    /* the table lamp (book-lamp.js) */
    var LM=lampMeshes();meshes.lampBody=upload(LM.body);meshes.lampOut=upload(LM.shadeOut);meshes.lampIn=upload(LM.shadeIn);meshes.lampKnob=upload(LM.knob);
    RB.build();
    if(dustN){var d=new Float32Array(dustN*4);for(i=0;i<d.length;i++){d[i]=Math.random();}
      dustVao=gl.createVertexArray();gl.bindVertexArray(dustVao);var b2=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b2);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.bindVertexArray(null);}
  }
  /* ---- HTML-in-Canvas textures: each one is a live element, re-drawn into its texture only when the paint event says it changed ---- */
  function addTex(name,el,scale){
    var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    if(aniso){gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,anisoMax);}
    tex[name]={el:el,t:t,w:0,h:0,scale:scale,seen:false,dirty:true,ready:false};list.push(tex[name]);
  }
  function refresh(T){
    if(RASTER){paintTex(T);return;}
    var s=T.scale<0?ratio:Math.max(T.scale,ratio*1.5);
    var w=Math.round(T.el.offsetWidth*s),h=Math.round(T.el.offsetHeight*s),mx=4096;
    if(w<2||h<2){return;}
    if(w>mx||h>mx){var k=mx/Math.max(w,h);w=Math.floor(w*k);h=Math.floor(h*k);}
    gl.bindTexture(gl.TEXTURE_2D,T.t);
    if(w!==T.w||h!==T.h){gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);T.w=w;T.h=h;}
    try{
      /* the element is laid out by the browser and rasterised straight into the texture at the size we ask for */
      gl.texElementSubImage2D(gl.TEXTURE_2D,0,0,0,T.el,{width:w,height:h});
      gl.generateMipmap(gl.TEXTURE_2D);T.dirty=false;T.ready=true;
    }catch(e){T.seen=false;}
  }
  /* ---- the raster mode: each texture element is painted into a 2D canvas (book-raster.js) and uploaded with texImage2D. The painting is
     asynchronous (its SVG layers decode as images); a texture keeps its last picture until the next one is ready. The app page is painted as a
     still without its live parts, which drawLive adds over a copy of it whenever they change (about 15 times a second, as the stand-in steps) */
  var LIVE_SVG=['liveRoom','liveCursor','liveW','liveH','liveName','liveArea'],LIVE_TXT=['appMeas','appClock'];
  function uploadTex(T,cv){
    gl.bindTexture(gl.TEXTURE_2D,T.t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);gl.generateMipmap(gl.TEXTURE_2D);T.w=cv.width;T.h=cv.height;
  }
  function paintTex(T){
    if(T.busy){return;}
    var s=T.scale<0?ratio:Math.max(T.scale,ratio*1.5),cw=T.el.offsetWidth,ch=T.el.offsetHeight,mx=TIER==='high'?2048:1600;
    if(cw<2||ch<2){return;}
    if(cw*s>mx||ch*s>mx){s=mx/Math.max(cw,ch);}
    var isApp=T===tex.app,opt=isApp?{skip:LIVE_SVG.map($),skipText:LIVE_TXT.map($),capture:[$('planSvg')].concat(LIVE_TXT.map($))}:null;
    T.busy=true;T.dirty=false;var n=++paintN,t0=performance.now();
    Paint.paint(T.el,s,opt,isApp?T.base:null).then(function(r){
      T.busy=false;if(API.gone||!gl){return;}
      perf.paints=(perf.paints||0)+1;perf.paintMs=Math.round(performance.now()-t0);
      T.rw=r.w;T.rh=r.h;
      if(isApp){T.base=r.canvas;T.cap=r.cap;appSig='';composeApp();}
      else{uploadTex(T,r.canvas);r.canvas.width=r.canvas.height=0;}
      T.ready=true;req();
    },function(err){T.busy=false;API.rasterError=String(err&&err.message||err);if(!T.ready){giveUp('the textures could not be painted: '+API.rasterError);}});
  }
  /* the app page: the still, then its live parts over it; uploaded only when they have changed */
  function composeApp(){
    var T=tex.app;if(!T.base){return;}
    var sig=LIVE_SVG.map(function(k){var e=$(k);return e.getAttribute('class')+e.getAttribute('x')+e.getAttribute('y')+e.getAttribute('width')+e.getAttribute('height')+e.getAttribute('transform')+e.getAttribute('visibility')+e.getAttribute('opacity')+e.textContent;}).join('|')+LIVE_TXT.map(function(k){return $(k).textContent;}).join('|');
    if(sig===appSig&&T.ready){return;}appSig=sig;
    if(!appLive){appLive=D.createElement('canvas');}
    if(appLive.width!==T.base.width||appLive.height!==T.base.height){appLive.width=T.base.width;appLive.height=T.base.height;}
    var c=appLive.getContext('2d');c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.clearRect(0,0,appLive.width,appLive.height);c.drawImage(T.base,0,0);
    try{Paint.drawLive(c,T.cap,LIVE_SVG.map($),LIVE_TXT.map($));}catch(e){}
    uploadTex(T,appLive);
  }
  function mkTex(w,h){var t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t;}
  function mkFb(t){var f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return f;}
  function freePost(){if(!post){return;}post.fbs.forEach(function(f){gl.deleteFramebuffer(f);});post.texs.forEach(function(t){gl.deleteTexture(t);});post.rbs.forEach(function(r){gl.deleteRenderbuffer(r);});post=null;gl.bindFramebuffer(gl.FRAMEBUFFER,null);}
  function setupPost(){
    freePost();if(TIER!=='high'){return;}
    try{
      var w=canvas.width,h=canvas.height,hw=Math.max(1,w>>1),hh=Math.max(1,h>>1),qw=Math.max(1,w>>2),qh=Math.max(1,h>>2),ns=Math.min(4,gl.getParameter(gl.MAX_SAMPLES)||0);
      var P={w:w,h:h,qw:qw,qh:qh,fbs:[],texs:[],rbs:[]};
      var ms=gl.createFramebuffer(),rc=gl.createRenderbuffer(),rd=gl.createRenderbuffer();P.fbs.push(ms);P.rbs.push(rc,rd);
      gl.bindRenderbuffer(gl.RENDERBUFFER,rc);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ns,gl.RGBA8,w,h);
      gl.bindRenderbuffer(gl.RENDERBUFFER,rd);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,ns,gl.DEPTH_COMPONENT24,w,h);
      gl.bindFramebuffer(gl.FRAMEBUFFER,ms);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,rc);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rd);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){throw new Error('multisampled buffer incomplete');}
      P.ms=ms;P.samples=ns;
      P.rT=mkTex(w,h);P.hT=mkTex(hw,hh);P.q0=mkTex(qw,qh);P.q1=mkTex(qw,qh);P.texs.push(P.rT,P.hT,P.q0,P.q1);
      P.rF=mkFb(P.rT);P.hF=mkFb(P.hT);P.q0F=mkFb(P.q0);P.q1F=mkFb(P.q1);P.fbs.push(P.rF,P.hF,P.q0F,P.q1F);P.hw=hw;P.hh=hh;
      setupAO(P);post=P;
    }catch(e){post=null;TIER=perf.tier='low';}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindRenderbuffer(gl.RENDERBUFFER,null);
  }
  /* the spot's shadow map: depth from the lamp, 2048 px (1024 on the plain tier), re-drawn only when something that casts a shadow moves */
  function setupShadow(){
    try{
      var n=TIER==='high'?2048:1024,t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,n,n);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      var f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);
      gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){throw new Error('shadow map incomplete');}
      SHM={t:t,f:f,n:n};LVP=mmul(persp(100*DEG,1,.2,12),lookAt(LIGHT,AIM,[0,1,0]));
    }catch(e){SHM=null;API.shadowError=String(e&&e.message||e);}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  }
  API.shadows=function(){return !!SHM;};
  function bakeEnv(){
    try{
      var n=64,t=gl.createTexture(),f=gl.createFramebuffer(),Ld=vnorm(vsub(LIGHT,AIM));gl.bindTexture(gl.TEXTURE_CUBE_MAP,t);
      gl.texStorage2D(gl.TEXTURE_CUBE_MAP,5,gl.RGBA8,n,n);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      gl.useProgram(progE.p);gl.uniform3fv(UE.uLd,Ld);gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(null);
      for(var m=0;m<5;m++){var sz=n>>m;gl.viewport(0,0,sz,sz);gl.uniform1f(UE.uRough,m/4);
        for(var fc=0;fc<6;fc++){gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+fc,t,m);gl.uniform1i(UE.uFace,fc);gl.drawArrays(gl.TRIANGLES,0,3);}}
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);envCube=t;
    }catch(e){envCube=null;}
    gl.enable(gl.DEPTH_TEST);
  }
  /* the depth pre-pass and the occlusion buffer, at half size, made with the post buffers */
  function setupAO(P){
    var w=P.hw,h=P.hh,dt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,dt);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,w,h);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    var df=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,df);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,dt,0);gl.drawBuffers([gl.NONE]);
    var at=mkTex(w,h),af=mkFb(at);P.texs.push(dt,at);P.fbs.push(df,af);P.aoD=dt;P.aoDF=df;P.aoT=at;P.aoF=af;
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE){P.aoT=null;}
  }
  function aoPass(cc,th,p){
    var P=post;if(!P||!P.aoT){return false;}
    gl.bindFramebuffer(gl.FRAMEBUFFER,P.aoDF);gl.viewport(0,0,P.hw,P.hh);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);
    gl.useProgram(progS.p);CU=US;gl.uniformMatrix4fv(US.uVP,false,VP);gl.uniform4f(US.uPage,PAGE_X,cam.page.w,cam.page.d,cam.page.g);gl.uniform1f(US.uPageY,cam.page.y);
    drawMesh(meshes.coverOut,1,1,null,{curve:cc,warp:WARP});if(th>.002){drawMesh(meshes.coverIn,1,2,null,{curve:cc,warp:WARP});drawMesh(meshes.page,2,3,null);}
    drawMesh(meshes.coverEdge,1,6,null,{curve:cc,warp:WARP});
    drawMesh(meshes.boltPlate,1,5,null,{curve:cc,warp:WARP});drawMesh(meshes.boltGuides,1,5,null,{curve:cc,warp:WARP});drawMesh(meshes.boltRod,1,5,null,{curve:cc,warp:WARP,slide:S.hasp*BOLT_RUN});
    drawMesh(meshes.body,0,6,null);drawMesh(meshes.edges,0,4,null);drawMesh(meshes.keeper,0,5,null);drawLamp(true);drawMesh(meshes.desk,0,0,null,{model:TMODEL});drawMesh(meshes.floor,0,10,null);
    RB.draw(true);CU=U;
    gl.bindFramebuffer(gl.FRAMEBUFFER,P.aoF);gl.disable(gl.DEPTH_TEST);gl.useProgram(progA.p);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,P.aoD);
    gl.uniform1i(UA.uD,0);gl.uniform2f(UA.uPx,1/P.hw,1/P.hh);gl.uniform1f(UA.uTn,cam.tn);gl.uniform1f(UA.uAsp,cam.asp);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);
    /* soften its noise: a small separable blur through the half-size buffer and back */
    gl.useProgram(progB.p);gl.uniform1i(UB.uS,0);
    gl.bindFramebuffer(gl.FRAMEBUFFER,P.hF);gl.bindTexture(gl.TEXTURE_2D,P.aoT);gl.uniform2f(UB.uDir,1.6/P.hw,0);gl.drawArrays(gl.TRIANGLES,0,3);
    gl.bindFramebuffer(gl.FRAMEBUFFER,P.aoF);gl.bindTexture(gl.TEXTURE_2D,P.hT);gl.uniform2f(UB.uDir,0,1.6/P.hh);gl.drawArrays(gl.TRIANGLES,0,3);
    gl.enable(gl.DEPTH_TEST);return true;
  }
  /* the plain tier (and the tests' forced plain tier): no shadow map and no room map, the cheap shading instead (13 Dec 2026: on GitHub's
     software renderer each frame of the full shading took seconds and starved the book checks) */
  function plain(){return BASE!=='high'&&!window.__SB_FULL;}
  function shadowPass(cc,th){
    if(!SHM||plain()){return;}
    var sig=[S.lampPress.toFixed(3),th.toFixed(4),cc[3].toFixed(4),S.hasp.toFixed(3),RB.calm()?'c':Math.random(),handing()?S.hand.toFixed(3):'',cam.page.w.toFixed(3),TBL[0],TBL[1],TABLE_R].join();
    if(sig===shSig){return;}shSig=sig;
    gl.bindFramebuffer(gl.FRAMEBUFFER,SHM.f);gl.viewport(0,0,SHM.n,SHM.n);gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
    gl.useProgram(progS.p);CU=US;gl.uniformMatrix4fv(US.uVP,false,LVP);
    gl.uniform4f(US.uPage,PAGE_X,cam.page.w,cam.page.d,cam.page.g);gl.uniform1f(US.uPageY,cam.page.y);
    drawMesh(meshes.coverOut,1,1,null,{curve:cc,warp:WARP});drawMesh(meshes.coverIn,1,2,null,{curve:cc,warp:WARP});
    drawMesh(meshes.coverEdge,1,6,null,{curve:cc,warp:WARP});
    drawMesh(meshes.boltPlate,1,5,null,{curve:cc,warp:WARP});drawMesh(meshes.boltGuides,1,5,null,{curve:cc,warp:WARP});drawMesh(meshes.boltRod,1,5,null,{curve:cc,warp:WARP,slide:S.hasp*BOLT_RUN});
    drawMesh(meshes.body,0,6,null);drawMesh(meshes.edges,0,4,null);drawMesh(meshes.keeper,0,5,null);
    /* (not the lamp: its stem stands just under the bulb, and in the light's view it cast a false dark wedge on the table beside the shade,
       owner's report 13 Dec 2026; the lamp's own foot is darkened by the contact shadow in the table's shading instead) */
    if(th>.002){drawMesh(meshes.page,2,3,null);}
    drawMesh(meshes.desk,0,0,null,{model:TMODEL});
    if(!handing()||S.hand<.6){RB.draw(true);}
    gl.disable(gl.POLYGON_OFFSET_FILL);CU=U;
  }
  /* the bookcloth's detail texture, made here (nothing to download): a plain weave of 32 x 32 threads to a tile, each thread its own
     thickness along its length (slubs) and shade, the one on top higher, with a little fibre fuzz; stored as slope across, slope along,
     height and thread shade, mipmapped */
  var clothTex=null;
  function makeCloth(){
    var N=512,P=16,i,x,y,H=new Float32Array(N*N),SH=new Float32Array(N*N),out=new Uint8Array(N*N*4),r=function(a,b){var v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v);};
    function slub(t,pos){var u=pos/N*6,i0=Math.floor(u),f=u-i0;f=f*f*(3-2*f);var a=r(t,i0%6),b=r(t,(i0+1)%6);return a+(b-a)*f;}
    for(y=0;y<N;y++){for(x=0;x<N;x++){
      var ci=Math.floor(x/P),cj=Math.floor(y/P),fx=(x%P+.5)/P,fy=(y%P+.5)/P,top=(ci+cj)&1;
      var tw=.5+.5*Math.pow(slub(ci+.5,y),1.6)+.08*(r(ci,1.1)-.5),tf=.5+.5*Math.pow(slub(cj+77.5,x),1.6)+.08*(r(cj,2.2)-.5);
      var aw=Math.max(0,1-Math.pow((fx-.5)/(.5*tw),2)),af=Math.max(0,1-Math.pow((fy-.5)/(.5*tf),2));
      var hw=Math.sqrt(aw)*(top?(.75+.25*Math.sin(Math.PI*fy)):.45),hf=Math.sqrt(af)*(top?.45:(.75+.25*Math.sin(Math.PI*fx)));
      var k=y*N+x,warpOn=hw>=hf;H[k]=Math.max(hw,hf)+(r(x,y)-.5)*.05;
      SH[k]=(warpOn?.8+.4*r(ci,3.3):.8+.4*r(cj,7.7))*(.9+.2*(warpOn?tw:tf))*(.93+.14*r(x*.37|0,y*.41|0));
    }}
    for(y=0;y<N;y++){for(x=0;x<N;x++){
      var k2=y*N+x,dx=(H[y*N+(x+1)%N]-H[y*N+(x+N-1)%N])*P/2/ (P/2),dy=(H[((y+1)%N)*N+x]-H[((y+N-1)%N)*N+x])*P/2/(P/2);
      out[k2*4]=Math.max(0,Math.min(255,(dx*P/6/2+.5)*255));out[k2*4+1]=Math.max(0,Math.min(255,(dy*P/6/2+.5)*255));
      out[k2*4+2]=Math.max(0,Math.min(255,H[k2]*255));out[k2*4+3]=Math.max(0,Math.min(255,SH[k2]*200));
    }}
    clothTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,clothTex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,out);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    if(aniso){gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,anisoMax);}gl.generateMipmap(gl.TEXTURE_2D);
  }
  var rugT=null,rugN=0;API.rug='loading';
  var walT=null,walOn=0;
  function loadWalnut(){
    walT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,walT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([70,41,23,255]));
    if(!RUG||!RUG.walnut){return;}var im=new Image();im.decoding='async';
    im.onload=function(){if(API.gone||!gl){return;}gl.bindTexture(gl.TEXTURE_2D,walT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
      if(aniso){gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,anisoMax);}gl.generateMipmap(gl.TEXTURE_2D);walOn=1;API.marks.walnut=performance.now();req();};
    im.src=RUG.walnut;
  }
  function loadRug(){
    rugT=[gl.createTexture(),gl.createTexture()];
    ['albedo','normal'].forEach(function(k,i){
      var t=rugT[i];gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(i?[128,128,255,255]:[204,189,166,255]));
      if(!RUG||!RUG[k]){API.rug='missing';return;}
      var im=new Image();im.decoding='async';
      im.onload=function(){if(API.gone||!gl){return;}gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        if(aniso){gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,anisoMax);}gl.generateMipmap(gl.TEXTURE_2D);
        if(++rugN===2){API.rug='loaded';API.marks.rug=performance.now();}req();};
      im.onerror=function(){API.rug='failed';};
      bigPics(function(){im.src=RUG[k];});
    });
  }
  /* profiling (a test and diagnostics hook, off unless asked): sbLanding.prof(true) times each part of a frame, waiting for the GPU (gl.finish)
     at each mark so the time is the part's own; sbLanding.prof() reads the totals (ms) and the frame count */
  var PR=null;API.prof=function(on){if(on===true){PR={n:0};}else if(on===false){PR=null;}return PR;};
  var PXS=new Uint8Array(4);function gsync(){gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,PXS);} /* waits for the GPU (finish alone does not, in every engine) */
  function mk(n){if(!PR){return;}gsync();var t=performance.now();if(PR._t){PR[n]=(PR[n]||0)+(t-PR._t);}PR._t=t;}
  /* diagnostics (owner's report, 13 Dec 2026), off unless the address has ?bookstats or storage has storeybook.bookStats = "1": frames a
     second, frame time, the quality rung and scale, the drawing buffer, the pixel ratio and the graphics card, for a screenshot */
  var statsEl=null,statsTimer=0;
  function startStats(){
    var on=false;try{on=/[?&]bookstats\b/.test(location.search)||window.localStorage.getItem('storeybook.bookStats')==='1';}catch(e){}
    if(!on){return;}
    var gpu='';try{var x=gl.getExtension('WEBGL_debug_renderer_info');gpu=x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);}catch(e){}
    statsEl=D.createElement('pre');statsEl.id='sbl-stats';statsEl.setAttribute('aria-hidden','true');root.appendChild(statsEl);
    var f0=perf.frames,t0=performance.now(),d0=perf.drawn||0;
    statsTimer=window.setInterval(function(){
      var t=performance.now(),q=API.quality(),fps=((perf.drawn||0)-d0)/((t-t0)/1000);f0=perf.frames;t0=t;d0=perf.drawn||0;
      statsEl.textContent='StoreyBook book stats\n'+fps.toFixed(0)+' fps drawn   frame '+q.frameMs+' ms (screen '+q.vsync+' ms)\nmode '+MODE+'  tier '+TIER+'  rung '+q.level+'/'+(q.levels-1)+'  scale '+q.scale+
        '\nbuffer '+canvas.width+' x '+canvas.height+'  css '+vw+' x '+vh+'  dpr '+(window.devicePixelRatio||1)+'\nmsaa '+(q.msaa?'on':'off')+'  glow '+(q.bloom?'on':'off')+'  soft focus '+(q.dof?'on':'off')+(perf.idle?'  idle (half rate)':'')+'\n'+gpu;
    },500);
  }
  function setTier(t){TIER=perf.tier=t;setupPost();}
  API.setTier=setTier;
  function resize(force){
    var r=stage.getBoundingClientRect();vw=Math.max(1,Math.round(r.width));vh=Math.max(1,Math.round(r.height));
    /* the textures follow the screen's pixel ratio (capped at 2); the drawing buffer also keeps within about 3.7 million pixels, times the scale */
    var nr=Math.min(window.devicePixelRatio||1,2),bud=Math.min(1,Math.sqrt(3.7e6/(vw*vh*nr*nr))),k=nr*bud*Q.scale,cw=Math.max(1,Math.round(vw*k)),ch=Math.max(1,Math.round(vh*k));
    if(canvas.width!==cw||canvas.height!==ch||nr!==ratio||force){var dr=nr!==ratio;ratio=nr;canvas.width=cw;canvas.height=ch;if(dr){list.forEach(function(T){T.dirty=true;});}setupPost();}
    if(handing()){handRect={x:0,y:0,w:vw,h:vh};}
    else if(app.parentNode===home()){var s=bookAppSize();
      if(app.style.width!==s[0]+'px'){app.style.width=s[0]+'px';app.style.height=s[1]+'px';}}
  }
  /* the book must sit fully on screen on a phone too, upright or on its side (owner, 12 Dec 2026): closed with its bolt, and open with the cover
     laid on the left and the bolt's keeper on the right. Starting from the usual distance, the camera backs away until the book's corners, as the
     camera sees them in perspective, are inside the screen, with room for the camera's drift with the pointer; on a short screen (under 700 px) also clear of the title above
     and the hint (closed) or the "straight away" box (open) below. Worked out once per screen size. A large screen keeps its usual framing */
  var fits={};
  function fitD(which,d0,asp,el,tx,tz){
    var key=which+vw+'x'+vh+' '+d0.toFixed(3);if(fits[key]){return fits[key];}
    var top=.94,bot=-.94;try{top=Math.min(top,1-2*(root.querySelector('.cp').getBoundingClientRect().bottom+4)/vh);}catch(e){}
    if(vh<700){try{var cp=root.querySelector('.cp').getBoundingClientRect(),lo=which==='open'?root.querySelector('.straight').getBoundingClientRect():hintEl.getBoundingClientRect();
      top=Math.min(top,1-2*(cp.bottom+6)/vh);bot=Math.max(bot,1-2*(lo.top-6)/vh);}catch(e){}}
    var P=persp(FOV,asp,.3,60),pts=[],d=d0,i,j,ok,xs=which==='open'?[-1.52,1.66]:[-.06,1.62];
    xs.forEach(function(x){[0,.32].forEach(function(y){[-1.06,1.06].forEach(function(z){pts.push([x,y,z]);});});});
    /* and the table lamp, up to its knob, so its switch is always on screen */
    var kt=lampKnobTop(),sr=LAMP_SHADE.rx*lampS();pts.push(kt,[LAMP.x-sr,.86,LAMP.z],[LAMP.x+sr,.86,LAMP.z],[LAMP.x,.86,LAMP.z-sr]);
    for(i=0;i<60;i++){
      var eye=[tx+d*Math.cos(el)*Math.sin(AZ),.12+d*Math.sin(el),tz+d*Math.cos(el)*Math.cos(AZ)],M=mmul(P,lookAt(eye,[tx,.12,tz],[0,1,0]));ok=true;
      for(j=0;j<pts.length;j++){var q=mproj(M,pts[j]);if(Math.abs(q[0])>.9||q[1]>top||q[1]<bot){ok=false;break;}}
      if(ok){break;}d*=1.03;
    }
    d*=1+Math.abs(AZ)*.25;fits[key]=d;return d; /* a little room round the turned book */
  }
  function camera(){
    var asp=vw/vh,tn=Math.tan(FOV/2),wide=smooth(.55,1.45,asp),eo=smooth(0,1,S.theta/TMAX);
    /* a three-quarter view, as in the sample picture (owner, 13 Dec 2026): from a little to the fore edge's side and lower, so the rolled edges
       and the page block show; less of it on a phone, where the cover must stay readable */
    /* the lamp: beside the book's top left corner; on a narrow phone, just behind the top edge, so the book can stay large */
    var lx=lerp(.25,-.3,wide),lz=lerp(-1.62,-1.75,wide); /* (and far enough back that, orbited, it never fills the view) */ /* behind the line the opening cover sweeps */if(lx!==LAMP.x||lz!==LAMP.z){LAMP.x=lx;LAMP.z=lz;LAMPM[12]=lx;LAMPM[14]=lz;LIGHT=lampBulb();if(SHM){LVP=mmul(persp(100*DEG,1,.2,12),lookAt(LIGHT,AIM,[0,1,0]));}shSig='';fits={};}
    var el=lerp(62,52,wide)*DEG;AZ=-lerp(8,14,wide)*DEG;
    /* the view's centre a little behind the book on a wide screen, so the lamp behind it and the book both fit below the title */
    var TZ=lerp(-.3,-.22,wide);
    var dC=fitD('closed',Math.max(1.28/tn,lerp(.99,1.2,wide)/(tn*asp)),asp,el,.76,TZ),dO=fitD('open',Math.max(1.3/tn,lerp(1.42,1.92,wide)/(tn*asp)),asp,el,lerp(.14,.02,wide),TZ);
    var d=lerp(dC,dO,eo)*(1+.3*wide*Math.pow(Math.sin(clamp(S.theta,0,Math.PI)),2)),tx=lerp(.76,lerp(.14,.02,wide),eo);
    /* the table: its centre to the left of the book and towards the viewer, so its far edge curves across the top of the picture */
    /* fitted (13 Dec 2026) to the owner's framing on a phone upright, a desktop and a phone on its side (whose wide view needs a larger table) */
    var lw=smooth(1.6,2.2,asp);TABLE_R=lerp(lerp(2.7,2.65,wide),3.8,lw);TBL[0]=lerp(lerp(0,-.25,wide),.2,lw);TBL[1]=lerp(lerp(.3,.2,wide),-.8,lw); /* (13 Dec 2026: back a little, so the lamp stands well on the top) */
    TMODEL[0]=TMODEL[10]=TABLE_R/TABLE_R0;TMODEL[12]=TBL[0];TMODEL[14]=TBL[1];
    /* zoom: the camera moves in or out along its line of sight; the point under the pointer stays where it is (the target moves towards it, by
       the same proportion), and the farther from the usual view, the farther the view may move from the book (none when zoomed out) */
    var z=S.z;d/=z;
    if(z!==zPrev&&cam&&cam.tgt){var hit=rayPlane(S.zAx,S.zAy,.12);if(hit){var kz=1-zPrev/z;pan[0]+=(hit[0]-cam.tgt[0])*kz;pan[1]+=(hit[2]-cam.tgt[2])*kz;}}
    zPrev=z;var lim=.35+Math.max(0,(z-1)/(ZMAX-1))*.75;pan[0]=clamp(pan[0],-lim,lim);pan[1]=clamp(pan[1],-lim,lim);
    /* orbit and pan (owner, 13 Dec 2026; SketchUp's mouse: book-head.js): round the book by up to about 35 degrees either way, between 30 and
       80 degrees up, and the view moved by up to 0.4 of the book's width, each with soft edges */
    var O=S.ov,a=AZ+softLim(O.y,-20*DEG,35*DEG),elo=softLim(el+O.e,30*DEG,80*DEG);
    var fx=-Math.sin(a),fz=-Math.cos(a),PX=softLim(O.x,-.6,.6),PZ=softLim(O.z,-.6,.6),ox=Math.cos(a)*PX+fx*PZ,oz=-Math.sin(a)*PX+fz*PZ;
    var target=[tx+pan[0]+ox,.12,TZ+pan[1]+oz],up=[0,1,0];
    /* the eye keeps its direction to the target, so a zoom is a dolly along the ray under the pointer (owner's report, 13 Dec 2026: zoom
       turned the view slightly): eye and target move together, the angle of view never changes, the point under the pointer stays put */
    var eye=[target[0]+d*Math.cos(elo)*Math.sin(a),.12+d*Math.sin(elo),target[2]+d*Math.cos(elo)*Math.cos(a)];
    /* the pointer's slight parallax, less while the view is turned */
    if(API.camLog&&API.camLog.length<2000){API.camLog.push([S.t,a,elo]);} /* test hook: the view, frame by frame */
    API.camView={yaw:a-AZ,el:elo,x:PX,z:PZ,f:[-Math.cos(elo)*Math.sin(a),-Math.sin(elo),-Math.cos(elo)*Math.cos(a)]};
    var par=1-.6*Math.min(1,(Math.abs(O.y)+Math.abs(O.e))*5+Math.abs(PX)+Math.abs(PZ));
    if(!REDUCED){eye[0]+=S.sx*.2*par;eye[2]+=-S.sy*.12*par;eye[1]+=S.sy*.05*par;}
    var page={w:PAGE_W,d:PAGE_D,g:.035,m:MARGIN,y:PAGE_Y};
    if(handing()&&handRect){
      var u=S.hand,sc=ease(clamp(u/.86,0,1)),sm=ease(clamp((u-.1)/.9,0,1));
      var cwp=Math.round(lerp(handFrom[0],handRect.w,sm)),chp=Math.round(lerp(handFrom[1],handRect.h,sm));
      if(sm>=1){cwp=handRect.w;chp=handRect.h;}
      if(app.style.width!==cwp+'px'||app.style.height!==chp+'px'){app.style.width=cwp+'px';app.style.height=chp+'px';}
      var dEnd=Math.max(PAGE_D,PAGE_W*handRect.h/handRect.w);
      page.m=MARGIN*(1-sm);page.g=.035*(1-sm);page.y=PAGE_Y+.012*sm;
      /* keep the texture area in step with the element: its size on the mesh follows the element's size */
      /* the raster mode follows the size of the picture it has, which is a moment behind the element while the page grows */
      var aw=cwp,ah=chp;if(RASTER&&tex.app.rw){aw=tex.app.rw;ah=tex.app.rh;}
      var inner=lerp(PAGE_D*(1-2*MARGIN),dEnd,sm);page.d=inner/(1-2*page.m);page.w=(inner*aw/ah)/(1-2*page.m);
      var k=dEnd/handRect.h,wEnd=dEnd*handRect.w/handRect.h;
      var c=[PAGE_X+wEnd/2,page.y,0];
      var eye2=[c[0]+(vw/2-(handRect.x+handRect.w/2))*k,c[1]+(vh*k/2)/tn,c[2]+(vh/2-(handRect.y+handRect.h/2))*k];
      var tgt2=[eye2[0],c[1],eye2[2]];
      eye=vlerp(eye,eye2,sc);target=vlerp(target,tgt2,sc);up=vnorm(vlerp([0,1,0],[0,0,-1],sc));
    }
    var f=vnorm(vsub(target,eye)),rt=vnorm(vcross(f,up)),uu=vcross(rt,f);
    cam={eye:eye,f:f,r:rt,u:uu,tn:tn,asp:asp,page:page,tgt:target};
    VP=mmul(persp(FOV,asp,.3,60),lookAt(eye,target,up));
  }
  var pan=[0,0],zPrev=1,AZ=0;
  /* a limit with a soft edge: the value runs freely in the middle and eases towards the limit over its last sixth */
  function softLim(v,lo,hi){var m=(hi-lo)/6;if(v>hi-m){return hi-m+m*Math.tanh((v-hi+m)/m);}if(v<lo+m){return lo+m-m*Math.tanh((lo+m-v)/m);}return v;}
  /* the ray through a point of the screen (-1..1 each way, y up) and where it meets the level y */
  function rayDir(nx,ny){return[cam.f[0]+cam.r[0]*nx*cam.tn*cam.asp+cam.u[0]*ny*cam.tn,cam.f[1]+cam.r[1]*nx*cam.tn*cam.asp+cam.u[1]*ny*cam.tn,cam.f[2]+cam.r[2]*nx*cam.tn*cam.asp+cam.u[2]*ny*cam.tn];}
  function rayPlane(nx,ny,y){if(!cam){return null;}var d=rayDir(nx,ny),t=(y-cam.eye[1])/d[1];if(!(t>0)){return null;}return[cam.eye[0]+d[0]*t,y,cam.eye[2]+d[2]*t];}
  /* test hook: where a point of the screen (CSS px) meets the table's level, and the table (centre x, z, radius) */
  API.groundAt=function(x,y){var h=rayPlane(x/vw*2-1,1-y/vh*2,0);return h&&{x:+h[0].toFixed(3),z:+h[2].toFixed(3),onTable:Math.hypot(h[0]-TBL[0],h[2]-TBL[1])<TABLE_R};};
  API.table=function(){return{x:TBL[0],z:TBL[1],r:TABLE_R};};
  API.pageRect=function(){if(R!==GLR){return R.pageRect?R.pageRect():null;}var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;[[PAGE_X,-PAGE_D/2],[PAGE_X+PAGE_W,-PAGE_D/2],[PAGE_X,PAGE_D/2],[PAGE_X+PAGE_W,PAGE_D/2]].forEach(function(c){var q=toPx([c[0],PAGE_Y,c[1]]);x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1]);});return{left:x0,top:y0,right:x1,bottom:y1};};
  function toPx(p){var q=mproj(VP,p);return[(q[0]*.5+.5)*vw,(1-(q[1]*.5+.5))*vh];}
  /* the button over the bolt: the plate, the rod across the fore edge and the keeper, as the camera sees them */
  function placeLatch(){
    if(latchBtn.hidden){return;}
    var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,yt=HY+TC;
    [[BOLT_A,yt,-.1],[BOLT_A,yt,.1],[W+.09,yt,-.1],[W+.09,yt,.1],[(BOLT_A+BOLT_B)/2,yt+.09,0],[W+.09,yt+.06,-.05]].forEach(function(p){
      var q=toPx(p);x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1]);});
    var pad=vw<700?12:8,st=latchBtn.style;
    st.transform='translate('+Math.round(x0-pad)+'px,'+Math.round(y0-pad)+'px)';st.width=Math.round(x1-x0+pad*2)+'px';st.height=Math.round(y1-y0+pad*2)+'px';
  }
  /* the lamp: its body, the shade outside and in, the knob (dipped while pressed); all, or for the depth pass the whole lamp */
  function drawLamp(depth){
    drawMesh(meshes.lampBody,0,11,null,{model:LAMPM});drawMesh(meshes.lampOut,0,12,null,{model:LAMPM});drawMesh(meshes.lampIn,0,13,null,{model:LAMPM});
    var km=LAMPM.slice();km[13]=-.006*S.lampPress;drawMesh(meshes.lampKnob,0,14,null,{model:km});
  }
  /* the lamp's switch: a button over the knob, as the camera sees it (at least 44 px for a finger) */
  function placeLamp(){
    var k=lampKnobTop(),r=LAMP_KNOB.r*lampS(),a=toPx([k[0],k[1]-r,k[2]]),b=toPx([k[0]+r*1.6,k[1]-r,k[2]]),q=toPx([k[0],k[1]-r*1.6,k[2]]),q2=toPx([k[0],k[1]+r*.4,k[2]]);
    var w=Math.max(44,Math.abs(b[0]-a[0])*2.4),h=Math.max(44,Math.abs(q2[1]-q[1])*2.2),st=lampBtn.style;
    st.transform='translate('+Math.round(a[0]-w/2)+'px,'+Math.round(a[1]-h/2)+'px)';st.width=Math.round(w)+'px';st.height=Math.round(h)+'px';
  }
  API.resting=function(){return R!==GLR||stopped;}; /* test hook: the scene has come to rest (draws nothing until something changes) */
  API.lampKnob=function(){var k=lampKnobTop();return toPx([k[0],k[1]-LAMP_KNOB.r*lampS(),k[2]]);};
  function drawMesh(m,mode,mat,T,o){
    o=o||{};
    gl.uniform1i(CU.uMode,mode);gl.uniform1i(CU.uMat,mat);gl.uniform1f(CU.uSU,o.su===undefined?1:o.su);gl.uniform1f(CU.uSlide,o.slide||0);gl.uniform1f(CU.uWarp,o.warp||0);
    gl.uniformMatrix4fv(CU.uModel,false,o.model||IDENT);
    if(o.curve){gl.uniform4fv(CU.uCurve,o.curve);}
    gl.uniform1f(CU.uHasTex,T?1:0);
    if(o.rip&&o.rip.a){gl.uniform1f(CU.uRipA,o.rip.a);gl.uniform4fv(CU.uImp,o.rip.arr);gl.uniform4f(CU.uPtr,o.rip.pu,o.rip.pv,o.rip.lift,0);}else{gl.uniform1f(CU.uRipA,0);}
    if(T){gl.bindTexture(gl.TEXTURE_2D,T.t);gl.uniform2f(CU.uTexel,1.5/Math.max(T.el.offsetWidth,1),1.5/Math.max(T.el.offsetHeight,1));}
    gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n);
  }
  /* ---- the pointer on the paper: a ray from the pointer to the nearest sheet under it, and the ripples it leaves ---- */
  function mkR(){return{imp:[],pu:0,pv:0,lift:0,lu:0,lv:0,lt:-9,spd:0,arr:new Float32Array(24),a:0,press:0};}
  var RIPS={cover:mkR(),tissue:mkR(),page:mkR()};
  API.ripples=function(){var o={};Object.keys(RIPS).forEach(function(k){o[k]={n:RIPS[k].imp.length,lift:+RIPS[k].lift.toFixed(2),a:RIPS[k].a};});return o;};
  function hitSheet(e,d,hy,a,off,L,HZ){ /* a sheet hinged on the spine at angle a; off is the face's height above the hinge plane */
    var cx=Math.cos(a),sy=Math.sin(a),nx=-sy,ny=cx,den=d[0]*nx+d[1]*ny;if(Math.abs(den)<1e-6){return null;}
    var t=(off-(e[0]*nx+(e[1]-hy)*ny))/den;if(t<=0){return null;}
    var px=e[0]+d[0]*t,py=e[1]+d[1]*t,pz=e[2]+d[2]*t,u=px*cx+(py-hy)*sy;
    return u<0||u>L||Math.abs(pz)>HZ?null:{t:t,u:u,v:pz};
  }
  function ripUpdate(dt,th,kc,tb,tk,p){
    var live=FX.ripple&&!REDUCED&&!handing(),hit=null,which=null;
    if(live&&S.inside){
      var e=cam.eye,d=[cam.f[0]+cam.r[0]*S.px*cam.tn*cam.asp+cam.u[0]*S.py*cam.tn,cam.f[1]+cam.r[1]*S.px*cam.tn*cam.asp+cam.u[1]*S.py*cam.tn,cam.f[2]+cam.r[2]*S.px*cam.tn*cam.asp+cam.u[2]*S.py*cam.tn],h;
      h=hitSheet(e,d,HY,th+kc*W/2,th>Math.PI/2?0:TC,W,HC/2);if(h){hit=h;which='cover';}
      if(p>.004){h=hitSheet(e,d,HY+.0015,tb+tk*TIS_L/2,0,TIS_L,.965);if(h&&(!hit||h.t<hit.t+1e-4)){hit=h;which='tissue';}}
      var tp=(PAGE_Y-e[1])/d[1];if(tp>0){var x=e[0]+d[0]*tp-PAGE_X,z=e[2]+d[2]*tp;if(x>0&&x<PAGE_W&&Math.abs(z)<PAGE_D/2&&(!hit||tp<hit.t)){hit={t:tp,u:x,v:z};which='page';}}
    }
    var resting=S.t-S.lastMove>1.2;
    Object.keys(RIPS).forEach(function(k){
      var R=RIPS[k],cur=which===k,inside=k==='cover'&&th<Math.PI/2;
      /* how much each surface gives: paper most, the tracing sheet a little more, the endpaper on its board less, the cloth cover only a faint press */
      var A=k==='page'?.012:k==='tissue'?.012:inside?.0022:.006,liftT=cur?(inside?-1:.5)*(resting?.5:1):0;
      if(cur){
        if(Math.abs(R.lift)<.02){R.pu=hit.u;R.pv=hit.v;R.lu=hit.u;R.lv=hit.v;}
        var f=1-Math.exp(-dt*14);R.pu+=(hit.u-R.pu)*f;R.pv+=(hit.v-R.pv)*f;
        var dist=Math.hypot(hit.u-R.lu,hit.v-R.lv);R.spd+=(dist/Math.max(dt,1e-3)-R.spd)*(1-Math.exp(-dt*6));
        /* a ripple each time the pointer has travelled a little way, larger when it moves faster; one from a press */
        var pressed=S.pressN!==R.press;R.press=S.pressN;
        if((dist>.07&&S.t-R.lt>.07)||pressed){R.imp.push({u:hit.u,v:hit.v,t0:S.t,s:pressed?1:clamp(.35+R.spd*.35,.35,1.5)});if(R.imp.length>6){R.imp.shift();}R.lt=S.t;R.lu=hit.u;R.lv=hit.v;}
      }else{R.spd=0;}
      R.lift+=(liftT-R.lift)*(1-Math.exp(-dt*(Math.abs(liftT)>Math.abs(R.lift)?5:2.5)));
      R.imp=R.imp.filter(function(m){return S.t-m.t0<3.2;});
      for(var i=0;i<6;i++){var m=R.imp[i];R.arr[i*4]=m?m.u:0;R.arr[i*4+1]=m?m.v:0;R.arr[i*4+2]=m?S.t-m.t0:0;R.arr[i*4+3]=m?m.s*(inside?.5:1):0;}
      R.a=FX.ripple&&!REDUCED&&(R.imp.length||Math.abs(R.lift)>.002)?A*(1-smooth(0,.25,S.hand)):0;
    });
  }
  /* ---- the bookmark: a silk ribbon from between the pages at the foot of the book, lying on the table, ending in a silk tassel (owner, 13 Dec 2026).
     Simulated as chains of points (Verlet): the ribbon, the tassel's head (heavier), and the tassel's threads hanging from it. Silk is heavy and
     slow here: strong air drag, a soft pull back to where it lay, friction on the wood. The pointer passing through it pushes it gently; a press
     that starts on it picks it up and drags it; let go, it settles back slowly. Reduced motion: no push and no idle sway (it can still be moved).
     The plain tier has fewer points and threads and a coarser step */
  var RB=(function(){
    var SUB=4,SUBS=2,lowQ=TIER!=='high',NR=lowQ?11:16,K=lowQ?20:80,M=lowQ?4:6,HL=.075,SL=lowQ?.085:.07,RW=.042,STEP=lowQ?1/60:1/90,IT=lowQ?4:7;
    var lastMv=0,pts=[],rib=[],head=null,strands=[],seg=0,acc=0,grabP=null,grabY=0,grabS=null,ref=null,calm=0,lastPx=null,vao=null,buf=null,data=null,nv=0,frame0=null;
    function P(x,y,z,w,r,isStrand){var p={x:x,y:y,z:z,px:x,py:y,pz:z,rx:x,ry:y,rz:z,w:w,r:r,s:!!isStrand};pts.push(p);return p;}
    /* the ribbon's resting line: out between the pages, down the foot of the book, then a lazy curve across the table to the left */
    /* (upright screens: down and a little to the left, below the book; wide screens: along the foot of the book and up its left side, where the
       table is) */
    var CTRL,CTRL_UP=[[.56,.215,.962],[.561,.2,.985],[.562,.12,.99],[.564,.055,.996],[.566,.036,1.04],[.568,.012,1.07],[.56,.004,1.13],[.52,.004,1.19],[.45,.004,1.235],[.37,.004,1.275]],
      CTRL_WIDE=[[.34,.215,.962],[.341,.2,.985],[.342,.12,.99],[.344,.055,.996],[.346,.036,1.04],[.348,.012,1.07],[.33,.004,1.125],[.24,.004,1.16],[.1,.004,1.17],[-.04,.004,1.15],[-.16,.004,1.1]];
    function along(t){ /* the point at arc length t of the resting line */
      for(var i=0;i<CTRL.length-1;i++){var a=CTRL[i],b=CTRL[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);if(t<=l||i===CTRL.length-2){var u=Math.min(1,t/l);return[lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u)];}t-=l;}}
    function build(){
      var sr=stage.getBoundingClientRect();CTRL=sr.height>sr.width?CTRL_UP:CTRL_WIDE;
      var tot=0,i,j;for(i=0;i<CTRL.length-1;i++){tot+=Math.hypot(CTRL[i+1][0]-CTRL[i][0],CTRL[i+1][1]-CTRL[i][1],CTRL[i+1][2]-CTRL[i][2]);}
      tot-=HL+.02;seg=tot/NR;
      for(i=0;i<=NR;i++){var q=along(i*seg);rib.push(P(q[0],q[1],q[2],i<2?0:1,.0035));}
      var e=rib[NR],dv=vnorm(vsub([e.x,e.y,e.z],[rib[NR-1].x,rib[NR-1].y,rib[NR-1].z]));
      head=P(e.x+dv[0]*HL,.028,e.z+dv[2]*HL,.35,.028);
      var hd=vnorm([head.x-e.x,0,head.z-e.z]),side=[-hd[2],0,hd[0]];
      for(j=0;j<K;j++){var st=[],sp=(j/(K-1)-.5)*(.6+.4*Math.abs(Math.sin(j*12.9898)));
        for(i=1;i<=M;i++){var f=i*SL,fan=sp*.036+sp*f*.14;st.push(P(head.x+hd[0]*f+side[0]*fan,.004,head.z+hd[2]*f+side[2]*fan,1,.003,true));}
        strands.push(st);}
      var per=NR*SUB*6+K*M*SUBS*6;data=new Float32Array(per*11);
      vao=gl.createVertexArray();gl.bindVertexArray(vao);buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
      [[0,3,0],[1,3,12],[2,2,24],[3,3,32]].forEach(function(a){gl.enableVertexAttribArray(a[0]);gl.vertexAttribPointer(a[0],a[1],gl.FLOAT,false,44,a[2]);});
      gl.bindVertexArray(null);
      var hm=new Mesh();hm.lathe([[0,.006],[.006,.016],[.016,.022],[.026,.019],[.034,.022],[.044,.019],[.052,.021],[.062,.017],[.07,.019],[.075,.02]],22) /* a short braided knot */;meshes.tHead=upload(hm);
    }
    /* the head's frame: along the ribbon's last stretch, with two directions across it */
    function headFrame(){var e=rib[NR],a=vnorm([head.x-e.x,head.y-e.y,head.z-e.z]),u=vcross(a,[0,1,0]);if(vdot(u,u)<1e-4){u=[1,0,0];}u=vnorm(u);var v=vcross(u,a);return{a:a,u:u,v:v};}
    function rootOf(j,F){var t=j/K*Math.PI*2*2.39996,rr=.019*Math.sqrt((j+.5)/K);return[head.x-F.a[0]*.004+(F.u[0]*Math.cos(t)+F.v[0]*Math.sin(t))*rr,head.y-F.a[1]*.006+(F.u[1]*Math.cos(t)+F.v[1]*Math.sin(t))*rr,head.z-F.a[2]*.006+(F.u[2]*Math.cos(t)+F.v[2]*Math.sin(t))*rr];}
    function link(a,b,L,k){var dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,wa=a.w,wb=b.w,ws=wa+wb;if(!ws){return;}var f=(d-L)/d/ws*(k||1);
      a.x+=dx*f*wa;a.y+=dy*f*wa;a.z+=dz*f*wa;b.x-=dx*f*wb;b.y-=dy*f*wb;b.z-=dz*f*wb;}
    function spread(a,b,L){var dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6;if(d<L){link(a,b,L,.25);}}
    /* the table, the book (as a block, the cover lying on it while closed), and the edge of the table */
    function box(p,x0,x1,z0,z1,top){
      if(p.x>x0&&p.x<x1&&p.z>z0-p.r&&p.z<z1+p.r&&p.y<top+p.r){
        var m=[top+p.r-p.y,z1+p.r-p.z,p.z-z0+p.r,x1+p.r-p.x,p.x-x0+p.r],i=m.indexOf(Math.min.apply(null,m));
        if(i===0){p.y=top+p.r;}else if(i===1){p.z=z1+p.r;}else if(i===2){p.z=z0-p.r;}else if(i===3){p.x=x1+p.r;}else{p.x=x0-p.r;}}
    }
    function collide(p){
      if(!p.w){return;}
      /* two blocks: the pages with the cover on them, and the back board, which stands out past the pages at the foot */
      var top=S.theta<Math.PI/2?HY+TC+.004:PAGE_Y+.004;
      box(p,-.06,W+.09,-HC/2-.004,PAGE_D/2+.006,top);box(p,-.06,W+.01,-HC/2-.004,HC/2+.006,TC+.004);
      var dx=p.x-TBL[0],dz=p.z-TBL[1];if(dx*dx+dz*dz<TABLE_R*TABLE_R&&p.y<p.r){p.y=p.r;}
    }
    function step(h){
      var drag=Math.exp(-2.4*h),fr=Math.exp(-4*h),g=-7,t=S.t,still=REDUCED;
      for(var i=0;i<pts.length;i++){var p=pts[i];if(!p.w){continue;}
        var vx=(p.x-p.px)*drag,vy=(p.y-p.py)*drag,vz=(p.z-p.pz)*drag;
        var mx=.06;vx=clamp(vx,-mx,mx);vy=clamp(vy,-mx,mx);vz=clamp(vz,-mx,mx);
        if(p.y<=p.r+.003){vx*=fr;vz*=fr;}
        p.px=p.x;p.py=p.y;p.pz=p.z;
        /* the silk's memory of where it lay: a soft pull back across the table */
        var k=p.s?12:7,ax=k*(p.rx-p.x),az=k*(p.rz-p.z);
        if(p.s&&!still&&p.y>p.r+.004){ax+=.35*Math.sin(t*.7+i*1.7);az+=.3*Math.cos(t*.53+i*2.3);} /* the faintest air in the room */
        p.x+=vx+ax*h*h;p.y+=vy+g*h*h;p.z+=vz+az*h*h;
      }
      if(grabP){var tg=grabTarget();if(tg){var f=1-Math.exp(-h*16);grabP.x+=(tg[0]-grabP.x)*f;grabP.y+=(tg[1]-grabP.y)*f;grabP.z+=(tg[2]-grabP.z)*f;}}
      for(var it=0;it<IT;it++){
        for(i=0;i<NR;i++){link(rib[i],rib[i+1],seg);}link(rib[NR],head,HL);
        for(i=0;i<NR-1;i++){spread(rib[i],rib[i+2],seg*1.75);}spread(rib[NR-1],head,(seg+HL)*.9);
        var F=headFrame();
        for(var j=0;j<K;j++){var st=strands[j],r0=rootOf(j,F),R0={x:r0[0],y:r0[1],z:r0[2],w:0};
          link(R0,st[0],SL);for(i=0;i<M-1;i++){link(st[i],st[i+1],SL);}for(i=0;i<M-2;i++){spread(st[i],st[i+2],SL*1.5);}spread(R0,st[1],SL*1.6);}
        for(i=0;i<pts.length;i++){collide(pts[i]);}
        if(grabP){var tg2=grabTarget();if(tg2&&IT-it<2){grabP.x=lerp(grabP.x,tg2[0],.3);grabP.y=lerp(grabP.y,tg2[1],.3);grabP.z=lerp(grabP.z,tg2[2],.3);}}
      }
    }
    /* the pointer passing through: each point near the pointer's path on screen is pushed along with it, the threads more than the ribbon */
    function stir(){
      if(REDUCED||grabP||!S.inside||handing()||!cam){lastPx=null;return;}
      var px=(S.px*.5+.5)*vw,py=(1-(S.py*.5+.5))*vh;
      if(!lastPx){lastPx=[px,py,S.px,S.py];return;}
      var ax=lastPx[0],ay=lastPx[1],bx=px-ax,by=py-ay,l2=bx*bx+by*by;if(l2<.25){return;}
      var wa=rayPlane(lastPx[2],lastPx[3],.01),wb=rayPlane(S.px,S.py,.01);lastPx=[px,py,S.px,S.py];if(!wa||!wb){return;}
      var dx=clamp(wb[0]-wa[0],-.06,.06),dz=clamp(wb[2]-wa[2],-.06,.06),Rp=coarse?38:28;
      for(var i=0;i<pts.length;i++){var p=pts[i];if(!p.w){continue;}var q=toPx([p.x,p.y,p.z]),t=clamp(((q[0]-ax)*bx+(q[1]-ay)*by)/l2,0,1),ex=q[0]-ax-bx*t,ey=q[1]-ay-by*t,d=Math.sqrt(ex*ex+ey*ey);
        if(d<Rp){var f=1-d/Rp;f=f*f*(p.s?.55:.3);p.x+=dx*f;p.z+=dz*f;p.y+=Math.min(.012,Math.hypot(dx,dz)*.12)*f;}}
    }
    function grabTarget(){if(!grabS){return null;}var h=rayPlane(grabS[0],grabS[1],grabY);if(!h){return null;}
      var dx=h[0]-TBL[0],dz=h[2]-TBL[1],l=Math.hypot(dx,dz),mx=TABLE_R-.2;if(l>mx){h[0]=TBL[0]+dx/l*mx;h[2]=TBL[1]+dz/l*mx;}return h;}
    function update(dt,light){
      if(!rib.length){return;}
      stir();acc=Math.min(acc+dt,.25);var n=0;while(acc>=STEP&&n<24){step(STEP);acc-=STEP;n++;} /* real time, even on a slow screen */
      var mv=0;pts.forEach(function(p){mv=Math.max(mv,Math.abs(p.x-p.px)+Math.abs(p.y-p.py)+Math.abs(p.z-p.pz));});
      lastMv=mv;calm=mv<.0004&&!grabP?calm+dt:0;if(!ref&&calm>.8){ref=pts.map(function(p){return[p.x,p.y,p.z];});}
      frame0=light;
    }
    /* the ribbon's shadow, as the lamp throws it onto the table */
    function shadow(){
      var L=frame0||LIGHT,arr=new Float32Array(96),line=rib.concat([head]),n=0,cx=0,cz=0,i;
      var st=strands.map(function(s){return s[s.length-1];}),tip={x:0,y:0,z:0};st.forEach(function(p){tip.x+=p.x/K;tip.y+=p.y/K;tip.z+=p.z/K;});line.push(tip);
      for(i=2;i<line.length&&n<24;i++){var p=line[i],a=Math.max(0,p.y)/(L[1]-p.y),x=p.x+(p.x-L[0])*a,z=p.z+(p.z-L[2])*a;
        arr[n*4]=x;arr[n*4+1]=z;arr[n*4+2]=Math.max(0,p.y-.004);arr[n*4+3]=p===head?.04:p===tip?.05:RW*.92;cx+=x;cz+=z;n++;}
      cx/=n;cz/=n;var rr=0;for(i=0;i<n;i++){rr=Math.max(rr,Math.hypot(arr[i*4]-cx,arr[i*4+1]-cz));}
      gl.uniform4fv(U.uRib,arr);gl.uniform1i(U.uRibN,n);gl.uniform4f(U.uRibBB,cx,cz,rr+.4,0);
    }
    function put(o,p,nm,u,v,t){data[o]=p[0];data[o+1]=p[1];data[o+2]=p[2];data[o+3]=nm[0];data[o+4]=nm[1];data[o+5]=nm[2];data[o+6]=u;data[o+7]=v;data[o+8]=t[0];data[o+9]=t[1];data[o+10]=t[2];return o+11;}
    function quadStrip(o,A,B,wa,wb,na,nb,ta,tb,va,vb){ /* one piece of a strip: centres A, B; half widths along wa, wb */
      var a0=[A[0]-wa[0],A[1]-wa[1],A[2]-wa[2]],a1=[A[0]+wa[0],A[1]+wa[1],A[2]+wa[2]],b0=[B[0]-wb[0],B[1]-wb[1],B[2]-wb[2]],b1=[B[0]+wb[0],B[1]+wb[1],B[2]+wb[2]];
      o=put(o,a0,na,0,va,ta);o=put(o,a1,na,1,va,ta);o=put(o,b1,nb,1,vb,tb);o=put(o,a0,na,0,va,ta);o=put(o,b1,nb,1,vb,tb);return put(o,b0,nb,0,vb,tb);}
    /* the drawn ribbon and threads follow a smooth curve through the simulated points (Catmull-Rom, several pieces between two points), so no
       kink shows whatever the screen or the tier */
    function hash1(j){var x=Math.sin(j*12.9898)*43758.5453;return x-Math.floor(x);}
    function cr(a,b,c,d,t){var t2=t*t,t3=t2*t;return[0,1,2].map(function(k){return .5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3);});}
    function smoothLine(P,n){var out=[],L=P.length,i,j;for(i=0;i<L-1;i++){var a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(L-1,i+2)];for(j=0;j<n;j++){out.push(cr(a,b,c,d,j/n));}}out.push(P[L-1]);return out;}
    function draw(sp){
      if(!rib.length){return;}
      var o=0,i,j,frames=[],C=smoothLine(rib.map(function(p){return[p.x,p.y,p.z];}),SUB),NC=C.length-1;
      for(i=0;i<=NC;i++){var a=C[Math.max(0,i-1)],b=C[Math.min(NC,i+1)],t=vnorm(vsub(b,a)),w=vcross(t,[0,1,0]);w=vnorm([w[0]-.04,w[1],w[2]]);w=vnorm(vsub(w,[t[0]*vdot(w,t),t[1]*vdot(w,t),t[2]*vdot(w,t)]));
        frames.push({c:C[i],t:t,w:[w[0]*RW/2,w[1]*RW/2,w[2]*RW/2],n:vcross(w,t)});}
      for(i=0;i<NC;i++){var A=frames[i],B=frames[i+1];o=quadStrip(o,A.c,B.c,A.w,B.w,A.n,B.n,A.t,B.t,i/NC,(i+1)/NC);}
      var nRib=o/11,F=headFrame(),e=cam.eye;
      for(j=0;j<K;j++){var st=strands[j],r0=rootOf(j,F),chain=smoothLine([r0].concat(st.map(function(p){return[p.x,p.y,p.z];})),SUBS),NS=chain.length-1;
        for(i=0;i<NS;i++){var p0=chain[i],p1=chain[i+1],tt=vnorm(vsub(p1,p0)),ww=vnorm(vcross(tt,vsub(e,p0))),tw=.0026+.0028*hash1(j),ka=tw*(1-.35*i/NS),kb=tw*(1-.35*(i+1)/NS),nn=vcross(ww,tt);
          o=quadStrip(o,p0,p1,[ww[0]*ka,ww[1]*ka,ww[2]*ka],[ww[0]*kb,ww[1]*kb,ww[2]*kb],nn,nn,tt,tt,i/NS,(i+1)/NS);}}
      nv=o/11;
      gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,o);
      gl.uniform1i(CU.uMode,3);gl.uniform1f(CU.uRipA,0);gl.uniform1f(CU.uSlide,0);gl.uniform1f(CU.uSU,1);gl.bindVertexArray(vao);
      /* soft edges: the shader fades the last pixel of each edge, blended over the table */
      if(!sp){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);}
      gl.uniform1i(CU.uMat,8);gl.uniform1f(CU.uHasTex,0);gl.drawArrays(gl.TRIANGLES,0,nRib);
      gl.uniform1f(CU.uHasTex,1);gl.drawArrays(gl.TRIANGLES,nRib,nv-nRib);gl.disable(gl.BLEND);
      var E=rib[NR],ax=F.a,M4=[ax[0],ax[1],ax[2],0,F.u[0],F.u[1],F.u[2],0,F.v[0],F.v[1],F.v[2],0,E.x,E.y,E.z,1];
      gl.uniform1f(CU.uHasTex,0);drawMesh(meshes.tHead,0,9,null,{model:M4});
    }
    /* screen box of the tassel (head and threads), how far anything is from where it settled, and whether it is held: for the checks */
    API.tassel=function(){if(!cam||!head){return null;}var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;[head].concat(strands.map(function(s){return s[s.length-1];}),strands.map(function(s){return s[0];})).forEach(function(p){var q=toPx([p.x,p.y,p.z]);x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1]);});
      var d=0;if(ref){pts.forEach(function(p,i){d=Math.max(d,Math.hypot(p.x-ref[i][0],p.y-ref[i][1],p.z-ref[i][2]));});}
      var hq=toPx([head.x,head.y,head.z]);return{left:x0,top:y0,right:x1,bottom:y1,head:hq,disp:ref?d:null,settled:!!ref,held:!!grabP,speed:lastMv};};
    return{
      build:build,update:update,shadow:shadow,draw:draw,calm:function(){return calm>.3&&!grabP;},still:function(){return calm>1&&!grabP;},
      grab:function(x,y,type){
        if(!cam||handing()||!head){return false;}var best=null,bd=type==='touch'?32:22;
        pts.forEach(function(p,i){if(!p.w||(!p.s&&rib.indexOf(p)>=0&&rib.indexOf(p)<4)){return;}var q=toPx([p.x,p.y,p.z]),d=Math.hypot(q[0]-x,q[1]-y);if(d<bd){bd=d;best=p;}});
        if(!best){return false;}if(best.s){best=head;}
        grabP=best;grabY=Math.max(best.y,0)+.08;grabS=[x/vw*2-1,1-y/vh*2];return true;},
      grabMove:function(x,y){grabS=[x/vw*2-1,1-y/vh*2];},
      release:function(){grabP=null;grabS=null;}
    };
  })();
  function draw(){
    camera();
    var p=S.theta/TMAX,th,kc;
    if(S.phase==='closed'){th=S.strain*6*DEG;kc=(S.strain*.9*DEG-th)*2/W;}
    else{th=S.theta;kc=clamp(S.flex/W,-th/W,(TMAX-th)/W);}
    var chord=th+kc*W/2;
    /* tissue: its root follows the cover, its free edge lags, so it curls */
    var tb=th*smooth(.04,.5,p)-.3*DEG*p,tt=th*smooth(.22,.97,p)-.3*DEG*p;tt=Math.min(tt,tb);
    var tk=(tt-tb)/TIS_L;
    ripUpdate(lastDt,th,kc,tb,tk,p);
    coverPx=Math.max(120,Math.abs(toPx([W,HY,0])[0]-toPx([0,HY,0])[0]));
    /* lamp, and a second small light that puts a glint under the pointer */
    var fl=REDUCED||SOFTGL?1:1+.07*(Math.sin(S.t*2.3)*Math.sin(S.t*3.7+1.3))+.03*Math.sin(S.t*11.3)*Math.sin(S.t*7.1);
    var light=LIGHT;
    var gx=S.sx,gy=S.sy;if(S.t-S.lastMove>3&&!REDUCED&&!SOFTGL){gx=Math.sin(S.t*.45)*.45;gy=Math.cos(S.t*.31)*.3-.05;}
    var rd=[cam.f[0]+cam.r[0]*gx*cam.tn*cam.asp+cam.u[0]*gy*cam.tn,cam.f[1]+cam.r[1]*gx*cam.tn*cam.asp+cam.u[1]*gy*cam.tn,cam.f[2]+cam.r[2]*gx*cam.tn*cam.asp+cam.u[2]*gy*cam.tn];
    var tp=(cam.eye[1]-.29)/-rd[1],hit=[cam.eye[0]+rd[0]*tp,.29,cam.eye[2]+rd[2]*tp];
    var gl2y=3.4,tm=(cam.eye[1]-.29)/((cam.eye[1]-.29)+(gl2y-.29));
    var glint=[cam.eye[0]+(hit[0]-cam.eye[0])/tm,gl2y,cam.eye[2]+(hit[2]-cam.eye[2])/tm];
    RB.update(lastDt,light);mk('cpu');
    var cc=[0,HY,th,kc];
    shadowPass(cc,th);mk('shadow');
    var aoOn=!!(post&&FX.post&&FX.ao!==false&&LADDER[Q.level][4]&&!handing())&&aoPass(cc,th,p);mk('ao');
    var usePost=!!(post&&FX.post);
    gl.bindFramebuffer(gl.FRAMEBUFFER,usePost?post.ms:null);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clearColor(.012,.009,.007,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(true);
    gl.useProgram(prog.p);
    gl.uniform2f(U.uDofP,Math.hypot(cam.eye[0]-.75,cam.eye[1]-.27,cam.eye[2]),1.5); /* focus on the book (gentler since the lamp joined it, 13 Dec 2026) */
    gl.uniformMatrix4fv(U.uVP,false,VP);gl.uniform3fv(U.uCam,cam.eye);gl.uniform3fv(U.uLight,light);gl.uniform3fv(U.uAim,AIM);gl.uniform3fv(U.uGlint,glint);
    gl.uniform1f(U.uLamp,fl*S.lampK);gl.uniform4f(U.uLampP,LAMP.x,LAMP.z,S.lampK,0);gl.uniform1f(U.uTime,S.t);gl.uniform1f(U.uHand,handing()?S.hand:0);gl.uniform1f(U.uOpen,p);
    gl.uniform1f(U.uGlow,smooth(.04,.5,p));gl.uniform4f(U.uTable,TBL[0],TBL[1],TABLE_R,0);gl.uniform1f(U.uFine,1);RB.shadow();
    gl.uniform4f(U.uCover,0,HY,chord,W);gl.uniform3f(U.uHasp,W+.05,.035,.6);
    gl.uniform4f(U.uPage,PAGE_X,cam.page.w,cam.page.d,cam.page.g);gl.uniform1f(U.uPageY,cam.page.y);gl.uniform1f(U.uMargin,cam.page.m);
    gl.uniform1f(U.uHover,0);gl.uniform1i(U.uTex,0);gl.uniform1i(U.uTex2,1);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex.strip.t);gl.activeTexture(gl.TEXTURE0);
    gl.uniform1i(U.uRugA,2);gl.uniform1i(U.uRugN,3);gl.uniform1f(U.uRugOn,rugN===2?1:0);
    gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,rugT?rugT[0]:null);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,rugT?rugT[1]:null);
    gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,SHM?SHM.t:null);gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,clothTex);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(U.uClothT,5);gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_CUBE_MAP,envCube);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(U.uEnvC,6);gl.uniform1f(U.uEnvOn,envCube&&!plain()?1:0);gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,walT);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(U.uWal,7);gl.uniform1f(U.uWalOn,walOn);
    gl.uniform1i(U.uShadow,4);if(LVP){gl.uniformMatrix4fv(U.uLVP,false,LVP);}gl.uniform4f(U.uShP,SHM&&FX.shadow!==false&&!plain()?1:0,SHM?1/SHM.n:0,BASE!=='high'?6:Q.level>=4?8:12,0); /* fewer taps down the quality ladder and on phones */
    mk('clear');
    /* front to back, so the depth test spares the table and the rug every pixel the book and the table hide (the rug, drawn first, used to be
       shaded over the whole screen) */
    drawMesh(meshes.coverOut,1,1,tex.cover,{curve:cc,warp:WARP,rip:th<Math.PI/2?RIPS.cover:null});
    if(th>.002){drawMesh(meshes.coverIn,1,2,tex.end,{curve:cc,warp:WARP,su:-1,rip:th>=Math.PI/2?RIPS.cover:null});}
    /* the page under a shut cover cannot be seen: it is not drawn */
    if(!handing()&&th>.002){gl.uniform1f(U.uHover,S.pageHover);gl.uniform1f(U.uPageY,cam.page.y+.006*S.pageHover);drawMesh(meshes.page,2,3,tex.app,{rip:RIPS.page});gl.uniform1f(U.uHover,0);gl.uniform1f(U.uPageY,cam.page.y);}
    drawMesh(meshes.body,0,6,null,{su:0});
    drawMesh(meshes.edges,0,4,null);
    drawMesh(meshes.coverEdge,1,6,null,{curve:cc,warp:WARP,su:1});
    
    drawMesh(meshes.keeper,0,5,null);
    drawLamp(false);
    gl.uniform1f(U.uHover,S.latchOpen?0:S.hover);
    drawMesh(meshes.boltPlate,1,5,tex.latch,{curve:cc,warp:WARP});
    gl.uniform1f(U.uHover,0);
    drawMesh(meshes.boltGuides,1,5,null,{curve:cc,warp:WARP});
    drawMesh(meshes.boltRod,1,5,null,{curve:cc,warp:WARP,slide:S.hasp*BOLT_RUN});
    mk('book');
    drawMesh(meshes.desk,0,0,null,{model:TMODEL});mk('table');
    drawMesh(meshes.floor,0,10,null);mk('rug');
    if(!handing()||S.hand<.6){RB.draw();}mk('ribbon');
    if(p>.004){
      gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);
      drawMesh(meshes.tissue,1,7,tex.tissue,{curve:[0,HY+.0015,tb,tk],rip:RIPS.tissue});
    }
    /* at the hand-over the page rises towards the camera over everything else on the table (the bolt's keeper stands taller than the page) */
    if(handing()){gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(true);gl.useProgram(prog.p);drawMesh(meshes.page,2,3,tex.app);gl.enable(gl.DEPTH_TEST);}
    var k=handing()?1-smooth(0,.5,S.hand):1;
    if(dustN&&k>0&&FX.dust){
      gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE,gl.ZERO,gl.ONE);gl.depthMask(false);gl.useProgram(progD.p);
      gl.uniformMatrix4fv(UD.uVP,false,VP);gl.uniform1f(UD.uTime,S.t);gl.uniform1f(UD.uPx,canvas.height/900*4.2);gl.uniform3fv(UD.uLight,light);gl.uniform3fv(UD.uAim,AIM);gl.uniform1f(UD.uK,k*.5*fl*S.lampK);
      gl.bindVertexArray(dustVao);gl.drawArrays(gl.POINTS,0,dustN);
    }
    gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ZERO,gl.SRC_COLOR,gl.ZERO,gl.ONE);gl.useProgram(progV.p);
    gl.uniform1f(UV.uK,k);gl.uniform1f(UV.uFade,REDUCED?1:smooth(0,1,S.fade));
    gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);
    gl.disable(gl.BLEND);gl.depthMask(true);mk('fx');
    if(usePost){
      /* resolve the multisampled picture, shrink it to a quarter in two smooth steps, blur it, and lay the glow and the far softening over it */
      var P=post;gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,P.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,P.rF);gl.blitFramebuffer(0,0,P.w,P.h,0,0,P.w,P.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);mk('resolve');
      var LV=LADDER[Q.level],glow=FX.bloom&&LV[2]?.6*k:0,soft=FX.dof&&LV[1]?k:0;
      if(glow>0||soft>0){
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER,P.rF);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,P.hF);gl.blitFramebuffer(0,0,P.w,P.h,0,0,P.hw,P.hh,gl.COLOR_BUFFER_BIT,gl.LINEAR);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER,P.hF);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,P.q0F);gl.blitFramebuffer(0,0,P.hw,P.hh,0,0,P.qw,P.qh,gl.COLOR_BUFFER_BIT,gl.LINEAR);
        gl.useProgram(progB.p);gl.uniform1i(UB.uS,0);gl.viewport(0,0,P.qw,P.qh);gl.activeTexture(gl.TEXTURE0);
        gl.bindFramebuffer(gl.FRAMEBUFFER,P.q1F);gl.bindTexture(gl.TEXTURE_2D,P.q0);gl.uniform2f(UB.uDir,1/P.qw,0);gl.drawArrays(gl.TRIANGLES,0,3);
        gl.bindFramebuffer(gl.FRAMEBUFFER,P.q0F);gl.bindTexture(gl.TEXTURE_2D,P.q1);gl.uniform2f(UB.uDir,0,1/P.qh);gl.drawArrays(gl.TRIANGLES,0,3);
      }mk('blur');
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);
      gl.useProgram(progP.p);gl.uniform1i(UP.uS,0);gl.uniform1i(UP.uB,1);gl.uniform1f(UP.uBloom,glow);gl.uniform1f(UP.uDof,soft);gl.uniform1f(UP.uDofR,10*canvas.height/1500);gl.uniform1i(UP.uAO,2);gl.uniform1f(UP.uAOk,aoOn?.85:0);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,aoOn?P.aoT:null);gl.activeTexture(gl.TEXTURE0);gl.uniform2f(UP.uPx,1/P.w,1/P.h);
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,P.q0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,P.rT);
      gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);mk('post');
    }
    placeLatch();placeLamp();
  }
  var heavy=0,drewLast=true,idleN=0,lastDrawAt=0,stopped=false,woke=false,idleAt=0;
  function frame(e){
    if(e&&e.changedElements){for(var i=0;i<e.changedElements.length;i++){for(var j=0;j<list.length;j++){if(list[j].el===e.changedElements[i]){list[j].seen=true;list[j].dirty=true;}}}}
    if(!running){return;}
    if(PR){gsync();PR._t=performance.now();PR.n++;}
    if(pendingP.length){try{if(!programsReady()){req();return;}}catch(err){giveUp(String(err&&err.message||err));return;}}
    var now=performance.now(),raw=now-lastNow,dt=Math.min(.25,raw/1000||0.016);lastNow=now;lastDt=Math.min(dt,.05);
    /* frame time: a screen that cannot keep up with the finishing passes (below about 25 frames a second for a second and more) drops to low quality */
    if(raw>0&&raw<1000){perf.frames++;perf.ms=perf.frames<5?raw:perf.ms+(raw-perf.ms)*.08;}
    adapt(drewLast&&!woke?raw:0);woke=false;
    /* frames that come slowly from the start: a software renderer the name did not give away */
    if(!SOFTGL&&perf.frames>12&&perf.frames<40&&perf.ms>55&&!window.__SB_TIER&&!window.__SB_FAKE_MS){SOFTGL=true;FX.dust=false;if(TIER==='high'){setTier('low');}} /* a frame left out on purpose (below) says nothing about speed */
    resize();
    var ok=true,hm=home();
    if(RASTER){var A=tex.app;if(A.rw&&(Math.round(app.offsetWidth)!==A.rw||Math.round(app.offsetHeight)!==A.rh)){A.dirty=true;}
      if(A.ready&&(S.theta>0||handing())){composeApp();}}
    /* the app page is re-drawn into its texture only while it can be seen (the cover open or opening, or the hand-over): its live stand-in
       changes fifteen times a second, and re-drawing it under a shut cover was a large part of an idle frame's cost */
    var pageSeen=S.theta>.002||handing();
    mk('compose');list.forEach(function(T){if(T.dirty&&(T.seen||RASTER)&&T.el.parentNode===hm&&(T!==tex.app||pageSeen||!T.ready)){refresh(T);perf.refreshes=(perf.refreshes||0)+1;}if(!T.ready){ok=false;}});mk('tex');
    if(ok){advance(dt);mk('state');
      /* nothing moving: draw every other frame (the dust and the lamp's flicker are slow enough for that) */
      var idle=(S.fade>=1||posterOn())&&(S.phase==='closed'||S.phase==='unlatched')&&!S.dragging&&!S.script&&Math.abs(S.vel)<1e-3&&S.t-S.lastMove>1.5&&!camBusy()&&RB.still()&&
        (!S.latchOpen||S.latchT>1.5)&&!(S.relatchT<2)&&Math.abs(S.hover-S.hoverT)<.005&&Math.abs(S.pageHover-S.pageHoverT)<.005&&Math.abs(S.strain-S.strainT)<.002&&S.lampK===S.lamp&&S.lampPress<.001&&RB.calm()&&!RIPS.cover.imp.length&&!RIPS.page.imp.length&&!RIPS.tissue.imp.length&&!probeAt&&!PR;
      /* the scene is whole: draw it now (whatever the rest rules say), then let the still picture go */
      var swap=posterOn()&&heavy&&(rugN===2&&walOn||S.phase!=='closed'||S.latchOpen||S.dragging||S.script||now-heavy>8000); /* somebody who opens the book before the rug is in sees it open, on a plain sand floor */ /* the picture stays until the heavy textures are in (GitHub, 14 Dec 2026: going early left their upload to land on the first click) */if(swap){idle=false;}
      idleN=idle?idleN+1:0;drewLast=!(idle&&idleN%2===0);perf.idle=idle;
      /* nothing has changed for a while (two seconds; at once on a software renderer): stop drawing altogether until something does (an input,
         a texture, the pointer). Input is never kept waiting by frames nobody needs */
      if(!idle){idleAt=now;}
      if(idle&&now-idleAt>(SOFTGL||posterOn()?150:2000)&&!window.__SB_FAKE_MS){stopped=true;perf.stopped=(perf.stopped||0)+1;return;}
      if(!drewLast){if(running){req();}return;}
      perf.drawn=(perf.drawn||0)+1;
      if(!heavy){heavy=now;API.marks.first=now;window.setTimeout(function(){loadRug();loadWalnut();},30);window.setTimeout(req,8100);} /* (the cloth detail is no longer used by any surface: not made) */
      /* the still picture goes once the scene is whole (its textures, the rug and the walnut), or after 4 s whatever */
lastDt=Math.min(.05,(now-lastDrawAt)/1000||.016);lastDrawAt=now; /* the time since the last drawn frame, for the parts that move as they are drawn */
      if(probeAt){draw();gl.readPixels(Math.round(probeAt[0]*canvas.width/vw),Math.round(canvas.height-probeAt[1]*canvas.height/vh),1,1,gl.RGBA,gl.UNSIGNED_BYTE,PX1);API.probed=[PX1[0],PX1[1],PX1[2]];probeAt=null;}
      /* the high-quality path draws through an antialiased buffer and blits; if a browser draws nothing that way (a black frame: some WebGL engines refuse a
         blit the others accept), drop to the direct path for good. Checked once, at the middle of the screen, after the fade-in (which starts from black) */
      else if(TIER==='high'&&!postChecked&&(REDUCED||S.fade>=1)){postChecked=true;draw();gl.readPixels(Math.round(canvas.width/2),Math.round(canvas.height/2),1,1,gl.RGBA,gl.UNSIGNED_BYTE,PX1);var e=gl.getError();if(e||(PX1[0]+PX1[1]+PX1[2])===0){API.tierFallback=e?'gl error '+e:'black frame';setTier('low');}}
else if(window.__SB_MEASURE){var t0=performance.now();draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,PX1);var dm=performance.now()-t0;perf.drawMs=perf.drawMs?perf.drawMs+(dm-perf.drawMs)*.1:dm;}else{draw();}if(swap){posterDone();}}
    else{gl.clearColor(.012,.009,.007,1);gl.clear(gl.COLOR_BUFFER_BIT);}
    if(running){req();}
  }
  /* the raster mode cannot draw its textures (a browser that refuses the painted canvas): the CSS book takes over */
  function giveUp(why){if(API.gone||R!==GLR){return;}API.initError=why;toCss();}
  return{
    init:function(){
      KPC=window.__SB_NOKPC?null:gl.getExtension('KHR_parallel_shader_compile');API.parallelCompile=!!KPC;API.rug='loading';
      var o=program(VS,FS,['uVP','uModel','uMode','uCurve','uPage','uPageY','uMat','uTex','uTex2','uTexel','uHasTex','uSU','uCam','uLight','uLamp','uGlint','uTime','uHand','uOpen','uMargin','uHover','uGlow','uCover','uTable','uHasp','uImp','uPtr','uRipA','uSlide','uRib','uRibN','uRibBB','uFine','uRugA','uRugN','uRugOn','uAim','uWarp','uShadow','uLVP','uShP','uClothT','uDofP','uEnvC','uEnvOn','uWal','uWalOn','uLampP']);
      prog=o;U=o.u;o=program(VS_DUST,FS_DUST,['uVP','uTime','uPx','uLight','uK','uAim']);progD=o;UD=o.u;o=program(VS_VIG,FS_VIG,['uK','uFade']);progV=o;UV=o.u;
      /* the shadow map, the finishing passes, the occlusion and the room map only where the tier uses them (the plain tier compiles none of them) */
      if(!plain()){
        o=program(VS,FS_DEPTH,['uVP','uModel','uMode','uCurve','uPage','uPageY','uSlide','uWarp','uRipA','uImp','uPtr']);progS=o;US=o.u;CU=U;setupShadow();
        o=program(VS_VIG,FS_BLUR,['uS','uDir']);progB=o;UB=o.u;o=program(VS_VIG,FS_POST,['uS','uB','uBloom','uDof','uDofR','uPx','uAO','uAOk']);progP=o;UP=o.u;
        o=program(VS_VIG,FS_SAO,['uD','uPx','uTn','uAsp']);progA=o;UA=o.u;o=program(VS_VIG,FS_ENV,['uFace','uRough','uLd'],true);progE=o;UE=o.u;bakeEnv();
      }else{CU=U;}
      aniso=gl.getExtension('EXT_texture_filter_anisotropic');anisoMax=aniso?Math.min(16,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)||8):0;
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
      build();
      /* the rug's two images, fetched now (only the book loads them); a plain sand colour stands in until both have arrived */
      if(window.__SB_EAGER){heavy=-1;loadRug();loadWalnut();}
      startStats(); /* the rug, the walnut and the cloth detail come after the first frame (heavy) */
      addTex('cover',texCover,2);addTex('end',texEnd,2);addTex('tissue',texTissue,2);addTex('latch',texLatch,2);addTex('strip',texStrip,3);addTex('app',app,-1);
      if(RASTER){
        /* the texture elements leave the canvas for a holder that is laid out but never seen, inside the layer so the book's styles reach them */
        hold=D.createElement('div');hold.id='sbl-hold';hold.setAttribute('aria-hidden','true');
        hold.style.cssText='position:absolute;left:0;top:0;width:0;height:0;overflow:hidden;pointer-events:none;z-index:-1';
        root.appendChild(hold);[texCover,texEnd,texTissue,texLatch,texStrip].forEach(function(e){hold.appendChild(e);});
      }else{canvas.onpaint=frame;}
      on(window,'resize',function(){if(running){req();}});
      /* the book's fonts arrive after the first paint: draw every texture again when they do */
      if(D.fonts&&D.fonts.addEventListener){on(D.fonts,'loadingdone',function(){list.forEach(function(T){T.dirty=true;T.seen=true;});});}
      canvas.addEventListener('webglcontextlost',function(ev){ev.preventDefault();running=false;});
    },
    grab:function(x,y,t){return RB.grab(x,y,t);},
    /* is a point of the screen (CSS px) on the open book's page? */
    hitPage:function(x,y){if(!cam){return false;}var h=rayPlane(x/vw*2-1,1-y/vh*2,PAGE_Y);return !!h&&h[0]>PAGE_X&&h[0]<PAGE_X+PAGE_W&&Math.abs(h[2])<PAGE_D/2;},grabMove:function(x,y){RB.grabMove(x,y);},release:function(){RB.release();},
    adopt:function(){ /* bring the app element back onto the page of the book */
      if(app.parentNode!==home()){var s=bookAppSize();app.style.width=s[0]+'px';app.style.height=s[1]+'px';home().appendChild(app);tex.app.seen=false;tex.app.dirty=true;}
    },
    kick:function(){req();},
    handover:function(){},
    /* the raster mode: is the picture of the page the size the page has now (the end of the hand-over waits for it)? */
    settled:function(){if(!RASTER){return true;}var A=tex.app;return !A.busy&&!A.dirty&&A.rw===Math.round(app.offsetWidth)&&A.rh===Math.round(app.offsetHeight);},
    /* removing the layer: no more paints, and the WebGL context is given back at once rather than when it is collected */
    stop:function(){canvas.onpaint=null;if(statsTimer){window.clearInterval(statsTimer);statsTimer=0;}if(rafId){window.cancelAnimationFrame(rafId);rafId=0;}var x=gl.getExtension('WEBGL_lose_context');if(x){x.loseContext();}
      list.forEach(function(T){if(T.base){T.base.width=T.base.height=0;}});if(appLive){appLive.width=appLive.height=0;}if(hold&&hold.parentNode){hold.parentNode.removeChild(hold);}}
  };
})();

/* =====================================================================================
   Renderer 2: the simpler version. The same elements, moved into a CSS 3D book.
   ===================================================================================== */
var CSSR=(function(){
  var cssBook=$('cssBook'),cbBook=$('cbBook'),cbCover=$('cbCover'),cbLeaf=$('cbLeaf'),cbPage=$('cbPage'),cbLatch=$('cbLatch'),cbRod=$('cbRod'),cbCam=$('cbCam'),cbLamp=$('cbLamp'),raf=0,cpan=[0,0],czPrev=1;
  /* framing (owner, 12 Dec 2026): the closed book with its bolt, and the open book, must sit fully on screen, clear of the title above and the
     hint or the "straight away" box below, at any size (a phone upright or on its side). Each of the two poses is drawn once, measured, and
     shrunk and moved until it fits; the book between them blends the two. Worked out again when the screen changes size */
  var fitC={k:1,dx:0,dy:0},fitO={k:1,dx:0,dy:0},fitFor='',fitting=false;
  function bounds(open){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    [cbPage,$('cbFront'),cbLatch,cbBook.querySelector('.cb-side'),cbBook.querySelector('.cb-fore'),cbBook.querySelector('.cb-block')].forEach(function(e){
      if(!e||(open&&e===cbLatch)){return;}var b=e.getBoundingClientRect();if(!b.width){return;}x0=Math.min(x0,b.left);y0=Math.min(y0,b.top);x1=Math.max(x1,b.right);y1=Math.max(y1,b.bottom);});
    return{x0:x0,y0:y0,x1:x1,y1:y1};}
  function refit(){
    var keep={th:S.theta,ph:S.phase,st:S.strain,h:S.hasp,sx:S.sx,sy:S.sy},r=stage.getBoundingClientRect();
    var m=Math.max(10,r.width*.03),cp=root.querySelector('.cp').getBoundingClientRect(),lo=hintEl.getBoundingClientRect(),ft=root.querySelector('.straight').getBoundingClientRect();
    fitting=true;S.sx=S.sy=0;S.strain=0;
    [[fitC,0,'closed',lo.top],[fitO,TMAX,'unlatched',ft.top]].forEach(function(c){
      var F=c[0];F.k=1;F.dx=0;F.dy=0;S.theta=c[1];S.phase=c[2];S.hasp=0;
      var ax0=r.left+m,ax1=r.right-m,ay0=cp.bottom+8,ay1=c[3]-8;
      for(var i=0;i<5;i++){draw();var b=bounds(c[1]>0),sc=Math.min(1,(ax1-ax0)/(b.x1-b.x0),(ay1-ay0)/(b.y1-b.y0));
        if(sc<.999){F.k*=sc;continue;}
        var dx=b.x0<ax0?ax0-b.x0:b.x1>ax1?ax1-b.x1:0,dy=b.y0<ay0?ay0-b.y0:b.y1>ay1?ay1-b.y1:0;if(Math.abs(dx)<.5&&Math.abs(dy)<.5){break;}F.dx+=dx;F.dy+=dy;}
    });
    S.theta=keep.th;S.phase=keep.ph;S.strain=keep.st;S.hasp=keep.h;S.sx=keep.sx;S.sy=keep.sy;fitting=false;
  }
  function draw(){if(posterOn()){posterDone();}if(!API.marks.scene){API.marks.scene=performance.now();}
    var r=stage.getBoundingClientRect();vw=r.width;vh=r.height;
    if(R===CSSR){API.bookRect=function(){var b=bounds(S.theta>TMAX/2);return{left:b.x0,top:b.y0,right:b.x1,bottom:b.y1,open:S.theta>TMAX/2};};}
    if(!fitting&&fitFor!==vw+'x'+vh){fitFor=vw+'x'+vh;refit();}
    var p=S.theta/TMAX,eo=smooth(0,1,p),wide=smooth(.55,1.45,vw/vh);
    var kC=Math.min(vw*.74/600,vh*.6/540),kO=Math.min(kC,vw*lerp(1.25,.94,wide)/1200);
    kC*=fitC.k;kO*=fitO.k;var k=lerp(kC,kO,eo);
    var tx=lerp(0,lerp(170,300,wide)*kO,eo)+lerp(fitC.dx,fitO.dx,eo),ty=lerp(fitC.dy,fitO.dy,eo);
    /* zoom, as in the WebGL book: the book grows about the point under the pointer */
    var z=fitting?1:S.z;
    if(!fitting&&z!==czPrev){var ax=(S.zAx*.5+.5)*vw,ay=(.5-S.zAy*.5)*vh,cx=vw/2+tx+cpan[0],cy=vh/2+ty+cpan[1],kz=1-z/czPrev;cpan[0]+=(ax-cx)*kz;cpan[1]+=(ay-cy)*kz;}
    if(!fitting){czPrev=z;var lim=Math.max(0,(z-1)/(ZMAX-1))*Math.min(vw,vh)*.35;cpan[0]=clamp(cpan[0],-lim,lim);cpan[1]=clamp(cpan[1],-lim,lim);tx+=cpan[0];ty+=cpan[1];}
    k*=z;
    var par=REDUCED||fitting?0:1;
    cbBook.style.transform='translate3d('+(tx-S.sx*10*par).toFixed(1)+'px,'+(ty+S.sy*6*par-10).toFixed(1)+'px,0) rotateX('+(50-S.sy*1.5*par).toFixed(2)+'deg) rotateZ('+(-S.sx*.8*par).toFixed(2)+'deg) scale('+k.toFixed(4)+')';
    var th=S.phase==='closed'?S.strain*3:S.theta/DEG*(178/188);
    cbCover.style.transform='translateZ(38px) rotateY('+(-th).toFixed(2)+'deg)';
    var tl=(S.theta/DEG)*smooth(.1,.95,p)*(177/188);
    cbLeaf.style.transform='translateZ(36px) rotateY('+(-tl).toFixed(2)+'deg)';
    cbLeaf.style.opacity=p>.004?'1':'0';texTissue.style.opacity=tl>88?'0':'1';cbLeaf.style.background='rgba(240,243,242,'+lerp(.55,.1,smooth(.8,1,p)).toFixed(2)+')';
    cbRod.style.transform='translateX('+(-S.hasp*34).toFixed(1)+'px)';
    /* the lamp's switch over its knob */
    var kb=cbLamp.querySelector('.cb-knob');if(kb){var kr=kb.getBoundingClientRect(),ls=lampBtn.style,lw=Math.max(44,kr.width*2.2);ls.transform='translate('+Math.round((kr.left+kr.right)/2-r.left-lw/2)+'px,'+Math.round((kr.top+kr.bottom)/2-r.top-lw/2)+'px)';ls.width=ls.height=Math.round(lw)+'px';}
    cbLatch.style.opacity=(1-smooth(.3,.5,p)).toFixed(2);
    coverPx=600*k;
    var s=bookAppSize();
    if(app.parentNode===cbPage){app.style.width=s[0]+'px';app.style.height=s[1]+'px';app.style.transform='scale('+(520/s[0]).toFixed(4)+')';}
    if(!latchBtn.hidden){var b=cbLatch.getBoundingClientRect(),st=latchBtn.style;
      st.transform='translate('+Math.round(b.left-r.left-6)+'px,'+Math.round(b.top-r.top-6)+'px)';st.width=Math.round(b.width+12)+'px';st.height=Math.round(b.height+12)+'px';}
  }
  function frame(){
    raf=0;if(!running){return;}
    var now=performance.now(),dt=Math.min(.25,(now-lastNow)/1000||0.016);lastNow=now;
    if(S.phase==='handover'){S.handT+=dt;/* the simpler version's zoom runs 0.95 s: its progress is kept in the same place as the 3D one's */S.hand=Math.min(1,S.handT/.95);if(S.handT>.95){S.hand=1;S.phase='filled';finish(450);}}
    if(S.phase==='filled'){if(running){raf=window.requestAnimationFrame(frame);}return;}
    else{advance(dt);}
    if(S.phase!=='app'){draw();}
    if(running){raf=window.requestAnimationFrame(frame);}
  }
  return{
    init:function(){
      root.classList.add('is-fallback');bigPics(function(){if(RUG&&RUG.albedo){root.style.setProperty('--sbl-rug','url('+RUG.albedo+')');}});canvas.style.display='none';cssBook.hidden=false;
      $('cbFront').appendChild(texCover);$('cbBack').appendChild(texEnd);cbLeaf.appendChild(texTissue);texTissue.style.transform='scale(.96)';cbPage.appendChild(texStrip);texStrip.style.transform='scale('+(520/600)+')';texStrip.style.transformOrigin='0 100%';texStrip.style.width='600px';
      texLatch.remove();cssBook.classList.toggle('lamp-off',!S.lamp);
      /* the lamp's side view, from book-lamp.js's outline (picture pixels, the lamp's axis at x 0) */
      var P=function(a){return a.map(function(p){return p[0].toFixed(1)+' '+p[1];});},B=LAMP_BODY,SH=LAMP_SHADE,K=LAMP_KNOB;
      var body='M'+P(B.slice(1).map(function(p){return[-p[0],p[1]];}).reverse()).join('L')+'L'+P(B.slice(1)).join('L')+'Z';
      var shade='M'+(-SH.rx)+' '+(SH.cy+SH.lip)+'L'+(-SH.rx)+' '+SH.cy+'A'+SH.rx+' '+SH.ry+' 0 0 1 '+SH.rx+' '+SH.cy+'L'+SH.rx+' '+(SH.cy+SH.lip)+'Z';
      cbLamp.innerHTML='<svg viewBox="-400 40 800 1070"><defs><linearGradient id="sbl-lpB" x1="0" x2="1"><stop offset="0" stop-color="#8f8a7c"/><stop offset=".35" stop-color="#e9e5d8"/><stop offset=".6" stop-color="#d4cfbf"/><stop offset="1" stop-color="#6f6a5e"/></linearGradient>'+
        '<radialGradient id="sbl-lpS" cx=".38" cy=".25" r=".9"><stop offset="0" stop-color="#f4f1e6"/><stop offset=".6" stop-color="#d8d2c0"/><stop offset="1" stop-color="#8d8776"/></radialGradient>'+
        '<radialGradient id="sbl-lpG" cx=".5" cy="1" r=".7"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".9"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient>'+
        '<radialGradient id="sbl-lpK" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#9aa0a6"/><stop offset="1" stop-color="#3a3e44"/></radialGradient></defs>'+
        '<path d="'+body+'" fill="url(#sbl-lpB)"/><path d="'+shade+'" fill="url(#sbl-lpS)"/><path class="lg" d="'+shade+'" fill="url(#sbl-lpG)"/>'+
        '<ellipse class="lg" cx="0" cy="'+(SH.cy+SH.lip)+'" rx="'+(SH.rx-SH.t)+'" ry="16" fill="#fff1d6"/><circle class="cb-knob" cx="0" cy="'+K.cy+'" r="'+K.r+'" fill="url(#sbl-lpK)"/></svg>';
    },
    lampChanged:function(){cssBook.classList.toggle('lamp-off',!S.lamp);},
    adopt:function(){if(app.parentNode!==cbPage){cbPage.appendChild(app);}cbCam.classList.remove('is-in');},
    kick:function(){if(!raf){raf=window.requestAnimationFrame(frame);}},
    hitPage:function(x,y){var r=stage.getBoundingClientRect(),b=cbPage.getBoundingClientRect();x+=r.left;y+=r.top;return x>b.left&&x<b.right&&y>b.top&&y<b.bottom;},
    pageRect:function(){var r=stage.getBoundingClientRect(),b=cbPage.getBoundingClientRect();return{left:b.left-r.left,top:b.top-r.top,right:b.right-r.left,bottom:b.bottom-r.top};},
    handover:function(){cbCam.style.transformOrigin='70% 55%';cbCam.classList.add('is-in');},
    stop:function(){if(raf){window.cancelAnimationFrame(raf);raf=0;}}
  };
})();

/* ---------- start ---------- */
function kick(){if(API.gone||S.phase==='filled'){return;}if(!running){running=true;lastNow=performance.now();}R.kick();}
R=MODE==='css'?CSSR:GLR;
/* the tech line names HTML-in-Canvas only where it is used; the painted textures show none; the CSS book says it is the simpler version */
var TECH_HIC='Drawn with HTML-in-Canvas',TECH_CSS='Showing the simpler version of the book';
function techFor(m){techLine.textContent=m==='hic'?TECH_HIC:m==='css'?TECH_CSS:'';techLine.hidden=!techLine.textContent;}
techFor(MODE);
API.hic=HIC;API.mode=MODE;
/* to the CSS book from the WebGL one, if that cannot start or cannot draw */
function toCss(){
  if(R===CSSR){return;}
  try{GLR.stop();}catch(e){}
  R=CSSR;MODE='css';HIC=RASTER=false;API.hic=false;API.mode='css';techFor('css');
  CSSR.init();CSSR.adopt();if(running){running=false;kick();}
}
startApp();
if(REDUCED){canvas.classList.remove('can-pull');}
try{R.init();}catch(err){
  API.initError=String(err&&err.message||err);
  /* if the WebGL scene cannot start, fall back to the CSS book */
  if(R===GLR){R=CSSR;MODE='css';HIC=RASTER=false;API.hic=false;API.mode='css';techFor('css');R.init();}
}
R.adopt();
/* wait for the book's fonts (at most 1.5 s) so the drawings are not first drawn in a stand-in face; the plain dark layer shows meanwhile */
var begun=false;function begin(){if(!begun){begun=true;API.marks.begin=performance.now();kick();}}
window.setTimeout(begin,1500);
try{Promise.all(['66px "Allerta Stencil"','600 12px "Barlow Condensed"','500 12px "Barlow Condensed"','400 12px "Barlow Condensed"','500 21px "Barlow"','600 17px "Barlow"','17px "Architects Daughter"'].map(function(f){return D.fonts.load(f);})).then(begin,begin);}catch(e){begin();}
}
if(D.body){start();}else{D.addEventListener('DOMContentLoaded',start,{once:true});}
