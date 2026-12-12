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
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNrm;layout(location=2) in vec2 aUV;
uniform mat4 uVP,uModel;uniform int uMode;uniform vec4 uCurve,uPage;uniform float uPageY;
out vec3 vW,vN,vT;out vec2 vUV,vL;
${RIP}
void main(){
  vec3 w,n,t,ap=aPos,an=aNrm;vec2 L=vec2(0.);
  if(uMode==1){ /* a sheet hinged on the spine whose angle changes along its width: the cover and the tracing sheet */
    float s=ap.x,a=uCurve.z+uCurve.w*s,h=uCurve.w*s*.5,sc=abs(h)<1e-4?1.:sin(h)/h,am=uCurve.z+h;
    vec2 c=s*sc*vec2(cos(am),sin(am)),T=vec2(cos(a),sin(a)),N=vec2(-T.y,T.x);
    c+=ap.y*N;w=vec3(uCurve.xy+c,ap.z);n=vec3(an.x*T+an.y*N,an.z);t=vec3(T,0.);L=vec2(s,ap.z);
  }else if(uMode==2){ /* the right-hand sheet: dips into the gutter, flattens and grows at the hand-over */
    float x=ap.x*uPage.y,sl=uPage.w/.16*exp(-x/.16);
    w=vec3(uPage.x+x,uPageY-uPage.w*exp(-x/.16),ap.z*uPage.z);n=normalize(vec3(-sl,1.,0.));t=normalize(vec3(1.,sl,0.));L=vec2(x,ap.z*uPage.z);
  }else{w=(uModel*vec4(ap,1.)).xyz;n=mat3(uModel)*an;t=mat3(uModel)*vec3(1.,0.,0.);}
  if(uRipA!=0.){w+=n*ripH(L);}
  vW=w;vN=n;vT=t;vUV=aUV;vL=L;gl_Position=uVP*vec4(w,1.);
}`;
var FS=`#version 300 es
precision highp float;
in vec3 vW,vN,vT;in vec2 vUV,vL;
uniform int uMat;uniform sampler2D uTex,uTex2;uniform vec2 uTexel;uniform float uHasTex,uSU;
${RIP}
uniform vec3 uCam,uLight,uGlint;uniform float uLamp,uTime,uHand,uOpen,uMargin,uHover,uGlow;uniform vec4 uCover,uTable;uniform vec3 uHasp;
out vec4 o;
/* the lamp, the dark room, and the lamp as the book is seen under it (a little less orange, as the eye adapts),
   with a faint cool bounce from the room so the blue cloth stays blue */
const vec3 WARM=vec3(1.,.76,.5);const vec3 AMB=vec3(.026,.022,.024);
const vec3 BOOK=vec3(1.,.9,.8);const vec3 FILL=vec3(.045,.065,.125);
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*noise(p);p=p*2.03+17.;a*=.5;}return s;}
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
float haspShadow(vec3 P){ /* the open hasp hanging off the fore edge */
  vec2 d=max(abs(P.xz-vec2(uHasp.x,0.))-vec2(uHasp.y,.13),0.);float l=length(d);return 1.-uHasp.z*(.5*exp(-l*16.)+.3*exp(-l*70.));
}
float lampAt(vec3 P){
  vec3 d=uLight-P;float r2=dot(d,d);vec3 ax=normalize(vec3(.55,0.,.15)-uLight);
  float c=dot(normalize(-d),ax);return 21.*smoothstep(.80,.975,c)/r2+.7/r2;
}
/* the coffee table: a rounded rectangle in plan (centre, half size, corner radius in uTable) */
float tableSD(vec2 p){vec2 q=abs(p-uTable.xy)-(uTable.zw-.45);return length(max(q,0.))+min(max(q.x,q.y),0.)-.45;}
vec3 irr(vec3 N,vec3 P,float sh){return AMB*(.7+.3*N.y)+WARM*uLamp*lampAt(P)*max(dot(N,normalize(uLight-P)),0.)*sh;}
vec3 irrB(vec3 N,vec3 P,float sh){return FILL*(.6+.4*N.y)+BOOK*1.3*uLamp*lampAt(P)*max(dot(N,normalize(uLight-P)),0.)*sh;}
vec3 spec(vec3 N,vec3 V,vec3 P,float sh,float g,float k){vec3 H=normalize(normalize(uLight-P)+V);return BOOK*uLamp*lampAt(P)*pow(max(dot(N,H),0.),g)*sh*k;}
vec3 env(vec3 r){
  float up=clamp(r.y*.5+.5,0.,1.);vec3 c=mix(vec3(.02,.014,.01),vec3(.42,.27,.13),up*up);
  c+=vec3(1.,.8,.5)*pow(max(dot(r,normalize(uLight-vW)),0.),9.)*.75*uLamp;
  c+=vec3(.5,.42,.3)*smoothstep(.2,.9,sin(r.x*5.+r.z*3.)*.5+.5)*up*.35;return c;
}
/* brass: the green book's metal, the room and lamp in its reflection */
vec3 metal(vec3 tint,vec3 N,vec3 V,vec3 P,float sh,float gloss){
  vec3 r=reflect(-V,N);float fr=pow(1.-max(dot(N,V),0.),5.);
  vec3 H=normalize(normalize(uLight-P)+V),H2=normalize(normalize(uGlint-P)+V);
  vec3 c=env(r)*(.55+.6*fr);
  c+=vec3(1.,.82,.55)*uLamp*lampAt(P)*sh*pow(max(dot(N,H),0.),gloss)*2.6;
  c+=vec3(1.,.93,.8)*(pow(max(dot(N,H2),0.),gloss*2.5)*5.+pow(max(dot(N,H2),0.),14.)*.35);
  return tint*c;
}
/* silver foil: a paler, greyer reflection of the room than brass gets, a broad sheen and a highlight. Toned down (owner's review, 12 Dec 2026):
   a dimmer, greyer reflection and a darker body, so between highlights it reads as metal rather than white print */
