/* Makes the book's still pictures (14 Dec 2026, faster start): poster-wide.webp (a wide screen, 1440 x 900) and poster-tall.webp (a phone upright,
   390 x 844), each the shut book as the full-quality 3D scene draws it, without the page's words and buttons. Our own renderer, nothing else.
   Usage: node build.js --web --nozip && node src/landing/poster/make-poster.cjs   (needs Playwright's Chromium and Python 3 with Pillow).
   Run it again whenever the scene's look changes; build.js copies the two pictures into deploy/rug/ with hashed names */
const path=require('path'),fs=require('fs'),http=require('http'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'..','..','..'),DEP=path.join(ROOT,'deploy');
const {chromium,devices}=require(path.join(ROOT,'node_modules','playwright'));
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(new URL(q.url,'http://x').pathname);if(u.endsWith('/'))u+='index.html';const f=path.join(DEP,u);if(!f.startsWith(DEP)||!fs.existsSync(f)){r.statusCode=404;return r.end()}
  r.setHeader('Content-Type',{'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2','.webp':'image/webp'}[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port+'/';
  const b=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--enable-features=CanvasDrawElement','--enable-experimental-web-platform-features']});
  for(const [name,opt,q] of [['wide',{viewport:{width:1440,height:900},deviceScaleFactor:1.25},78],['tall',{...devices['iPhone 13'],deviceScaleFactor:2},74]]){
    const ctx=await b.newContext(opt),pg=await ctx.newPage();
    await pg.addInitScript(()=>{localStorage.setItem('storeybook.forceBook','1');window.__SB_PROFILE='high';window.__SB_TIER='high';window.__SB_NOPOSTER=true;});
    await pg.goto(base,{waitUntil:'load'});
    await pg.waitForFunction(()=>{const L=window.sbLanding;return L&&L.state&&L.state.fade>=1&&L.rug==='loaded'&&L.tassel&&L.tassel()&&L.tassel().settled},null,{timeout:180000});
    await pg.mouse.move(opt.viewport.width/2,opt.viewport.height/2);
    await pg.addStyleTag({content:'#sbl-root .cp,#sbl-root .hintwrap,#sbl-root .foot,#sbl-root #sbl-skip,#sbl-root .straight,#sbl-root #sbl-techLine{visibility:hidden!important}'});
    await pg.waitForTimeout(4000);
    const png=path.join(__dirname,`poster-${name}.png`),webp=path.join(__dirname,`poster-${name}.webp`);
    await pg.screenshot({path:png});await ctx.close();
    execFileSync('python3',['-I','-c',`from PIL import Image;Image.open(${JSON.stringify(png)}).convert('RGB').save(${JSON.stringify(webp)},quality=${q},method=6)`]);fs.unlinkSync(png);
    console.log(name,fs.statSync(webp).size,'bytes');
  }
  await b.close();srv.close();})().catch(e=>{console.error(e);process.exit(1)});
