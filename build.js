/* StoreyBook build
   node build.js            -> single-file build (dev: keeps the sample plan and the #osp-debug hook) in /mnt/user-data/outputs
   node build.js --web      -> deploy/ folder for Cloudflare Pages: split, stripped, minified, hashed; plus a zip in outputs
   Sources: head.html (markup, styles, vendored libraries), lib.js (the item library), src/app/NNN-name.js (the app's logic, joined in order).
   On the website the app is a main script and a few parts that come later (src/parts.js, docs/parts.md). To see why something is in the main script: node build.js --web --why=<name>
   node build.js --hooks    -> the website's own cut with the checks' hook left in, for looking at the parts with the smoke checks; goes to <outputs>/hooks, never to deploy/
   Discipline rules: each @rules:<discipline> placeholder in the app becomes the rules in use from docs/rules/<discipline>.md (src/rules-compact.js): written into the
   page in the dev build, a hashed file deploy/rules/<discipline>.<hash>.txt in the web build. A broken rule file stops the build.
*/
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const esbuild=require(fs.existsSync('/opt/npm-tools/node_modules/esbuild')?'/opt/npm-tools/node_modules/esbuild':'esbuild');
/* where the build goes: SB_OUT if set; the shared outputs folder only for the main checkout; any other checkout (a git worktree, where .git is a file) builds into its own out/ folder, so several agents can build and test at once without overwriting each other (audit, 11 Dec 2026) */
const MAIN_CHECKOUT=(()=>{try{return fs.statSync(path.join(__dirname,'.git')).isDirectory()}catch(e){return false}})();
const OUT=process.env.SB_OUT||(MAIN_CHECKOUT&&fs.existsSync('/mnt/user-data/outputs')?'/mnt/user-data/outputs':path.join(__dirname,'out'));
fs.mkdirSync(OUT,{recursive:true});
/* the app's logic lives in src/app as one file to a section (owner's decision, 11 Dec 2026, so several people or agents can work at once). They are joined here in file-name order inside one function, exactly as the single app.js they were cut from, so what ships is unchanged. To add a section, add a file whose number puts it where it belongs. */
const APP_DIR=path.join(__dirname,'src','app'),APP_PARTS=fs.readdirSync(APP_DIR).filter(f=>/^\d{3}-[a-z0-9-]+\.js$/.test(f)).sort();
if(APP_PARTS.length<10)throw new Error('src/app is missing or incomplete');
const head=fs.readFileSync(path.join(__dirname,'head.html'),'utf8'),lib=fs.readFileSync(path.join(__dirname,'lib.js'),'utf8'),appParts=APP_PARTS.map(f=>fs.readFileSync(path.join(APP_DIR,f),'utf8')).join(''),RULES=require('./src/rules-compact.js'),wrapApp=s=>"<script>(function(){\n'use strict';\n"+s+"})();\n</script>\n",app=wrapApp(RULES.injectRules(appParts,__dirname,process.argv.includes('--web')||process.argv.includes('--hooks')?()=>{}:null));
const ver=(app.match(/APP_VERSION='([0-9.]+)'/)||[])[1];if(!ver)throw new Error('no APP_VERSION');
const released=(app.match(/APP_RELEASED='(\d{4}-\d{2}-\d{2})'/)||[])[1];if(!released)throw new Error('no APP_RELEASED (YYYY-MM-DD) next to APP_VERSION');
const inner=s=>s.replace(/^\s*<script>/,'').replace(/<\/script>\s*$/,'');
const stripDev=s=>s.replace(/\/\*@dev-only\*\/[\s\S]*?\/\*@end-dev-only\*\//g,'').replace(/<!--@dev-only-->[\s\S]*?<!--@end-dev-only-->/g,'');
const h8=s=>crypto.createHash('sha1').update(s).digest('hex').slice(0,8);

/* split head.html into page markup and the four embedded libraries */
function splitHead(){
  const i0=head.indexOf('<script type="text/plain" id="pdfjs-worker-src">');if(i0<0)throw new Error('worker block not found');
  const page=head.slice(0,i0);let rest=head.slice(i0);
  const blocks=[];const re=/<script[^>]*>([\s\S]*?)<\/script>/g;let m;while((m=re.exec(rest)))blocks.push(m[1]);
  if(blocks.length!==4)throw new Error('expected 4 library blocks, found '+blocks.length);
  const [pdfWorker,pdfMain,three,orbit]=blocks;
  if(!/Three\.js Authors/.test(three)||!/OrbitControls/.test(orbit)||!/Mozilla Foundation/.test(pdfMain))throw new Error('library blocks out of order');
  return{page,pdfWorker,pdfMain,three,orbit};
}

/* the book landing page (web build only): book.css and book.html (with the drawings from drawings.js) go inside the book's script, which is
   book-head.js and book-gl.js joined inside one function. Its CSS must be scoped to #sbl-root, so it cannot change the app's look: the build stops if not */
const LANDING_DIR=path.join(__dirname,'src','landing');
function landingCssScoped(css){const bad=[];let depth=[],buf='';for(const ch of css){if(ch==='{'){const pre=buf.trim();buf='';
    if(pre.startsWith('@')){depth.push(/^@keyframes\s+sbl-/.test(pre)?'kf':'at');continue}
    if(depth[depth.length-1]!=='kf')for(const sel of pre.split(','))if(!/^#sbl-root(?![\w-])/.test(sel.trim()))bad.push(sel.trim());depth.push('rule')}
  else if(ch==='}'){buf='';depth.pop()}else if(ch===';'&&depth[depth.length-1]!=='rule'){buf=''}else buf+=ch}
  if(/@keyframes\s+(?!sbl-)/.test(css))bad.push('a @keyframes name without the sbl- prefix');return bad}
function buildLanding(fontCss,rug,poster){const rd=f=>fs.readFileSync(path.join(LANDING_DIR,f),'utf8');rug=rug||{albedo:'',normal:''};
  const css=esbuild.transformSync(rd('book.css'),{loader:'css',minify:true}).code.trim();const bad=landingCssScoped(css);
  if(bad.length)throw new Error('src/landing/book.css: selectors outside #sbl-root: '+bad.slice(0,5).join(' | '));
  const html=require(path.join(LANDING_DIR,'drawings.js'))(rd('book.html'),{version:ver,released}).replace(/<!--[\s\S]*?-->/g,'').replace(/>\s+</g,'><').trim();
  if(/<!--(COVER|SITE|SKETCH)-->/.test(html))throw new Error('book drawings missing');
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]).filter(i=>!i.startsWith('sbl-'));if(ids.length)throw new Error('book.html: ids without the sbl- prefix: '+ids.join(' '));
  const src='(function(){var CSS='+JSON.stringify(css)+',HTML='+JSON.stringify(html)+',FONTCSS='+JSON.stringify(fontCss||'')+',RUG='+JSON.stringify(rug)+',POSTER='+JSON.stringify(poster||{d:'',p:''})+';\n'+rd('book-head.js')+'\n'+rd('book-raster.js')+'\n'+rd('book-shape.js')+'\n'+rd('book-lamp.js')+'\n'+rd('book-gl.js')+'\n})();\n';
  return esbuild.transformSync(src,{minify:true,target:'es2017',legalComments:'none'}).code}
/* the site's Content-Security-Policy (security review, 21 Dec 2026): only this site's own script files and the scripts build.js itself writes into the page (named by
   their hash) may run, so text from a plan file or a web page can never become script, whatever a drawing routine forgets to clean. No eval. Styles may be inline: the app sets
   them all over. Pictures and requests may go to any https address, because a picture's address can be pasted into the assistant and reference photos come from the
   web; plain http only to this computer, for Ollama. The header is on the web build only: a header does not exist for a file opened from disk.
   An inline handler (onclick="...") would be dead under it, so the build stops on one */
function contentPolicy(html){const hashes=[...html.matchAll(/<script(?![^>]*\ssrc=)[^>]*>([\s\S]*?)<\/script>/g)].map(m=>"'sha256-"+crypto.createHash('sha256').update(m[1]).digest('base64')+"'");
  const csp=["default-src 'self'",`script-src 'self' ${hashes.join(' ')}`,"style-src 'self' 'unsafe-inline'",/* the map's tiles by name (293-map-source.js), so the map still works if https: is ever narrowed */"img-src 'self' data: blob: https://tile.openstreetmap.org https:","font-src 'self' data:","media-src 'self' data: blob:",
    "connect-src 'self' data: blob: https: http://localhost:* http://127.0.0.1:*","worker-src 'self' blob:","object-src 'none'","base-uri 'none'","form-action 'none'","frame-ancestors 'self'"].join('; ');
  if(csp.length>1900)throw new Error('Content-Security-Policy is too long for a Cloudflare header line');return csp}
/* inline event handlers in the page's markup, or in markup the app's own files write */
function inlineHandlers(text){return [...text.matchAll(/<[a-z][^<>]*?\son[a-z]{3,}\s*=\s*\\?["'`$]/gi)].map(m=>m[0].slice(-60))}
const cut=require('./src/parts-split.js')(esbuild),HOOKS=process.argv.includes('--hooks'),WHY=(process.argv.find(a=>a.startsWith('--why='))||'').slice(6);
const NOZIP=process.argv.includes("--nozip");
if(process.argv.includes("--web")||HOOKS){
  const {page,pdfWorker,pdfMain,three,orbit}=splitHead();
  const dep=HOOKS?path.join(OUT,'hooks'):'deploy',strip=HOOKS?s=>s:stripDev;fs.rmSync(dep,{recursive:true,force:true});fs.mkdirSync(path.join(dep,'vendor'),{recursive:true});fs.mkdirSync(path.join(dep,'parts'),{recursive:true});
  const put=(rel,data)=>{fs.writeFileSync(path.join(dep,rel),data);return rel};
  /* vendor: content-hashed, cached for a year */
  const threeAll=three+'\n'+orbit;
  const vThree=put(`vendor/three.${h8(threeAll)}.js`,threeAll);
  const vPdf=put(`vendor/pdf.${h8(pdfMain)}.js`,pdfMain);
  const vWorker=put(`vendor/pdf.worker.${h8(pdfWorker)}.js`,pdfWorker);
  /* app: library CSV + app logic, dev-only parts removed, minified */
  /* the discipline rules go in a file of their own, fetched the first time a specialist needs them, so the app script stays within its budget */
  fs.mkdirSync(path.join(dep,'rules'),{recursive:true});const src=RULES.injectRules(APP_PARTS.map(f=>`\nSBFILE(${JSON.stringify(f)});\n`+fs.readFileSync(path.join(APP_DIR,f),'utf8')).join(''),__dirname,null,(d,t)=>put(`rules/${d}.${h8(t)}.txt`,t));
  /* the parts of the app that come a little later (src/parts.js): the build stops when the app uses a name inside one */
  const PT=require('./src/parts.js'),PARTS=HOOKS?PT.withHooks():PT.parts;
  const C=cut.split(strip(src),PARTS),vPart={},small=s=>esbuild.transformSync(s,{minify:true,target:'es2020',legalComments:'none'}).code;if(WHY)console.log(`  ${WHY}: ${C.own(WHY)?`in the part "${C.own(WHY)}"`:C.why(WHY)||'there is no such name'}`);
  for(const id of Object.keys(PARTS))vPart[id]=put(`parts/${id}.${h8(C.parts[id].code)}.js`,C.parts[id].code);
  const min=small(strip(inner(lib))+"\n(function(){\n'use strict';\n"+C.app+'})();\n'),all=min+Object.values(C.parts).map(p=>p.code).join('\n');
  const vApp=put(`app.${h8(min)}.js`,min);
  /* page: dev-only markup removed, CSS minified, scripts wired */
  let html=strip(page).replace(/\n[ \t]+(?=<)/g,'\n')/* the steps in from the left are for whoever reads head.html */.replace(/<style( id="plan-style")?>([\s\S]*?)<\/style>/g,(_,id,css)=>'<style'+(id||'')+'>'+esbuild.transformSync(css,{loader:'css',minify:true}).code+'</style>');
  fs.mkdirSync(path.join(dep,'icons'),{recursive:true});for(const s of [180,192,512])fs.copyFileSync(`icons/icon-${s}.png`,path.join(dep,'icons',`icon-${s}.png`));
  put('manifest.webmanifest',JSON.stringify({name:'StoreyBook',short_name:'StoreyBook',description:'A sketchbook for buildings.',start_url:'./',display:'standalone',background_color:'#0b0b0d',theme_color:'#0b0b0d',icons:[{src:'icons/icon-192.png',sizes:'192x192',type:'image/png'},{src:'icons/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any maskable'}]}));
  /* the book landing page (owner's decisions, 12 Dec 2026): its own hashed script, cached for a year; a tiny loader in the page, before the app
     script, decides whether the book shows and only then loads it, alongside the app (src/landing/loader.js). The single-file build has no book */
  /* the book's four fonts come from this site, not from Google (owner's decision, 12 Dec 2026): Latin subsets, woff2, hashed and cached for a
     year, loaded with @font-face only when the book shows. Each family's licence (SIL OFL) goes beside them */
  fs.mkdirSync(path.join(dep,'fonts'),{recursive:true});const FD=path.join(LANDING_DIR,'fonts'),LATIN='U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD';
  const FONTS=[['Allerta Stencil',400,'allerta-stencil-400'],['Architects Daughter',400,'architects-daughter-400'],['Barlow',400,'barlow-400'],['Barlow',500,'barlow-500'],['Barlow',600,'barlow-600'],
    ['Barlow Condensed',400,'barlow-condensed-400'],['Barlow Condensed',500,'barlow-condensed-500'],['Barlow Condensed',600,'barlow-condensed-600']];
  let fontBytes=0;const fontCss=FONTS.map(([fam,w,f])=>{const b=fs.readFileSync(path.join(FD,f+'.woff2'));fontBytes+=b.length;const rel=put(`fonts/${f}.${h8(b)}.woff2`,b);
    return `@font-face{font-family:"${fam}";font-style:normal;font-weight:${w};font-display:swap;src:url(${rel}) format("woff2");unicode-range:${LATIN}}`}).join('');
  for(const f of fs.readdirSync(FD).filter(f=>/^OFL-.*\.txt$/.test(f)))fs.copyFileSync(path.join(FD,f),path.join(dep,'fonts',f));
  /* the rug under the book's table (owner, 13 Dec 2026): a colour image and its normal map, hashed and cached for a year, fetched only when the
     book shows (made from an AI-generated pile image by the book-scene work; see src/landing/rug/README.txt) */
  fs.mkdirSync(path.join(dep,'rug'),{recursive:true});const RD=path.join(LANDING_DIR,'rug'),rug={};let rugBytes=0;
  for(const k of ['albedo','normal']){const b=fs.readFileSync(path.join(RD,`rug-${k}.webp`));rugBytes+=b.length;rug[k]=put(`rug/rug-${k}.${h8(b)}.webp`,b);}
  /* the table's walnut veneer (procedural, src/landing/walnut/make-walnut.py) goes with them */
  {const b=fs.readFileSync(path.join(LANDING_DIR,'walnut','walnut.webp'));rugBytes+=b.length;rug.walnut=put(`rug/walnut.${h8(b)}.webp`,b);}
  /* the still picture of the shut book (14 Dec 2026, faster start): one for wide screens, one for tall ones, made by src/landing/poster/make-poster.cjs;
     hashed and cached with the rug; the loader asks for the right one at once, before the book's script has arrived */
  const poster={d:'',p:''};{const PD=path.join(LANDING_DIR,'poster');for(const [k,f] of [['d','poster-wide.webp'],['p','poster-tall.webp']]){const fp=path.join(PD,f);if(fs.existsSync(fp)){const b=fs.readFileSync(fp);rugBytes+=b.length;poster[k]=put(`rug/${f.replace('.webp','')}.${h8(b)}.webp`,b);}}}
  const vLanding=put(...(()=>{const L=buildLanding(fontCss,rug,poster);return [`landing.${h8(L)}.js`,L]})());
  const loader=esbuild.transformSync(fs.readFileSync(path.join(LANDING_DIR,'loader.js'),'utf8'),{minify:true,target:'es2015',legalComments:'none'}).code.trim().replace('__LANDING__',vLanding).replace('__POSTER_D__',poster.d).replace('__POSTER_P__',poster.p);
  /* the page until the main script is there: a thin line, and the first press kept (src/landing/wait.js) */
  const waitJs=esbuild.transformSync(fs.readFileSync(path.join(LANDING_DIR,'wait.js'),'utf8'),{minify:true,target:'es2015',legalComments:'none'}).code.trim(),waitCss=esbuild.transformSync(fs.readFileSync(path.join(LANDING_DIR,'wait.css'),'utf8'),{loader:'css',minify:true}).code.trim();
  const boot=`<link rel="apple-touch-icon" sizes="180x180" href="icons/icon-180.png"><link rel="manifest" href="manifest.webmanifest"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="default"><style>.sbbk body::after{content:"";position:fixed;inset:0;z-index:2147483647;background:#070504}${waitCss}</style><script>${loader}</script><script>${waitJs}window.SB_VENDOR=${JSON.stringify({three:vThree,pdf:vPdf,pdfWorker:vWorker,app:vApp,parts:vPart,...(HOOKS?{now:1}:{})})}</script><script defer src="${vApp}"></script>`;
  html=html.replace(/<title>StoreyBook<\/title>/,m=>m+boot)+'\n</body></html>\n';
  {const bad=inlineHandlers(html).concat(inlineHandlers(stripDev(appParts)),/javascript:/i.test(html+stripDev(appParts))?['a javascript: address']:[]);if(bad.length)throw new Error('inline event handlers do not run under the Content-Security-Policy; use addEventListener or a data- attribute: '+bad.slice(0,5).join(' | '))}
  if(!HOOKS&&/osp-debug|m-sample|loadSample/.test(html+all))throw new Error('dev-only content leaked into the web build');
  /* the website talks to Claude only through the AI proxy: no API key header, and no key, may reach it */
  if(!HOOKS&&/x-api-key|anthropic-dangerous-direct-browser-access|sk-ant-[A-Za-z0-9_-]{8}/.test(html+all))throw new Error('a direct Anthropic call or an API key leaked into the web build');
  put('index.html',html);
  put('version.json',JSON.stringify({v:ver,/* the app's script: a page that has another one is older than the site (013-parts.js) */app:vApp,built:new Date().toISOString()}));
  put('_headers',[
    '/*','  Content-Security-Policy: '+contentPolicy(html),
    '/index.html','  Cache-Control: no-cache','/','  Cache-Control: no-cache','/version.json','  Cache-Control: no-store',
    '/vendor/*','  Cache-Control: public, max-age=31536000, immutable','/icons/*','  Cache-Control: public, max-age=604800','/app.*.js','  Cache-Control: public, max-age=31536000, immutable','/parts/*','  Cache-Control: public, max-age=31536000, immutable','/landing.*.js','  Cache-Control: public, max-age=31536000, immutable','/fonts/*','  Cache-Control: public, max-age=31536000, immutable','/rug/*','  Cache-Control: public, max-age=31536000, immutable','/rules/*','  Cache-Control: public, max-age=31536000, immutable',''].join('\n'));
  put('robots.txt','User-agent: *\nAllow: /\n');
  const sz=f=>(fs.statSync(path.join(dep,f)).size/1024).toFixed(0)+' KB';
  console.log(`WEB build v${ver} -> ${dep}/`);
  console.log(`  ${vLanding} ${sz(vLanding)} (the book, loaded only when it shows) | fonts/ ${(fontBytes/1024).toFixed(0)} KB (${FONTS.length} files) | rug/ ${(rugBytes/1024).toFixed(0)} KB`);
  console.log(`  index.html ${sz('index.html')} | ${vApp} ${sz(vApp)} | ${vThree} ${sz(vThree)} | ${vPdf} ${sz(vPdf)} | ${vWorker} ${sz(vWorker)}`);
  console.log('  parts, fetched when asked for or once the page is up: '+Object.keys(vPart).map(id=>`${id} ${sz(vPart[id])}`).join(' | ')+` (${C.passed} names of the app passed over)`);
  if(!NOZIP&&!HOOKS){const zip=path.join(OUT,`storeybook-deploy-v${ver}.zip`);fs.rmSync(zip,{force:true});
  require('child_process').execSync(`cd ${dep} && zip -qr "${zip}" .`);console.log('  zip:',zip)}
}else{
  /* one file for the outputs folder and for checks that open it from disk. The app's own script is made small as it is on the website, so that the file is under 10 MB (test/release/checks/build.mjs); the item library and
     the libraries in head.html stay as they are, and so do the sample plan and the checks' hook */
  const small=esbuild.transformSync(inner(app),{minify:true,target:'es2020',legalComments:'none',charset:'utf8'}).code.replace(/<\/(script)/gi,'<\\/$1');
  const out=head+lib+'\n<script>'+small+'</script>\n\n</body></html>\n';
  const p=path.join(OUT,`StoreyBook v${ver}.html`);fs.writeFileSync(p,out);
  console.log(`FILE build v${ver} ${(Buffer.byteLength(out)/1048576).toFixed(2)} MB -> ${p}`);
}