vec3 silver(vec3 N,vec3 V,vec3 P,float sh,float gloss){
  vec3 r=reflect(-V,N);float fr=pow(1.-max(dot(N,V),0.),5.);
  vec3 H=normalize(normalize(uLight-P)+V),H2=normalize(normalize(uGlint-P)+V);
  vec3 e=env(r);e=mix(vec3(lum(e)),e,.3)*1.05+.012;
  float nh=max(dot(N,H),0.),la=uLamp*lampAt(P)*sh;
  vec3 c=e*(.42+.6*fr)+vec3(1.,.93,.84)*la*(pow(nh,gloss)*2.2+pow(nh,8.)*.12);
  c+=vec3(1.,.98,.95)*(pow(max(dot(N,H2),0.),gloss*2.5)*4.+pow(max(dot(N,H2),0.),16.)*.25);
  return c*vec3(.72,.75,.8);
}
/* a restrained grade after the filmic curve: a touch of contrast, blacks deep but lifted off zero */
vec3 grade(vec3 c){c=mix(c,c*c*(3.-2.*c),.12);return c*.988+vec3(.011,.0085,.0075);}
float ridged(vec2 p){return 1.-abs(2.*noise(p)-1.);}
float pebble(vec2 p){return ridged(p)*.6+ridged(p*2.3+7.)*.3+noise(p*6.)*.1;}
vec3 tone(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
/* plain weave of bookcloth: height, its slope, and a per-thread shade */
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
  if(uMat==0&&vW.y<-1.){ /* the floor of the room, well below the table, falling into shadow */
    vec2 p=vW.xz;float pl=p.x/1.7,plank=floor(pl),po=hash(vec2(plank,5.))*30.;
    float g=fbm(vec2(p.x*.5+po,p.y*3.)),fz=fract(pl);
    vec3 fl=mix(vec3(.03,.017,.009),vec3(.1,.055,.026),g)*(.75+.45*hash(vec2(plank,9.)))*mix(.4,1.,smoothstep(0.,.01,fz)*smoothstep(0.,.01,1.-fz));
    float a=(-.07-vW.y)/(uLight.y-vW.y);vec2 q=p+a*(uLight.xz-p);float ts=smoothstep(-.35,.5,tableSD(q));
    float d=tableSD(p),ao=mix(.35,1.,smoothstep(-.4,1.4,d));
    col=fl*(AMB*(1.4+5.*exp(-max(d,0.)*.9))*ao+WARM*uLamp*lampAt(vW)*max(dot(N,L),0.)*mix(.06,1.,ts)*1.3)*exp(-max(d,0.)*.3);
    /* the room beyond the table, lifted a little so the table's edge stands out against it (owner's review, 12 Dec 2026) */
    col=col*1.6+fl*vec3(.06,.05,.05)*exp(-max(d,0.)*.25);
  }else if(uMat==0){ /* the coffee table: the green book's dark wood, with a rounded edge */
    float top=step(.9,N.y);
    vec2 p=vW.xz+(1.-top)*vec2(0.,vW.y*.2);float pl=p.y/1.15+.37,plank=floor(pl),po=hash(vec2(plank,7.))*40.;
    vec2 gq=vec2(p.x*.55+po,p.y*3.2);float wv=fbm(gq),g1=fbm(vec2(p.x*1.1+po,p.y*7.)+wv*2.),g2=noise(vec2(p.x*5.+po,p.y*150.));
    float ring=.5+.5*sin(p.y*34.+wv*26.+po);ring=mix(ring,ring*ring,.6);
    vec3 wood=mix(vec3(.045,.018,.008),vec3(.19,.088,.034),clamp(.2+.55*smoothstep(.3,.7,g1)+.32*ring,0.,1.));
    wood*=(.74+.4*g2)*(.8+.4*hash(vec2(plank,3.)));
    float fz=fract(pl);wood*=mix(mix(1.,.3,top),1.,smoothstep(0.,.006,fz)*smoothstep(0.,.006,1.-fz));
    float la=lampAt(vW),sh=mix(1.,min(bookShadow(vW),coverShadow(vW))*haspShadow(vW),top);
    vec2 dd=max(abs(p-vec2(.72,0.))-vec2(.78,1.03),0.);float ao=(1.-.8*exp(-length(dd)*10.))*(1.-.4*exp(-length(dd)*60.)); /* plus a tight contact shadow where the book meets the table */
    col=wood*(AMB*1.3*ao+WARM*uLamp*la*max(dot(N,L),0.)*sh);
    vec3 Nw=normalize(N+vec3(g2-.5,0.,g1-.5)*.05);float fr=pow(1.-max(dot(N,V),0.),4.);
    vec3 H=normalize(L+V);col+=WARM*uLamp*la*sh*pow(max(dot(Nw,H),0.),80.)*(.25+fr);
    /* the rounded edge: a soft waxed sheen that runs along it, so the table reads as a table */
    col+=(1.-top)*(WARM*uLamp*(la*.5+.05)*pow(max(dot(N,H),0.),6.)*.5+wood*.6*fr);
    /* a faint rim light along the edge, so the table's outline is visible against the dark room (owner's review, 12 Dec 2026) */
    col+=(1.-top)*vec3(1.,.72,.45)*.05*smoothstep(-.2,.7,N.y)*(.5+.5*fr);
    col+=wood*vec3(.2,.3,.5)*uGlow*.5*exp(-dot(p-vec2(.75,0.),p-vec2(.75,0.))*.5);
  }else if(uMat==1){ /* bookcloth cover with foil-blocked drawing; samples the real HTML */
    vec3 t=texture(uTex,vUV).rgb;
    float fm=smoothstep(.36,.66,lum(t));
    float fL=smoothstep(.36,.66,lum(texture(uTex,vUV-vec2(uTexel.x,0.)).rgb)),fR=smoothstep(.36,.66,lum(texture(uTex,vUV+vec2(uTexel.x,0.)).rgb));
    float fD=smoothstep(.36,.66,lum(texture(uTex,vUV-vec2(0.,uTexel.y)).rgb)),fU=smoothstep(.36,.66,lum(texture(uTex,vUV+vec2(0.,uTexel.y)).rgb));
    vec2 ge=vec2(fR-fL,fU-fD);
    vec2 wp=vUV*vec2(176.,242.);vec4 wv=weave(wp);
    float fw=length(fwidth(wp));float wk=1.-smoothstep(.4,.85,fw);
    vec3 Nc=normalize(N-(T*wv.y+B*wv.z)*.13*wk+(T*ge.x+B*ge.y)*.5);
    vec3 cloth=lin(vec3(.05,.15,.28))*(1.+wk*(.34*(wv.w-.5)+.55*(wv.x-.62)))*(.93+.12*fbm(vUV*vec2(9.,12.)));
    float sh=1.;
    vec3 cl=cloth*irrB(Nc,vW,sh)+spec(Nc,V,vW,sh,14.,.035)*(.3+wv.x*wk)+FILL*pow(1.-max(dot(Nc,V),0.),4.)*cloth*6.;
    vec3 Nf=normalize(N+(T*ge.x+B*ge.y)*.7-(T*wv.y+B*wv.z)*.035*wk+(T*(noise(wp*.7)-.5)+B*(noise(wp*.7+9.)-.5))*.05);
    vec3 cf=silver(Nf,V,vW,sh,110.)*(.86+.2*wv.x*wk);
    col=mix(cl,cf,fm);
  }else if(uMat==2){ /* inside cover: cloth turn-ins, paper and cyanotype; samples the real HTML */
    vec3 t=texture(uTex,vUV).rgb;vec3 base=lin(t)*(.95+.09*fbm(vUV*vec2(110.,150.)));
    float gut=mix(.55,1.,smoothstep(0.,.09,1.-vUV.x));
    col=base*irrB(N,vW,1.)*gut+spec(N,V,vW,1.,20.,.025)*gut;
    col+=base*vec3(.3,.45,.8)*uGlow*.2*smoothstep(.0,.6,vUV.x);
  }else if(uMat==3){ /* the right-hand drawing sheet: paper margin, sheet border, title strip, the live app inside */
    float m=uMargin;vec2 q=(vUV-m)/(1.-2.*m);
    vec2 ib=smoothstep(vec2(0.),vec2(.003),q)*smoothstep(vec2(0.),vec2(.003),1.-q);float inside=mix(ib.x*ib.y,1.,step(m,.0005));
    vec3 ac=texture(uTex,clamp(q,0.,1.)).rgb;
    vec3 paper=lin(vec3(.93,.94,.92))*(.95+.08*fbm(vUV*vec2(50.,66.)));
    float ink=0.;
    if(m>.0005){
      vec2 pm=abs(q-.5)-.5;ink=smoothstep(.0045,.0015,abs(max(pm.x,pm.y)-.012));
      float bl=m-.012*(1.-2.*m);vec2 sq=(vUV-vec2(bl,.0065))/vec2(1.-2.*bl,bl-.0105);
      if(sq.x>0.&&sq.x<1.&&sq.y>0.&&sq.y<1.){ink=max(ink,texture(uTex2,sq).a);}
    }
    paper=mix(paper,lin(vec3(.09,.14,.23)),ink*.9);
    float sh=coverShadow(vW),gut=mix(.5,1.,smoothstep(0.,.15,vUV.x));
    vec3 lit=irrB(N,vW,sh)*gut;
    vec3 a=lin(ac);
    col=mix(paper*lit+spec(N,V,vW,sh,18.,.02),a*(lit*.62+vec3(.7)*uGlow)+spec(N,V,vW,sh,120.,.08),inside);
    raw=ac;unlit=smoothstep(.15,.8,uHand)*inside;
  }else if(uMat==4){ /* the stack of drawing sheets at the edges */
    float l=hash(vec2(floor(vW.y*900.),2.));
    float sh=min(coverShadow(vW),1.);
    col=lin(vec3(.9,.91,.89))*(.8+.2*l)*irrB(N,vW,sh);
  }else if(uMat==5){ /* brass: hasp, its hinge strap, the catch plate and the corners (the green book's) */
    float e=1.;vec3 Nb=N;float pat=fbm(vW.xz*14.+vW.y*9.);
    if(uHasTex>.5){
      float c0=texture(uTex,vUV).r,cx=texture(uTex,vUV+vec2(uTexel.x*2.,0.)).r,cy=texture(uTex,vUV+vec2(0.,uTexel.y*2.)).r;
      e=c0;Nb=normalize(N+(T*(cx-c0)+B*(cy-c0))*.9*step(.5,abs(N.y)+abs(N.x)));
    }
    Nb=normalize(Nb+vec3(noise(vW.xz*90.)-.5,0.,noise(vW.zx*90.+5.)-.5)*.07);
    col=metal(vec3(.74,.43,.12),Nb,V,vW,1.,46.)*(.3+.5*pat)*mix(.2,1.,e);col=min(col,vec3(.62,.4,.13));
    col+=vec3(.12,.08,.03)*AMB*3.;
    float band=exp(-pow((vUV.x-fract(uTime*.55)*1.8+.4)*5.,2.));
    col+=vec3(1.,.85,.55)*uHover*(.04+.5*band)*uHasTex*mix(.3,1.,e);
  }else if(uMat==6){ /* plain bookcloth: back board, spine, board edges */
    vec2 wp=(abs(N.y)>.5?vW.xz:(abs(N.x)>.5?vW.zy:vW.xy))*118.;vec4 wv=weave(wp);float wk=1.-smoothstep(.4,.85,length(fwidth(wp)));
    vec3 lt=lin(vec3(.05,.15,.28))*(1.+wk*(.3*(wv.w-.5)+.5*(wv.x-.62)));
    float sh=mix(1.,coverShadow(vW),uSU>.5?0.:1.);
    col=lt*irrB(N,vW,sh)+spec(N,V,vW,sh,14.,.03);
  }else if(uMat==7){ /* tracing paper: frosted, translucent, graphite on the drawn side */
    vec4 t=texture(uTex,vUV);
    float ink=t.a*front;float lay=smoothstep(.8,1.,uOpen);
    float fr=pow(1.-abs(dot(N,V)),3.);
    vec3 sp=spec(N,V,vW,1.,40.,.4);
    vec3 sheet=lin(vec3(.95,.96,.955))*(irrB(N,vW,1.)+BOOK*uLamp*lampAt(vW)*max(dot(-N,L),0.)*.45)*(.94+.1*fbm(vUV*vec2(40.,52.)));
    col=mix(sheet,lin(vec3(.16,.18,.21))*irrB(N,vW,1.),ink*.9)+sp;
    alpha=clamp((.46+.1*fbm(vUV*vec2(9.,12.)))*(1.-.78*lay)+ink*.55+fr*.2*(1.-lay)+lum(sp)*.4*(1.-.7*lay),0.,1.);
  }
  /* the ripple as moving light: the change in the lamp's light that the bent normal makes, and a soft sheen on the side that turns towards it.
     It also reaches the app page, which is drawn mostly as its own light */
  if(uRipA!=0.){vec3 Lr=normalize(uLight-vW),Hr=normalize(Lr+V);float rd=dot(N,Lr)-dot(N0,Lr),rh=max(dot(N,Hr)-dot(N0,Hr),0.);
    col=col*clamp(1.+rd*3.5,.78,1.5)+BOOK*uLamp*(max(rd,0.)*.55-min(rd,0.)*.0+lampAt(vW)*rh*.08);}
  col=grade(pow(tone(col*1.25),vec3(1./2.2)));
  col=mix(col,raw,unlit);
  col+=(hash(gl_FragCoord.xy*.731+fract(uTime*7.13))-.5)/255.; /* dither: no banding in the dark gradients */
  o=vec4(col,alpha);
}`;
var VS_DUST=`#version 300 es
layout(location=0) in vec4 aSeed;uniform mat4 uVP;uniform float uTime,uPx;uniform vec3 uLight;out float vA;
void main(){
  vec3 p=vec3(mix(-2.6,3.4,aSeed.x),mix(.35,3.,aSeed.y),mix(-2.8,2.6,aSeed.z));
  p.x+=sin(uTime*.11+aSeed.w*40.)*.3+sin(uTime*.031+aSeed.y*9.)*.5;p.y+=sin(uTime*.07+aSeed.x*30.)*.25;p.z+=cos(uTime*.09+aSeed.w*20.)*.3;
  vec3 d=p-uLight;vec3 ax=normalize(vec3(.55,0.,.15)-uLight);float c=dot(normalize(d),ax);
  vA=smoothstep(.8,.98,c)*(.35+.65*abs(sin(uTime*(.3+aSeed.w)+aSeed.x*50.)))*(.4+.6*aSeed.w);
  gl_Position=uVP*vec4(p,1.);gl_PointSize=uPx*(2.+5.*aSeed.w)/gl_Position.w;
}`;
var FS_DUST=`#version 300 es
precision mediump float;in float vA;uniform float uK;out vec4 o;
void main(){float r=length(gl_PointCoord-.5);float a=smoothstep(.5,.05,r)*vA*uK;o=vec4(vec3(1.,.82,.58)*a,1.);}`;
var VS_VIG=`#version 300 es
out vec2 v;void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));v=p*2.-1.;gl_Position=vec4(v,0.,1.);}`;
var FS_VIG=`#version 300 es
precision mediump float;in vec2 v;uniform float uK,uFade;out vec4 o;
void main(){float r=length(v*vec2(.82,.9));float k=mix(1.,1.-.8*smoothstep(.35,1.3,r),uK);o=vec4(vec3(k*uFade),1.);}`;
/* the finishing passes (high quality only): a 9-tap blur at quarter size, then the composite: a glow from the bright, saturated parts only (the lamp's
   light and the brass highlights, not the white paper), a gentle softening of the far table and room while the book is closed, and dither */
var FS_BLUR=`#version 300 es
precision mediump float;in vec2 v;uniform sampler2D uS;uniform vec2 uDir;out vec4 o;
void main(){vec2 q=v*.5+.5;vec3 c=texture(uS,q).rgb*.227;
  c+=(texture(uS,q+uDir*1.385).rgb+texture(uS,q-uDir*1.385).rgb)*.316;
  c+=(texture(uS,q+uDir*3.231).rgb+texture(uS,q-uDir*3.231).rgb)*.07;o=vec4(c,1.);}`;
var FS_POST=`#version 300 es
precision mediump float;in vec2 v;uniform sampler2D uS,uB;uniform float uBloom,uDof;out vec4 o;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 q=v*.5+.5;vec3 c=texture(uS,q).rgb,b=texture(uB,q).rgb;
  c=mix(c,b,uDof*smoothstep(.8,1.,q.y));
  float l=max(b.r,max(b.g,b.b)),s=(l-min(b.r,min(b.g,b.b)))/max(l,.001);
  c+=b*smoothstep(.42,.85,l)*smoothstep(.3,.62,s)*smoothstep(.04,.16,b.r-b.b)*uBloom; /* warm light only: brass and lamp, never the blue cyanotype */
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

