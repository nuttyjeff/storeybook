/* =====================================================================================
   The texture painter, for browsers that have WebGL but not HTML-in-Canvas (Safari, so every browser on an iPhone or iPad, and Firefox).
   It draws a laid-out element (a texture element of the book, kept in an invisible holder) into a 2D canvas, which the same WebGL scene then
   uploads with an ordinary texImage2D. No foreignObject: WebKit taints a canvas that draws an SVG image holding one, and WebGL then refuses it.
   Instead, in document order:
   - boxes (background colours and gradients, borders, a shadow, ::before and ::after, an SVG filter) and every inline SVG drawing, its text
     taken out, are written into one plain SVG image per layer (no fonts and no foreignObject in it, so it never taints the canvas);
   - all text (HTML and SVG) is drawn with the canvas's own fillText in the page's fonts, at the place and size the browser laid it out.
   A box that lands on text drawn before it starts a new layer, so text stays under what covers it. Live parts of the app page (the room being
   drawn, the cursor, the measurements and the clock) are left out of the still and drawn over it every frame by drawLive, without decoding images.
   ===================================================================================== */
var Paint=(function(){
  var SVGP=['fill','fill-opacity','fill-rule','stroke','stroke-width','stroke-opacity','stroke-dasharray','stroke-dashoffset','stroke-linecap','stroke-linejoin','stroke-miterlimit','color'];
  var CAMEL={'fill-opacity':'fillOpacity','fill-rule':'fillRule','stroke-width':'strokeWidth','stroke-opacity':'strokeOpacity','stroke-dasharray':'strokeDasharray','stroke-dashoffset':'strokeDashoffset','stroke-linecap':'strokeLinecap','stroke-linejoin':'strokeLinejoin','stroke-miterlimit':'strokeMiterlimit'};
  var XS=null,defsXml=null;
  function num(v){var n=parseFloat(v);return isFinite(n)?n:0;}
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');}
  function f2(n){return Math.round(n*100)/100;}
  function color(c){
    if(!c||c==='transparent'||c==='none'){return[0,0,0,0];}
    var m=/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/.exec(c);
    if(!m){return[0,0,0,1];}
    var a=m[4]===undefined?1:(/%$/.test(m[4])?num(m[4])/100:num(m[4]));return[+m[1],+m[2],+m[3],a];
  }
  function rgb(c){return 'rgb('+Math.round(c[0])+','+Math.round(c[1])+','+Math.round(c[2])+')';}
  function fill(c,attr){return attr+'="'+rgb(c)+'"'+(c[3]<1?' '+attr+'-opacity="'+f2(c[3])+'"':'');}
  /* top-level comma split: "a(b,c), d" -> ["a(b,c)","d"] */
  function splitTop(s,sep){var o=[],d=0,b='',i,ch;sep=sep||',';for(i=0;i<s.length;i++){ch=s[i];if(ch==='('){d++;}else if(ch===')'){d--;}
    if(ch===sep&&d===0){o.push(b.trim());b='';}else{b+=ch;}}if(b.trim()){o.push(b.trim());}return o;}
  function len(v,ref){v=String(v).trim();return /%$/.test(v)?num(v)/100*ref:num(v);}
  function fontOf(cs,size){var w=Math.round(num(cs.fontWeight)/100)*100||400;
    return(cs.fontStyle==='italic'?'italic ':'')+w+' '+(size===undefined?cs.fontSize:size+'px')+' '+cs.fontFamily;}
  function uni(s){return String(s).replace(/url\(\s*["']?[^"'#)]*#([^"')]+)["']?\s*\)/g,'url(#$1)');}

  /* one paint: ops in document order, then layers */
  function Job(root,scale,opt){
    this.root=root;this.s=scale;this.opt=opt||{};this.R0=root.getBoundingClientRect();
    this.W=Math.max(1,Math.round(this.R0.width));this.H=Math.max(1,Math.round(this.R0.height));
    this.ops=[];this.defs=[];this.n=0;this.clips={};this.cap={};
  }
  Job.prototype.id=function(p){return 'q'+p+(++this.n);};
  Job.prototype.rel=function(r){return{x:r.left-this.R0.left,y:r.top-this.R0.top,w:r.width,h:r.height};};
  Job.prototype.decor=function(svg,box,clip){if(svg){this.ops.push({k:'d',svg:this.clipWrap(svg,clip),box:box});}};
  Job.prototype.clipWrap=function(svg,clip){
    if(!clip){return svg;}var key=[clip.x,clip.y,clip.w,clip.h,clip.r].map(f2).join(' '),id=this.clips[key];
    if(!id){id=this.clips[key]=this.id('c');this.defs.push('<clipPath id="'+id+'"><rect x="'+f2(clip.x)+'" y="'+f2(clip.y)+'" width="'+f2(clip.w)+'" height="'+f2(clip.h)+'" rx="'+f2(clip.r||0)+'"/></clipPath>');}
    return '<g clip-path="url(#'+id+')">'+svg+'</g>';
  };
  /* a CSS gradient as an SVG gradient over a w x h box at (ox,oy); null if it cannot be read */
  Job.prototype.grad=function(str,ox,oy,w,h){
    var m=/^(repeating-)?(linear|radial)-gradient\((.*)\)$/.exec(str.trim());if(!m||m[1]){return null;}
    var args=splitTop(m[3]),id=this.id('g'),head=args[0],L,attrs,i;
    if(m[2]==='linear'){
      var a=180,dir={'to top':0,'to right':90,'to bottom':180,'to left':270};
      if(/^-?[\d.]+(deg|turn|rad|grad)$/.test(head)){a=num(head)*(/turn$/.test(head)?360:/rad$/.test(head)?180/Math.PI:/grad$/.test(head)?.9:1);args.shift();}
      else if(/^to /.test(head)){a=dir[head]!==undefined?dir[head]:Math.atan2(/right/.test(head)?w:-w,/top/.test(head)?h:-h)*180/Math.PI;args.shift();}
      var r=a*Math.PI/180,dx=Math.sin(r),dy=-Math.cos(r);L=Math.abs(w*dx)+Math.abs(h*dy);
      var cx=ox+w/2,cy=oy+h/2;
      attrs='<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="'+f2(cx-dx*L/2)+'" y1="'+f2(cy-dy*L/2)+'" x2="'+f2(cx+dx*L/2)+'" y2="'+f2(cy+dy*L/2)+'">';
    }else{
      var rx,ry,px=w/2,py=h/2,pre=head,at='';
      if(/(^| )at /.test(head)||/^(circle|ellipse|[\d.]+(px|%))/.test(head)){args.shift();var k=head.split(/\s*\bat\b\s*/);pre=k[0];at=k[1]||'';}else{pre='';}
      if(at){var ps=at.split(/\s+/);px=len(ps[0]==='center'?'50%':ps[0],w);py=len(ps[1]===undefined||ps[1]==='center'?'50%':ps[1],h);}
      var sz=pre.replace(/\b(ellipse|circle|farthest-corner)\b/g,'').trim().split(/\s+/).filter(Boolean);
      if(sz.length>=2){rx=len(sz[0],w);ry=len(sz[1],h);}else if(sz.length===1){rx=ry=len(sz[0],w);}
      else{rx=Math.max(px,w-px)*Math.SQRT2;ry=Math.max(py,h-py)*Math.SQRT2;if(/circle/.test(pre)){rx=ry=Math.max(Math.hypot(px,py),Math.hypot(w-px,h-py));}}
      L=Math.max(rx,1e-3);
      attrs='<radialGradient id="'+id+'" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate('+f2(ox+px)+' '+f2(oy+py)+') scale('+f2(Math.max(rx,1e-3))+' '+f2(Math.max(ry,1e-3))+')">';
    }
    /* stops: positions in % or px along the gradient line; missing ones spread evenly; a transparent stop takes its neighbour's colour (CSS
       blends in premultiplied colour, SVG does not, so a plain transparent black would darken the blend) */
    var st=[];args.forEach(function(s){var c=/^(rgba?\([^)]*\)|#[0-9a-f]+|[a-z]+)\s*(.*)$/i.exec(s);if(!c){return;}var col=color(c[1]),pos=c[2]?c[2].split(/\s+/):[];
      if(!pos.length){st.push({c:col,p:null});}pos.forEach(function(p){st.push({c:col,p:len(p,L)/L});});});
    if(!st.length){return null;}
    if(st[0].p===null){st[0].p=0;}if(st[st.length-1].p===null){st[st.length-1].p=1;}
    for(i=1;i<st.length;i++){if(st[i].p===null){var j=i;while(st[j].p===null){j++;}for(var q=i;q<j;q++){st[q].p=st[i-1].p+(st[j].p-st[i-1].p)*(q-i+1)/(j-i+1);}}st[i].p=Math.max(st[i].p,st[i-1].p);}
    var out=attrs;
    st.forEach(function(s,i){var c=s.c;if(c[3]===0){var nb=(st[i-1]&&st[i-1].c[3]>0)?st[i-1]:(st[i+1]&&st[i+1].c[3]>0?st[i+1]:null);if(nb){c=[nb.c[0],nb.c[1],nb.c[2],0];}}
      out+='<stop offset="'+f2(s.p)+'" stop-color="'+rgb(c)+'" stop-opacity="'+f2(c[3])+'"/>';});
    this.defs.push(out+(m[2]==='linear'?'</linearGradient>':'</radialGradient>'));return id;
  };
  /* a box: shadow, background colour, background images, borders. b is the border box (relative), cs its computed style */
  Job.prototype.box=function(cs,b,o,clip){
    var parts='',rad=cs.borderTopLeftRadius,r=/%$/.test(rad)?num(rad)/100*Math.min(b.w,b.h):num(rad),self=this,ext=0;
    var bw=[num(cs.borderTopWidth),num(cs.borderRightWidth),num(cs.borderBottomWidth),num(cs.borderLeftWidth)];
    var bs=[cs.borderTopStyle,cs.borderRightStyle,cs.borderBottomStyle,cs.borderLeftStyle],bc=[cs.borderTopColor,cs.borderRightColor,cs.borderBottomColor,cs.borderLeftColor].map(color);
    function rect(x,y,w,h,rr,extra){return '<rect x="'+f2(x)+'" y="'+f2(y)+'" width="'+f2(Math.max(w,0))+'" height="'+f2(Math.max(h,0))+'"'+(rr>0?' rx="'+f2(rr)+'"':'')+' '+extra+'/>';}
    if(cs.boxShadow&&cs.boxShadow!=='none'){splitTop(cs.boxShadow).forEach(function(sh){if(/inset/.test(sh)){return;}
      var c=/(rgba?\([^)]*\))/.exec(sh),n=sh.replace(/rgba?\([^)]*\)/,'').trim().split(/\s+/).map(num);if(!c){return;}
      var col=color(c[1]),dx=n[0]||0,dy=n[1]||0,bl=n[2]||0,sp=n[3]||0,fid=self.id('f');ext=Math.max(ext,bl*2+Math.abs(dx)+Math.abs(dy)+sp);
      self.defs.push('<filter id="'+fid+'" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="'+f2(bl/2)+'"/></filter>');
      parts+=rect(b.x+dx-sp,b.y+dy-sp,b.w+sp*2,b.h+sp*2,r,fill(col,'fill')+' filter="url(#'+fid+')"');});}
    var own='',bg=color(cs.backgroundColor);
    if(bg[3]>0){own+=rect(b.x,b.y,b.w,b.h,r,fill(bg,'fill'));}
    if(cs.backgroundImage&&cs.backgroundImage!=='none'){
      var imgs=splitTop(cs.backgroundImage),sizes=splitTop(cs.backgroundSize||'auto'),poss=splitTop(cs.backgroundPosition||'0% 0%');
      var ax=b.x+bw[3],ay=b.y+bw[0],aw=b.w-bw[1]-bw[3],ah=b.h-bw[0]-bw[2];
      for(var i=imgs.length-1;i>=0;i--){
        var sz=(sizes[i%sizes.length]||'auto').split(/\s+/),tw=sz[0]==='auto'||sz[0]==='cover'||sz[0]==='contain'?aw:len(sz[0],aw),th=sz[1]===undefined||sz[1]==='auto'?(sz[0]==='auto'?ah:tw):len(sz[1],ah);
        var pp=(poss[i%poss.length]||'0% 0%').split(/\s+/),px=/%$/.test(pp[0])?num(pp[0])/100*(aw-tw):num(pp[0]),py=/%$/.test(pp[1]||'0%')?num(pp[1]||0)/100*(ah-th):num(pp[1]);
        var tiled=Math.abs(tw-aw)>.5||Math.abs(th-ah)>.5;
        if(!tiled){var g=this.grad(imgs[i],ax+px,ay+py,tw,th);if(g){own+=rect(ax,ay,aw,ah,r,'fill="url(#'+g+')"');}}
        else{var g2=this.grad(imgs[i],0,0,tw,th);if(g2){var pid=this.id('p');
          this.defs.push('<pattern id="'+pid+'" patternUnits="userSpaceOnUse" x="'+f2(ax+px)+'" y="'+f2(ay+py)+'" width="'+f2(tw)+'" height="'+f2(th)+'">'+rect(0,0,tw,th,0,'fill="url(#'+g2+')"')+'</pattern>');
          own+=rect(ax,ay,aw,ah,r,'fill="url(#'+pid+')"');}}
      }
    }
    if(own&&cs.filter&&/url\(/.test(cs.filter)){own='<g filter="'+esc(uni(cs.filter))+'">'+own+'</g>';ext=Math.max(ext,30);}
    parts+=own;
    var same=bw[0]>0&&bw.every(function(w,i){return w===bw[0]&&bs[i]===bs[0]&&String(bc[i])===String(bc[0]);});
    if(same&&bs[0]!=='none'&&bs[0]!=='hidden'&&bc[0][3]>0){var w=bw[0];
      parts+=rect(b.x+w/2,b.y+w/2,b.w-w,b.h-w,Math.max(0,r-w/2),'fill="none" '+fill(bc[0],'stroke')+' stroke-width="'+f2(w)+'"'+(bs[0]==='dashed'?' stroke-dasharray="'+f2(w*3)+' '+f2(w*3)+'"':''));}
    else{[[0,b.x,b.y,b.w,bw[0]],[1,b.x+b.w-bw[1],b.y,bw[1],b.h],[2,b.x,b.y+b.h-bw[2],b.w,bw[2]],[3,b.x,b.y,bw[3],b.h]].forEach(function(s){var i=s[0];
      if(bw[i]>0&&bs[i]!=='none'&&bs[i]!=='hidden'&&bc[i][3]>0){parts+=rect(s[1],s[2],s[3],s[4],0,fill(bc[i],'fill'));}});}
    if(parts){this.decor(o<1?'<g opacity="'+f2(o)+'">'+parts+'</g>':parts,{x:b.x-ext,y:b.y-ext,w:b.w+ext*2,h:b.h+ext*2},clip);}
  };
  Job.prototype.pseudo=function(el,cs,b,which,o,clip){
    var ps=getComputedStyle(el,which);if(!ps||ps.content==='none'||ps.content==='normal'||ps.display==='none'||ps.position!=='absolute'){return;}
    var px=b.x+num(cs.borderLeftWidth),py=b.y+num(cs.borderTopWidth),pw=b.w-num(cs.borderLeftWidth)-num(cs.borderRightWidth),ph=b.h-num(cs.borderTopWidth)-num(cs.borderBottomWidth);
    var l=ps.left,t=ps.top,w=ps.width,h=ps.height,x,y,ww,hh;
    ww=/px$/.test(w)?num(w):pw-num(l)-num(ps.right);hh=/px$/.test(h)?num(h):ph-num(t)-num(ps.bottom);
    x=l!=='auto'?px+num(l):px+pw-num(ps.right)-ww;y=t!=='auto'?py+num(t):py+ph-num(ps.bottom)-hh;
    this.box(ps,{x:x,y:y,w:ww,h:hh},o*num(ps.opacity===''?1:ps.opacity),clip);
  };
  /* HTML text: one fillText per line, at the line box the browser laid out */
  Job.prototype.text=function(node,el,cs,o,clip){
    var s=node.data;if(!/\S/.test(s)||cs.visibility!=='visible'){return;}
    var col=color(cs.color);if(col[3]===0){return;}
    var rg=document.createRange();rg.selectNodeContents(node);var rs=rg.getClientRects();if(!rs.length){return;}
    var tt=cs.textTransform,tf=function(x){x=x.replace(/\s+/g,' ');return tt==='uppercase'?x.toUpperCase():tt==='lowercase'?x.toLowerCase():x;};
    var lines=[],self=this;
    if(rs.length===1){lines.push({t:tf(s).trim(),r:this.rel(rs[0])});}
    else{var cur=null;for(var i=0;i<s.length;i++){rg.setStart(node,i);rg.setEnd(node,i+1);var r=rg.getBoundingClientRect();if(!r.width&&!r.height){continue;}
      if(!cur||Math.abs(r.top-cur.top)>2){cur={top:r.top,t:'',a:r};lines.push(cur);}cur.t+=s[i];cur.a={left:Math.min(cur.a.left,r.left),top:cur.a.top,width:Math.max(cur.a.left+cur.a.width,r.left+r.width)-Math.min(cur.a.left,r.left),height:cur.a.height};}
      lines=lines.map(function(l){return{t:tf(l.t).trim(),r:self.rel(l.a)};});}
    var ls=cs.letterSpacing==='normal'?0:num(cs.letterSpacing),font=fontOf(cs),ell=null;
    if(cs.textOverflow==='ellipsis'&&cs.overflowX!=='visible'){var eb=el.getBoundingClientRect();ell=eb.right-this.R0.left-num(cs.paddingRight)-num(cs.borderRightWidth);}
    lines.forEach(function(l){if(!l.t){return;}
      self.ops.push({k:'t',box:l.r,clip:clip,draw:function(ctx){
        ctx.font=font;ctx.fillStyle=rgb(col);ctx.globalAlpha=o*col[3];ctx.textBaseline='alphabetic';
        var t=l.t,m=ctx.measureText(t),asc=m.fontBoundingBoxAscent,des=m.fontBoundingBoxDescent;
        if(!(asc>0)){asc=num(cs.fontSize)*.8;des=num(cs.fontSize)*.2;}
        if(ell!==null&&l.r.x+m.width+ls*t.length>ell+.5){var e='…';while(t.length&&l.r.x+ctx.measureText(t+e).width+ls*(t.length+1)>ell){t=t.slice(0,-1);}t=t.replace(/\s+$/,'')+e;}
        spaced(ctx,t,l.r.x,l.r.y+(l.r.h-(asc+des))/2+asc,ls);}});});
  };
  function spaced(ctx,t,x,y,ls){if(!ls){ctx.fillText(t,x,y);return;}for(var i=0;i<t.length;i++){ctx.fillText(t[i],x+ctx.measureText(t.slice(0,i)).width+ls*i,y);}}
  function width(ctx,t,ls){return ctx.measureText(t).width+ls*t.length;}
  /* SVG text, drawn with the matrix that maps its user units to texture pixels */
  function svgText(ctx,t,M,o){
    var cs=getComputedStyle(t);if(cs.visibility!=='visible'||cs.display==='none'){return;}
    var c=color(cs.fill);if(c[3]===0||cs.fill==='none'){return;}
    var op=o*num(cs.fillOpacity===''?1:cs.fillOpacity);for(var e=t;e&&e.localName!=='svg';e=e.parentNode){op*=num(getComputedStyle(e).opacity);}
    var k=Math.sqrt(Math.abs(M[0]*M[3]-M[1]*M[2]))||1,fs=num(cs.fontSize),ls=cs.letterSpacing==='normal'?0:num(cs.letterSpacing);
    var x=t.x.baseVal.numberOfItems?t.x.baseVal.getItem(0).value:0,y=t.y.baseVal.numberOfItems?t.y.baseVal.getItem(0).value:0;
    var str=(t.textContent||'').replace(/\s+/g,' ').trim(),tl=t.hasAttribute('textLength')?t.textLength.baseVal.value:0;if(!str){return;}
    ctx.setTransform(M[0]/k,M[1]/k,M[2]/k,M[3]/k,M[4],M[5]);
    ctx.font=fontOf(cs,fs*k);ctx.fillStyle=rgb(c);ctx.globalAlpha=op*c[3];ctx.textBaseline='alphabetic';
    var lk=ls*k,w=width(ctx,str,lk);
    if(tl>0&&str.length>1){lk+=(tl*k-w)/(str.length-1);w=tl*k;}
    var a=cs.textAnchor,x0=x*k-(a==='middle'?w/2:a==='end'?w:0);
    spaced(ctx,str,x0,y*k,lk);
  }
  function isPattern(v){var e=document.getElementById(v.slice(5,-1));return !!e&&e.localName==='pattern';}
  function mat(m){return[m.a,m.b,m.c,m.d,m.e,m.f];}
  function mul(A,B){return[A[0]*B[0]+A[2]*B[1],A[1]*B[0]+A[3]*B[1],A[0]*B[2]+A[2]*B[3],A[1]*B[2]+A[3]*B[3],A[0]*B[4]+A[2]*B[5]+A[4],A[1]*B[4]+A[3]*B[5]+A[5]];}
  /* an inline SVG drawing: its shapes, with their computed styles written in, go into the layer's SVG; its text is drawn on the canvas */
  Job.prototype.svg=function(svg,o,clip){
    var cs=getComputedStyle(svg);if(cs.display==='none'||cs.visibility==='hidden'&&!svg.querySelector('*')){return;}
    var b=this.rel(svg.getBoundingClientRect()),texts=[],self=this,skip=this.opt.skip;
    function attrs(el){var a='',i,at;for(i=0;i<el.attributes.length;i++){at=el.attributes[i];if(at.name==='class'||at.name==='style'||at.name==='id'){continue;}
      a+=' '+(at.name==='xlink:href'?'href':at.name)+'="'+esc(at.value)+'"';}return a;}
    function style(el){var c=getComputedStyle(el),s='',i,p,v;for(i=0;i<SVGP.length;i++){p=SVGP[i];v=c[CAMEL[p]||p];if(v!==''&&v!==undefined){v=uni(v);
        /* a fill or stroke from a <pattern> in the shared defs: Chrome's HTML-in-Canvas does not paint those, so the painter leaves them out too and
           both versions of the book look the same (the endpaper's grid and hatch, the cover's earth hatch) */
        if(/^url\(#/.test(v)&&isPattern(v)){v='none';}s+=p+':'+v+';';}}
      if(c.visibility!=='visible'){s+='visibility:hidden;';}if(c.display==='none'){s+='display:none;';}if(num(c.opacity)<1){s+='opacity:'+c.opacity+';';}return s;}
    function ser(el){var out='',ch,i;for(i=0;i<el.childNodes.length;i++){ch=el.childNodes[i];if(ch.nodeType!==1){continue;}
      if(skip&&skip.indexOf(ch)>=0){continue;}
      if(ch.localName==='text'){texts.push(ch);continue;}if(ch.localName==='title'||ch.localName==='desc'){continue;}
      out+='<'+ch.localName+attrs(ch)+' style="'+esc(style(ch))+'">'+ser(ch)+'</'+ch.localName+'>';}return out;}
    var inner=ser(svg),vb=svg.getAttribute('viewBox'),par=svg.getAttribute('preserveAspectRatio'),vis=cs.overflow==='visible';
    var s='<svg x="'+f2(b.x)+'" y="'+f2(b.y)+'" width="'+f2(b.w)+'" height="'+f2(b.h)+'"'+(vb?' viewBox="'+esc(vb)+'"':'')+(par?' preserveAspectRatio="'+esc(par)+'"':'')+
      ' overflow="'+(vis?'visible':'hidden')+'" style="'+esc(style(svg))+'">'+inner+'</svg>';
    if(o<1){s='<g opacity="'+f2(o)+'">'+s+'</g>';}
    this.decor(s,vis?(clip||{x:0,y:0,w:this.W,h:this.H}):b,clip);
    var M0=this.toTex(svg);
    if(this.opt.capture&&this.opt.capture.indexOf(svg)>=0){this.cap[svg.id]={M:M0,clip:clip};}
    texts.forEach(function(t){var M=self.toTex(t),r=self.rel(t.getBoundingClientRect());
      self.ops.push({k:'t',box:r,clip:clip,draw:function(ctx){svgText(ctx,t,M,o);}});});
  };
  /* user units of an SVG element to texture pixels, worked out from the outer svg's box, its viewBox and preserveAspectRatio, and the transform
     attributes on the way down (not getScreenCTM, whose results have differed between engines) */
  Job.prototype.toTex=function(el){
    var chain=[],e=el;while(e&&e.localName!=='svg'){chain.unshift(e);e=e.parentNode;}if(!e){return[this.s,0,0,this.s,0,0];}
    var b=this.rel(e.getBoundingClientRect()),M=[1,0,0,1,b.x,b.y],vb=e.viewBox&&e.viewBox.baseVal;
    if(vb&&vb.width>0&&vb.height>0){var sx=b.w/vb.width,sy=b.h/vb.height,pa=e.preserveAspectRatio.baseVal,al=pa.align,xf=0,yf=0;
      if(al!==1){var k=pa.meetOrSlice===2?Math.max(sx,sy):Math.min(sx,sy);sx=sy=k;xf=(al-2)%3;yf=Math.floor((al-2)/3);}
      M=[sx,0,0,sy,b.x+(b.w-vb.width*sx)*xf/2-vb.x*sx,b.y+(b.h-vb.height*sy)*yf/2-vb.y*sy];}
    chain.forEach(function(n){var t=n.transform&&n.transform.baseVal;if(t&&t.numberOfItems){M=mul(M,mat(t.consolidate().matrix));}});
    return mul([this.s,0,0,this.s,0,0],M);
  };
  Job.prototype.walk=function(el,o,clip){
    var cs=getComputedStyle(el);if(cs.display==='none'){return;}
    var skip=this.opt.skip||[];if(skip.indexOf(el)>=0){return;}
    o*=num(cs.opacity);if(o<=0){return;}
    var b=this.rel(el.getBoundingClientRect());
    if(cs.visibility==='visible'){this.box(cs,b,o,clip);}
    this.pseudo(el,cs,b,'::before',o,clip);
    var c2=clip;
    if(cs.overflowX!=='visible'||cs.overflowY!=='visible'){
      var rr=num(cs.borderTopLeftRadius),bx={x:b.x,y:b.y,w:b.w,h:b.h,r:rr};
      if(clip){var x0=Math.max(clip.x,bx.x),y0=Math.max(clip.y,bx.y),x1=Math.min(clip.x+clip.w,bx.x+bx.w),y1=Math.min(clip.y+clip.h,bx.y+bx.h);bx={x:x0,y:y0,w:Math.max(0,x1-x0),h:Math.max(0,y1-y0),r:rr};}
      c2=bx;
    }
    var keep=this.opt.skipText||[],ch,i;
    if(this.opt.capture&&this.opt.capture.indexOf(el)>=0){this.capText(el,cs);}
    for(i=0;i<el.childNodes.length;i++){ch=el.childNodes[i];
      if(ch.nodeType===3){if(keep.indexOf(el)<0){this.text(ch,el,cs,o,c2);}}
      else if(ch.nodeType===1){if(ch.localName==='svg'){if(skip.indexOf(ch)<0){this.svg(ch,o,c2);}}else if(ch.localName!=='style'&&ch.localName!=='script'){this.walk(ch,o,c2);}}}
    this.pseudo(el,cs,b,'::after',o,clip);
  };
  /* where a live text sits (its left, or right when right-aligned, and its baseline), so drawLive can draw its changing text there */
  Job.prototype.capText=function(el,cs){
    var b=this.rel(el.getBoundingClientRect()),pl=num(cs.paddingLeft)+num(cs.borderLeftWidth),pr=num(cs.paddingRight)+num(cs.borderRightWidth),pt=num(cs.paddingTop)+num(cs.borderTopWidth),pb=num(cs.paddingBottom)+num(cs.borderBottomWidth);
    var rg=document.createRange();rg.selectNodeContents(el);var r=rg.getBoundingClientRect(),lr=r.height?this.rel(r):{x:b.x+pl,y:b.y+pt,w:0,h:b.h-pt-pb};
    this.cap[el.id]={font:fontOf(cs),size:num(cs.fontSize),color:color(cs.color),ls:cs.letterSpacing==='normal'?0:num(cs.letterSpacing),
      x:lr.x,right:b.x+b.w-pr,align:cs.textAlign,y:lr.y,h:lr.h,s:this.s};
  };
  function svgImage(s){return new Promise(function(res,rej){var im=new Image();im.decoding='sync';im.onload=function(){res(im);};im.onerror=function(){rej(new Error('an SVG layer did not load'));};
    im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);});}
  function overlaps(a,b){return a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;}
  Job.prototype.run=function(cv){
    var self=this,s=this.s,cw=Math.max(1,Math.round(this.W*s)),ch=Math.max(1,Math.round(this.H*s));
    if(defsXml===null){var dh=document.getElementById('sbl-defs');defsXml='';if(dh){XS=XS||new XMLSerializer();for(var i=0;i<dh.childNodes.length;i++){if(dh.childNodes[i].nodeType===1){defsXml+=XS.serializeToString(dh.childNodes[i]);}}}}
    this.walk(this.root,1,null);
    /* layers: boxes go into the current layer's SVG unless they land on text already drawn in it */
    var layers=[],L={d:[],t:[]};layers.push(L);
    this.ops.forEach(function(op){
      if(op.k==='d'){if(L.t.some(function(t){return overlaps(t.box,op.box);})){L={d:[],t:[]};layers.push(L);}L.d.push(op.svg);}else{L.t.push(op);}});
    cv=cv||document.createElement('canvas');if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch;}else{cv.getContext('2d').clearRect(0,0,cw,ch);}
    var ctx=cv.getContext('2d'),defs=defsXml+this.defs.join('');
    var head='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+cw+'" height="'+ch+'" viewBox="0 0 '+this.W+' '+this.H+'" preserveAspectRatio="none"><defs>'+defs+'</defs>';
    /* every layer's image is decoded at once; they are drawn in order */
    var imgs=layers.map(function(l){return l.d.length?svgImage(head+l.d.join('')+'</svg>'):Promise.resolve(null);});
    return Promise.all(imgs).then(function(im){
      layers.forEach(function(l,i){
        ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;if(im[i]){ctx.drawImage(im[i],0,0,cw,ch);}
        l.t.forEach(function(op){ctx.save();ctx.setTransform(s,0,0,s,0,0);
          if(op.clip){ctx.beginPath();ctx.rect(op.clip.x,op.clip.y,op.clip.w,op.clip.h);ctx.clip();}
          try{op.draw(ctx);}catch(e){}ctx.restore();});
      });
      ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;
      return{canvas:cv,cap:self.cap,w:self.W,h:self.H};
    });
  };
  /* the live parts, drawn over a copy of the still: svg shapes and text with the plan's matrix from the still, HTML text at its captured place */
  function drawLive(ctx,cap,svgEls,htmlEls){
    var P=cap['sbl-planSvg']||null;
    ctx.save();
    if(P){
      if(P.clip){var k=cap.__s||1;ctx.setTransform(1,0,0,1,0,0);ctx.beginPath();ctx.rect(P.clip.x*k,P.clip.y*k,P.clip.w*k,P.clip.h*k);ctx.clip();}
      svgEls.forEach(function(el){
        var cs=getComputedStyle(el);if(cs.visibility!=='visible'||cs.display==='none'){return;}
        var M=P.M,tl=el.transform&&el.transform.baseVal.numberOfItems?el.transform.baseVal.consolidate():null;if(tl){M=mul(M,mat(tl.matrix));}
        if(el.localName==='text'){svgText(ctx,el,M,1);return;}
        var op=num(cs.opacity);
        ctx.setTransform(M[0],M[1],M[2],M[3],M[4],M[5]);
        var p;if(el.localName==='rect'){p=new Path2D();p.rect(el.x.baseVal.value,el.y.baseVal.value,el.width.baseVal.value,el.height.baseVal.value);}else{p=new Path2D(el.getAttribute('d')||'');}
        var fc=color(cs.fill),sc=color(cs.stroke);
        if(cs.fill!=='none'&&fc[3]>0){ctx.globalAlpha=op*fc[3]*num(cs.fillOpacity===''?1:cs.fillOpacity);ctx.fillStyle=rgb(fc);ctx.fill(p);}
        if(cs.stroke!=='none'&&sc[3]>0&&num(cs.strokeWidth)>0){ctx.globalAlpha=op*sc[3]*num(cs.strokeOpacity===''?1:cs.strokeOpacity);ctx.strokeStyle=rgb(sc);ctx.lineWidth=num(cs.strokeWidth);
          ctx.lineJoin=cs.strokeLinejoin||'miter';ctx.lineCap=cs.strokeLinecap||'butt';ctx.miterLimit=num(cs.strokeMiterlimit)||4;
          ctx.setLineDash(cs.strokeDasharray&&cs.strokeDasharray!=='none'?cs.strokeDasharray.split(/[\s,]+/).map(num):[]);ctx.stroke(p);ctx.setLineDash([]);}
      });
    }
    ctx.restore();
    htmlEls.forEach(function(el){var c=cap[el.id];if(!c){return;}var t=el.textContent.replace(/\s+/g,' ').trim();if(!t){return;}
      ctx.save();ctx.setTransform(c.s,0,0,c.s,0,0);ctx.font=c.font;ctx.fillStyle=rgb(c.color);ctx.globalAlpha=c.color[3];ctx.textBaseline='alphabetic';
      var m=ctx.measureText(t),asc=m.fontBoundingBoxAscent,des=m.fontBoundingBoxDescent;if(!(asc>0)){asc=c.size*.8;des=c.size*.2;}
      var w=width(ctx,t,c.ls),x=c.align==='right'||c.align==='end'?c.right-w:c.x;
      spaced(ctx,t,x,c.y+(c.h-(asc+des))/2+asc,c.ls);ctx.restore();});
  }
  return{
    /* paint root at scale into a canvas (a new one, or cv); opt.skip: elements left out; opt.skipText: elements whose own text is left out;
       opt.capture: elements whose place is recorded for drawLive. Resolves to {canvas, cap, w, h} */
    paint:function(root,scale,opt,cv){var j=new Job(root,scale,opt);return j.run(cv).then(function(r){r.cap.__s=scale;return r;});},
    drawLive:drawLive
  };
})();