var R; /* the active renderer */
var GLR=(function(){
  var prog,U={},progD,UD={},progV,UV={},progB,UB={},progP,UP={},meshes={},tex={},list=[],aniso=null,dustN=REDUCED?0:520,dustVao=null,VP=IDENT,cam=null;
  /* quality: "high" draws into a 4x multisampled buffer and adds the glow and the far softening; "low" (phones, and any screen that cannot keep up)
     draws straight to the screen with the browser's own antialiasing. Both keep the HTML textures, the shading, the ripple, the grade and the dither.
     A test may ask for one with window.__SB_TIER before the book starts; sbLanding.fx turns single effects on or off to measure them */
  var FX=API.fx={post:true,bloom:true,dof:true,ripple:!REDUCED,dust:true};
  var coarse=!!(window.matchMedia&&window.matchMedia('(pointer: coarse)').matches);
  var postChecked=false,TIER=window.__SB_TIER||(coarse||Math.min(screen.width||9999,screen.height||9999)<700?'low':'high'),post=null,perf=API.perf={tier:TIER,ms:0,frames:0};
  /* the coffee table: centre x, z, half length, half depth (about 1.2 m by 0.66 m at this folio's scale) */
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
  function req(){if(RASTER){if(!rafId){rafId=window.requestAnimationFrame(function(){rafId=0;frame();});}}else{canvas.requestPaint();}}
  var TABLE=[.62,.02,2.75,1.5],FLOOR_Y=-2.1;
  function sh(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){throw new Error('shader: '+gl.getShaderInfoLog(s));}return s;}
  function program(vs,fs,names){var p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,vs));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)){throw new Error('link: '+gl.getProgramInfoLog(p));}
    var u={};names.forEach(function(n){u[n]=gl.getUniformLocation(p,n);});return{p:p,u:u};}
  function upload(m){var vao=gl.createVertexArray();gl.bindVertexArray(vao);var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.d),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,32,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,32,12);
    gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,2,gl.FLOAT,false,32,24);gl.bindVertexArray(null);return{vao:vao,n:m.d.length/8};}
  function build(){
    var m,i,k,hz=HC/2;
    /* the table top in plan (a rounded rectangle), its half-round edge, and the floor below */
    var ol=[],on=[],rc=.45,cx2=TABLE[0],cz2=TABLE[1],hx=TABLE[2]-rc,hz2=TABLE[3]-rc;
    [[1,1,0],[-1,1,90],[-1,-1,180],[1,-1,270]].forEach(function(c){for(k=0;k<=8;k++){var an=(c[2]+90*k/8)*DEG;on.push([Math.cos(an),Math.sin(an)]);ol.push([cx2+c[0]*hx+Math.cos(an)*rc,cz2+c[1]*hz2+Math.sin(an)*rc]);}});
    m=new Mesh();
    for(i=0;i<ol.length;i++){var a0=ol[i],a1=ol[(i+1)%ol.length];m.tri([cx2,0,cz2],[a0[0],0,a0[1]],[a1[0],0,a1[1]],[0,1,0],[0,0],[0,0],[0,0]);}
    var er=.075,prof=[];for(k=0;k<=8;k++){var pa=(90-180*k/8)*DEG;prof.push([er*Math.cos(pa),-er+er*Math.sin(pa),Math.cos(pa),Math.sin(pa)]);}
    for(i=0;i<ol.length;i++){var i1=(i+1)%ol.length,o0=ol[i],o1=ol[i1],n0=on[i],n1=on[i1];
      for(k=0;k<8;k++){var p0=prof[k],p1=prof[k+1],nn=vnorm([(n0[0]+n1[0])*(p0[2]+p1[2])/4,(p0[3]+p1[3])/2,(n0[1]+n1[1])*(p0[2]+p1[2])/4]);
        m.quad([o0[0]+n0[0]*p0[0],p0[1],o0[1]+n0[1]*p0[0]],[o1[0]+n1[0]*p0[0],p0[1],o1[1]+n1[1]*p0[0]],[o1[0]+n1[0]*p1[0],p1[1],o1[1]+n1[1]*p1[0]],[o0[0]+n0[0]*p1[0],p1[1],o0[1]+n0[1]*p1[0]],nn);}}
    meshes.desk=upload(m);
    m=new Mesh();m.quad([-40,FLOOR_Y,-40],[40,FLOOR_Y,-40],[40,FLOOR_Y,40],[-40,FLOOR_Y,40],[0,1,0]);meshes.floor=upload(m);
    m=new Mesh();m.box(0,0,-hz,W,TC,hz);m.box(-.045,0,-hz,0,.25,hz);meshes.body=upload(m);
    m=new Mesh();var bx=PAGE_X+PAGE_W,bz=PAGE_D/2;
    m.quad([bx,TC,-bz],[bx,TC,bz],[bx,.252,bz],[bx,.252,-bz],[1,0,0]);m.quad([PAGE_X,TC,bz],[bx,TC,bz],[bx,.252,bz],[PAGE_X,.252,bz],[0,0,1]);
    m.quad([PAGE_X,TC,-bz],[bx,TC,-bz],[bx,.252,-bz],[PAGE_X,.252,-bz],[0,0,-1]);meshes.edges=upload(m);
    m=new Mesh();m.sheet(0,1,0,-.5,.5,32,1,function(x,z){return[x,.5-z];},40);meshes.page=upload(m);
    m=new Mesh();m.sheet(0,W,TC,-hz,hz,28,1,function(x,z){return[x/W,.5-z/HC];},36);meshes.coverOut=upload(m);
    m=new Mesh();m.sheet(0,W,0,-hz,hz,28,-1,function(x,z){return[1-x/W,.5-z/HC];},36);meshes.coverIn=upload(m);
    m=new Mesh();m.quad([W,0,-hz],[W,0,hz],[W,TC,hz],[W,TC,-hz],[1,0,0]);
    for(i=0;i<24;i++){var a=W*i/24,b=W*(i+1)/24;m.quad([a,0,hz],[b,0,hz],[b,TC,hz],[a,TC,hz],[0,0,1]);m.quad([a,0,-hz],[b,0,-hz],[b,TC,-hz],[a,TC,-hz],[0,0,-1]);}
    meshes.coverEdge=upload(m);
    /* brass on the cover: four corner pieces with studs, and the catch plate under the hasp */
    m=new Mesh();
    [[1,1],[1,-1],[-1,1],[-1,-1]].forEach(function(c){
      var cs=c[0]>0?W+.004:-.004,cz=c[1]*(hz+.004),A=.17,pts=[],k;
      pts.push([cs,cz]);pts.push([cs-c[0]*A,cz]);
      for(k=1;k<10;k++){var t=k/10,q=1-t;pts.push([cs-c[0]*(q*q*A+2*q*t*A*.34),cz-c[1]*(2*q*t*A*.34+t*t*A)]);}
      pts.push([cs,cz-c[1]*A]);
      var cen=[cs-c[0]*A*.2,cz-c[1]*A*.2];m.prism(pts,cen,TC,TC+.007);
      m.dome(cs-c[0]*.05,cz-c[1]*.05,TC+.007,.019,.012);m.dome(cs-c[0]*.12,cz-c[1]*.022,TC+.007,.009,.006);m.dome(cs-c[0]*.022,cz-c[1]*.12,TC+.007,.009,.006);
    });
    var cs0=HASP_X-.37,pl=[],k;for(k=0;k<20;k++){var an=k/20*Math.PI*2,ca=Math.cos(an),sa=Math.sin(an);
      pl.push([cs0+Math.sign(ca)*Math.pow(Math.abs(ca),.5)*.125,Math.sign(sa)*Math.pow(Math.abs(sa),.5)*.135]);}
    m.prism(pl,[cs0,0],TC,TC+.005);m.dome(cs0,0,TC+.005,.03,.014);
    [[-.095,-.1],[-.095,.1],[.095,-.1],[.095,.1]].forEach(function(p){m.dome(cs0+p[0],p[1],TC+.005,.011,.007);});
    meshes.coverBrass=upload(m);
    m=new Mesh();m.sheet(0,TIS_L,0,-.965,.965,36,1,function(x,z){return[x/TIS_L,.5-z/1.93];},36);meshes.tissue=upload(m);
    /* fixed strap up the fore edge, with the hinge barrel */
    m=new Mesh();m.box(W+.012,.0,-.12,W+.03,HASP_Y,.12);m.barrel(HASP_X,HASP_Y,.021,-.15,.15);
    m.barrel(HASP_X,HASP_Y,.027,-.165,-.15);m.barrel(HASP_X,HASP_Y,.027,.15,.165);meshes.strap=upload(m);
    /* the hasp: local x runs from the hinge to the tip */
    m=new Mesh();var hp=[[.012,.14],[.1,.14],[.2,.1],[.29,.082]];
    for(k=0;k<=12;k++){var a2=(-110+220*k/12)*DEG;hp.push([.365+Math.cos(a2)*.105,-Math.sin(a2)*.105]);}
    hp=hp.concat([[.29,-.082],[.2,-.1],[.1,-.14],[.012,-.14]]);
    m.prism(hp,[.2,0],-.008,.016,function(x,z){return[x/HASP_L,.5+z/.3];});
    m.dome(.365,0,.016,.034,.022);m.dome(.06,.09,.016,.014,.009);m.dome(.06,-.09,.016,.014,.009);
    meshes.hasp=upload(m);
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
      post=P;
    }catch(e){post=null;TIER=perf.tier='low';}
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindRenderbuffer(gl.RENDERBUFFER,null);
  }
  function setTier(t){TIER=perf.tier=t;setupPost();}
  API.setTier=setTier;
  function resize(){
    var r=stage.getBoundingClientRect();vw=Math.max(1,Math.round(r.width));vh=Math.max(1,Math.round(r.height));
    var nr=Math.min(window.devicePixelRatio||1,2),cw=Math.round(vw*nr),ch=Math.round(vh*nr);
    if(canvas.width!==cw||canvas.height!==ch||nr!==ratio){var dr=nr!==ratio;ratio=nr;canvas.width=cw;canvas.height=ch;if(!RASTER||dr){list.forEach(function(T){T.dirty=true;});}setupPost();}
    if(handing()){handRect={x:0,y:0,w:vw,h:vh};}
    else if(app.parentNode===home()){var s=bookAppSize();
      if(app.style.width!==s[0]+'px'){app.style.width=s[0]+'px';app.style.height=s[1]+'px';}}
  }
  /* the book must sit fully on screen on a phone too, upright or on its side (owner, 12 Dec 2026): closed with its hasp, and open with the cover
     laid on the left and the open hasp on the right. Starting from the usual distance, the camera backs away until the book's corners, as the
     camera sees them in perspective, are inside the screen, with room for the camera's drift with the pointer; on a short screen (under 700 px) also clear of the title above
     and the hint (closed) or the "straight away" box (open) below. Worked out once per screen size. A large screen keeps its usual framing */
  var fits={};
  function fitD(which,d0,asp,el,tx,tz){
    var key=which+vw+'x'+vh+' '+d0.toFixed(3);if(fits[key]){return fits[key];}
    var top=.94,bot=-.94;
    if(vh<700){try{var cp=root.querySelector('.cp').getBoundingClientRect(),lo=which==='open'?root.querySelector('.straight').getBoundingClientRect():hintEl.getBoundingClientRect();
      top=Math.min(top,1-2*(cp.bottom+6)/vh);bot=Math.max(bot,1-2*(lo.top-6)/vh);}catch(e){}}
    var P=persp(FOV,asp,.3,60),pts=[],d=d0,i,j,ok,xs=which==='open'?[-1.52,1.66]:[-.06,1.62];
    xs.forEach(function(x){[0,.32].forEach(function(y){[-1.06,1.06].forEach(function(z){pts.push([x,y,z]);});});});
    for(i=0;i<60;i++){
      var eye=[tx,.12+d*Math.sin(el),tz+d*Math.cos(el)],M=mmul(P,lookAt(eye,[tx,.12,tz],[0,1,0]));ok=true;
      for(j=0;j<pts.length;j++){var q=mproj(M,pts[j]);if(Math.abs(q[0])>.9||q[1]>top||q[1]<bot){ok=false;break;}}
      if(ok){break;}d*=1.03;
    }
    fits[key]=d;return d;
  }
  function camera(){
    var asp=vw/vh,tn=Math.tan(FOV/2),wide=smooth(.55,1.45,asp),eo=smooth(0,1,S.theta/TMAX);
    var el=lerp(66,54,wide)*DEG;
    var dC=fitD('closed',Math.max(1.28/tn,lerp(.99,1.2,wide)/(tn*asp)),asp,el,.76,lerp(.1,.02,wide)),dO=fitD('open',Math.max(1.3/tn,lerp(1.42,1.92,wide)/(tn*asp)),asp,el,lerp(.14,.02,wide),lerp(.1,.02,wide));
    var d=lerp(dC,dO,eo)*(1+.3*wide*Math.pow(Math.sin(clamp(S.theta,0,Math.PI)),2)),tx=lerp(.76,lerp(.14,.02,wide),eo);
    var target=[tx,.12,lerp(.1,.02,wide)],up=[0,1,0];
    var eye=[tx,.12+d*Math.sin(el),target[2]+d*Math.cos(el)];
    if(!REDUCED){eye[0]+=S.sx*.2;eye[2]+=-S.sy*.12;eye[1]+=S.sy*.05;}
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
    cam={eye:eye,f:f,r:rt,u:uu,tn:tn,asp:asp,page:page};
    VP=mmul(persp(FOV,asp,.3,60),lookAt(eye,target,up));
  }
  function toPx(p){var q=mproj(VP,p);return[(q[0]*.5+.5)*vw,(1-(q[1]*.5+.5))*vh];}
  function haspModel(){var c=Math.cos(S.hasp),s=Math.sin(S.hasp);return[-c,s,0,0,s,c,0,0,0,0,-1,0,HASP_X,HASP_Y,0,1];}
  function placeLatch(M){
    if(latchBtn.hidden){return;}
    var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
    [[0,.02,-.15],[0,.02,.15],[HASP_L,.02,-.12],[HASP_L,.02,.12]].forEach(function(p){
      var w=[M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12],M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13],M[2]*p[0]+M[6]*p[1]+M[10]*p[2]+M[14]],q=toPx(w);
      x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[0]);y1=Math.max(y1,q[1]);});
    var pad=vw<700?10:6,st=latchBtn.style;
    st.transform='translate('+Math.round(x0-pad)+'px,'+Math.round(y0-pad)+'px)';st.width=Math.round(x1-x0+pad*2)+'px';st.height=Math.round(y1-y0+pad*2)+'px';
  }
  function drawMesh(m,mode,mat,T,o){
    o=o||{};
    gl.uniform1i(U.uMode,mode);gl.uniform1i(U.uMat,mat);gl.uniform1f(U.uSU,o.su===undefined?1:o.su);
    gl.uniformMatrix4fv(U.uModel,false,o.model||IDENT);
    if(o.curve){gl.uniform4fv(U.uCurve,o.curve);}
    gl.uniform1f(U.uHasTex,T?1:0);
    if(o.rip&&o.rip.a){gl.uniform1f(U.uRipA,o.rip.a);gl.uniform4fv(U.uImp,o.rip.arr);gl.uniform4f(U.uPtr,o.rip.pu,o.rip.pv,o.rip.lift,0);}else{gl.uniform1f(U.uRipA,0);}
    if(T){gl.bindTexture(gl.TEXTURE_2D,T.t);gl.uniform2f(U.uTexel,1.5/Math.max(T.el.offsetWidth,1),1.5/Math.max(T.el.offsetHeight,1));}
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
    var fl=REDUCED?1:1+.07*(Math.sin(S.t*2.3)*Math.sin(S.t*3.7+1.3))+.03*Math.sin(S.t*11.3)*Math.sin(S.t*7.1);
    var light=[-1.7,4.0,-2.3];
    var gx=S.sx,gy=S.sy;if(S.t-S.lastMove>3&&!REDUCED){gx=Math.sin(S.t*.45)*.45;gy=Math.cos(S.t*.31)*.3-.05;}
    var rd=[cam.f[0]+cam.r[0]*gx*cam.tn*cam.asp+cam.u[0]*gy*cam.tn,cam.f[1]+cam.r[1]*gx*cam.tn*cam.asp+cam.u[1]*gy*cam.tn,cam.f[2]+cam.r[2]*gx*cam.tn*cam.asp+cam.u[2]*gy*cam.tn];
    var tp=(cam.eye[1]-.29)/-rd[1],hit=[cam.eye[0]+rd[0]*tp,.29,cam.eye[2]+rd[2]*tp];
    var gl2y=3.4,tm=(cam.eye[1]-.29)/((cam.eye[1]-.29)+(gl2y-.29));
    var glint=[cam.eye[0]+(hit[0]-cam.eye[0])/tm,gl2y,cam.eye[2]+(hit[2]-cam.eye[2])/tm];
    var hk=smooth(.2,.9,S.hasp/HASP_REST),hm=haspModel();
    var usePost=!!(post&&FX.post);
    gl.bindFramebuffer(gl.FRAMEBUFFER,usePost?post.ms:null);
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clearColor(.012,.009,.007,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.depthMask(true);
    gl.useProgram(prog.p);
    gl.uniformMatrix4fv(U.uVP,false,VP);gl.uniform3fv(U.uCam,cam.eye);gl.uniform3fv(U.uLight,light);gl.uniform3fv(U.uGlint,glint);
    gl.uniform1f(U.uLamp,fl);gl.uniform1f(U.uTime,S.t);gl.uniform1f(U.uHand,handing()?S.hand:0);gl.uniform1f(U.uOpen,p);
    gl.uniform1f(U.uGlow,smooth(.04,.5,p));gl.uniform4fv(U.uTable,TABLE);
    gl.uniform4f(U.uCover,0,HY,chord,W);gl.uniform3f(U.uHasp,HASP_X+.2,.2,hk);
    gl.uniform4f(U.uPage,PAGE_X,cam.page.w,cam.page.d,cam.page.g);gl.uniform1f(U.uPageY,cam.page.y);gl.uniform1f(U.uMargin,cam.page.m);
    gl.uniform1f(U.uHover,0);gl.uniform1i(U.uTex,0);gl.uniform1i(U.uTex2,1);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tex.strip.t);gl.activeTexture(gl.TEXTURE0);
    var cc=[0,HY,th,kc];
    drawMesh(meshes.floor,0,0,null);
    drawMesh(meshes.desk,0,0,null);
    drawMesh(meshes.body,0,6,null,{su:0});
    drawMesh(meshes.edges,0,4,null);
    if(!handing()){drawMesh(meshes.page,2,3,tex.app,{rip:RIPS.page});}
    drawMesh(meshes.coverOut,1,1,tex.cover,{curve:cc,rip:th<Math.PI/2?RIPS.cover:null});
    drawMesh(meshes.coverIn,1,2,tex.end,{curve:cc,su:-1,rip:th>=Math.PI/2?RIPS.cover:null});
    drawMesh(meshes.coverEdge,1,6,null,{curve:cc,su:1});
    drawMesh(meshes.coverBrass,1,5,null,{curve:cc});
    drawMesh(meshes.strap,0,5,null);
    gl.uniform1f(U.uHover,S.latchOpen?0:S.hover);
    drawMesh(meshes.hasp,0,5,tex.latch,{model:hm});
    gl.uniform1f(U.uHover,0);
    if(p>.004){
      gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
      drawMesh(meshes.tissue,1,7,tex.tissue,{curve:[0,HY+.0015,tb,tk],rip:RIPS.tissue});
    }
    /* at the hand-over the page rises towards the camera over everything else on the table (the open hasp stands taller than the page) */
    if(handing()){gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(true);gl.useProgram(prog.p);drawMesh(meshes.page,2,3,tex.app);gl.enable(gl.DEPTH_TEST);}
    var k=handing()?1-smooth(0,.5,S.hand):1;
    if(dustN&&k>0&&FX.dust){
      gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.depthMask(false);gl.useProgram(progD.p);
      gl.uniformMatrix4fv(UD.uVP,false,VP);gl.uniform1f(UD.uTime,S.t);gl.uniform1f(UD.uPx,canvas.height/900*4.2);gl.uniform3fv(UD.uLight,light);gl.uniform1f(UD.uK,k*.5*fl);
      gl.bindVertexArray(dustVao);gl.drawArrays(gl.POINTS,0,dustN);
    }
    gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ZERO,gl.SRC_COLOR);gl.useProgram(progV.p);
    gl.uniform1f(UV.uK,k);gl.uniform1f(UV.uFade,REDUCED?1:smooth(0,1,S.fade));
    gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);
    gl.disable(gl.BLEND);gl.depthMask(true);
    if(usePost){
      /* resolve the multisampled picture, shrink it to a quarter in two smooth steps, blur it, and lay the glow and the far softening over it */
      var P=post;gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,P.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,P.rF);gl.blitFramebuffer(0,0,P.w,P.h,0,0,P.w,P.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);
      var glow=FX.bloom?.6*k:0,soft=FX.dof?.75*k*(1-smooth(0,.3,p)):0;
      if(glow>0||soft>0){
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER,P.rF);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,P.hF);gl.blitFramebuffer(0,0,P.w,P.h,0,0,P.hw,P.hh,gl.COLOR_BUFFER_BIT,gl.LINEAR);
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER,P.hF);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,P.q0F);gl.blitFramebuffer(0,0,P.hw,P.hh,0,0,P.qw,P.qh,gl.COLOR_BUFFER_BIT,gl.LINEAR);
        gl.useProgram(progB.p);gl.uniform1i(UB.uS,0);gl.viewport(0,0,P.qw,P.qh);gl.activeTexture(gl.TEXTURE0);
        gl.bindFramebuffer(gl.FRAMEBUFFER,P.q1F);gl.bindTexture(gl.TEXTURE_2D,P.q0);gl.uniform2f(UB.uDir,1/P.qw,0);gl.drawArrays(gl.TRIANGLES,0,3);
        gl.bindFramebuffer(gl.FRAMEBUFFER,P.q0F);gl.bindTexture(gl.TEXTURE_2D,P.q1);gl.uniform2f(UB.uDir,0,1/P.qh);gl.drawArrays(gl.TRIANGLES,0,3);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);
      gl.useProgram(progP.p);gl.uniform1i(UP.uS,0);gl.uniform1i(UP.uB,1);gl.uniform1f(UP.uBloom,glow);gl.uniform1f(UP.uDof,soft);
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,P.q0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,P.rT);
      gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);
    }
    placeLatch(hm);
  }
  function frame(e){
    if(e&&e.changedElements){for(var i=0;i<e.changedElements.length;i++){for(var j=0;j<list.length;j++){if(list[j].el===e.changedElements[i]){list[j].seen=true;list[j].dirty=true;}}}}
    if(!running){return;}
    var now=performance.now(),raw=now-lastNow,dt=Math.min(.25,raw/1000||0.016);lastNow=now;lastDt=Math.min(dt,.05);
    /* frame time: a screen that cannot keep up with the finishing passes (below about 25 frames a second for a second and more) drops to low quality */
    if(raw>0&&raw<1000){perf.frames++;perf.ms=perf.frames<5?raw:perf.ms+(raw-perf.ms)*.08;}
    if(TIER==='high'&&!window.__SB_TIER&&perf.frames>40&&perf.ms>40){setTier('low');}
    resize();
    var ok=true,hm=home();
    if(RASTER){var A=tex.app;if(A.rw&&(Math.round(app.offsetWidth)!==A.rw||Math.round(app.offsetHeight)!==A.rh)){A.dirty=true;}
      if(A.ready&&(S.theta>0||handing())){composeApp();}}
    list.forEach(function(T){if(T.dirty&&(T.seen||RASTER)&&T.el.parentNode===hm){refresh(T);}if(!T.ready){ok=false;}});
    if(ok){advance(dt);
      if(probeAt){draw();gl.readPixels(Math.round(probeAt[0]*ratio),Math.round(canvas.height-probeAt[1]*ratio),1,1,gl.RGBA,gl.UNSIGNED_BYTE,PX1);API.probed=[PX1[0],PX1[1],PX1[2]];probeAt=null;}
      /* the high-quality path draws through an antialiased buffer and blits; if a browser draws nothing that way (a black frame: some WebGL engines refuse a
         blit the others accept), drop to the direct path for good. Checked once, at the middle of the screen, after the fade-in (which starts from black) */
      else if(TIER==='high'&&!postChecked&&(REDUCED||S.fade>=1)){postChecked=true;draw();gl.readPixels(Math.round(canvas.width/2),Math.round(canvas.height/2),1,1,gl.RGBA,gl.UNSIGNED_BYTE,PX1);var e=gl.getError();if(e||(PX1[0]+PX1[1]+PX1[2])===0){API.tierFallback=e?'gl error '+e:'black frame';setTier('low');}}
else if(window.__SB_MEASURE){var t0=performance.now();draw();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,PX1);var dm=performance.now()-t0;perf.drawMs=perf.drawMs?perf.drawMs+(dm-perf.drawMs)*.1:dm;}else{draw();}}
    else{gl.clearColor(.012,.009,.007,1);gl.clear(gl.COLOR_BUFFER_BIT);}
    if(running){req();}
  }
  /* the raster mode cannot draw its textures (a browser that refuses the painted canvas): the CSS book takes over */
  function giveUp(why){if(API.gone||R!==GLR){return;}API.initError=why;toCss();}
  return{
    init:function(){
      var o=program(VS,FS,['uVP','uModel','uMode','uCurve','uPage','uPageY','uMat','uTex','uTex2','uTexel','uHasTex','uSU','uCam','uLight','uLamp','uGlint','uTime','uHand','uOpen','uMargin','uHover','uGlow','uCover','uTable','uHasp','uImp','uPtr','uRipA']);
      prog=o;U=o.u;o=program(VS_DUST,FS_DUST,['uVP','uTime','uPx','uLight','uK']);progD=o;UD=o.u;o=program(VS_VIG,FS_VIG,['uK','uFade']);progV=o;UV=o.u;
      o=program(VS_VIG,FS_BLUR,['uS','uDir']);progB=o;UB=o.u;o=program(VS_VIG,FS_POST,['uS','uB','uBloom','uDof']);progP=o;UP=o.u;
      aniso=gl.getExtension('EXT_texture_filter_anisotropic');anisoMax=aniso?Math.min(16,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)||8):0;
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
      build();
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
    adopt:function(){ /* bring the app element back onto the page of the book */
      if(app.parentNode!==home()){var s=bookAppSize();app.style.width=s[0]+'px';app.style.height=s[1]+'px';home().appendChild(app);tex.app.seen=false;tex.app.dirty=true;}
    },
    kick:function(){req();},
    handover:function(){},
    /* the raster mode: is the picture of the page the size the page has now (the end of the hand-over waits for it)? */
    settled:function(){if(!RASTER){return true;}var A=tex.app;return !A.busy&&!A.dirty&&A.rw===Math.round(app.offsetWidth)&&A.rh===Math.round(app.offsetHeight);},
    /* removing the layer: no more paints, and the WebGL context is given back at once rather than when it is collected */
    stop:function(){canvas.onpaint=null;if(rafId){window.cancelAnimationFrame(rafId);rafId=0;}var x=gl.getExtension('WEBGL_lose_context');if(x){x.loseContext();}
      list.forEach(function(T){if(T.base){T.base.width=T.base.height=0;}});if(appLive){appLive.width=appLive.height=0;}if(hold&&hold.parentNode){hold.parentNode.removeChild(hold);}}
  };
})();

/* =====================================================================================
   Renderer 2: the simpler version. The same elements, moved into a CSS 3D book.
   ===================================================================================== */
var CSSR=(function(){
  var cssBook=$('cssBook'),cbBook=$('cbBook'),cbCover=$('cbCover'),cbLeaf=$('cbLeaf'),cbPage=$('cbPage'),cbLatch=$('cbLatch'),cbCam=$('cbCam'),raf=0;
  /* framing (owner, 12 Dec 2026): the closed book with its hasp, and the open book, must sit fully on screen, clear of the title above and the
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
  function draw(){
    var r=stage.getBoundingClientRect();vw=r.width;vh=r.height;
    if(R===CSSR){API.bookRect=function(){var b=bounds(S.theta>TMAX/2);return{left:b.x0,top:b.y0,right:b.x1,bottom:b.y1,open:S.theta>TMAX/2};};}
    if(!fitting&&fitFor!==vw+'x'+vh){fitFor=vw+'x'+vh;refit();}
    var p=S.theta/TMAX,eo=smooth(0,1,p),wide=smooth(.55,1.45,vw/vh);
    var kC=Math.min(vw*.74/600,vh*.6/540),kO=Math.min(kC,vw*lerp(1.25,.94,wide)/1200);
    kC*=fitC.k;kO*=fitO.k;var k=lerp(kC,kO,eo);
    var tx=lerp(0,lerp(170,300,wide)*kO,eo)+lerp(fitC.dx,fitO.dx,eo),ty=lerp(fitC.dy,fitO.dy,eo);
    var par=REDUCED||fitting?0:1;
    cbBook.style.transform='translate3d('+(tx-S.sx*10*par).toFixed(1)+'px,'+(ty+S.sy*6*par-10).toFixed(1)+'px,0) rotateX('+(50-S.sy*1.5*par).toFixed(2)+'deg) rotateZ('+(-S.sx*.8*par).toFixed(2)+'deg) scale('+k.toFixed(4)+')';
    var th=S.phase==='closed'?S.strain*3:S.theta/DEG*(178/188);
    cbCover.style.transform='translateZ(38px) rotateY('+(-th).toFixed(2)+'deg)';
    var tl=(S.theta/DEG)*smooth(.1,.95,p)*(177/188);
    cbLeaf.style.transform='translateZ(36px) rotateY('+(-tl).toFixed(2)+'deg)';
    cbLeaf.style.opacity=p>.004?'1':'0';texTissue.style.opacity=tl>88?'0':'1';cbLeaf.style.background='rgba(240,243,242,'+lerp(.55,.1,smooth(.8,1,p)).toFixed(2)+')';
    cbLatch.style.transform='translateZ(3px) rotateY('+(S.hasp/DEG*.8).toFixed(1)+'deg)';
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
      root.classList.add('is-fallback');canvas.style.display='none';cssBook.hidden=false;
      $('cbFront').appendChild(texCover);$('cbBack').appendChild(texEnd);cbLeaf.appendChild(texTissue);texTissue.style.transform='scale(.96)';cbPage.appendChild(texStrip);texStrip.style.transform='scale('+(520/600)+')';texStrip.style.transformOrigin='0 100%';texStrip.style.width='600px';
      texLatch.remove();
    },
    adopt:function(){if(app.parentNode!==cbPage){cbPage.appendChild(app);}cbCam.classList.remove('is-in');},
    kick:function(){if(!raf){raf=window.requestAnimationFrame(frame);}},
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
var begun=false;function begin(){if(!begun){begun=true;kick();}}
window.setTimeout(begin,1500);
try{Promise.all(['66px "Allerta Stencil"','600 12px "Barlow Condensed"','500 12px "Barlow Condensed"','400 12px "Barlow Condensed"','500 21px "Barlow"','600 17px "Barlow"','17px "Architects Daughter"'].map(function(f){return D.fonts.load(f);})).then(begin,begin);}catch(e){begin();}
}
if(D.body){start();}else{D.addEventListener('DOMContentLoaded',start,{once:true});}
