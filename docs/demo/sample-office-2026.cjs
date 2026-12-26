/* Saves the app's sample office floor as docs/demo/sample-office-2026.storeybook, for the film and for demonstrations.
   The floor itself is drawn by sampleOffice() in src/app/410-sample-floor.js: change it there, then
     node build.js && node docs/demo/sample-office-2026.cjs
   The single-file (dev) build has the sample; the web build does not. Same source, same file: ids are numbered in order and nothing is dated. */
const fs=require('fs'),path=require('path'),ROOT=path.join(__dirname,'..','..');
const tools=process.env.SB_TOOLS||path.join(ROOT,'node_modules'),{chromium}=require(path.join(tools,fs.existsSync(path.join(tools,'playwright'))?'playwright':'node_modules/playwright'));
const OUT=process.env.SB_OUT||path.join(ROOT,'out'),FILE=path.join(__dirname,'sample-office-2026.storeybook');
(async()=>{const app=fs.readdirSync(OUT).filter(f=>/^StoreyBook v.*\.html$/.test(f)).map(f=>path.join(OUT,f)).sort((a,b)=>fs.statSync(b).mtimeMs-fs.statSync(a).mtimeMs)[0];if(!app)throw new Error('no dev build in '+OUT+': run node build.js first');
  const b=await chromium.launch();try{const p=await b.newPage();await p.goto('file://'+encodeURI(app)+'#osp-debug');await p.waitForFunction(()=>window.__osp&&window.__osp.S);
    const plan=JSON.parse(await p.evaluate(()=>{delete window.__sbSample;document.querySelector('#m-sample').click();return window.__osp.planJSON()}));
    const ids=new Map(),name=v=>{if(!ids.has(v))ids.set(v,'so-'+(ids.size+1));return ids.get(v)};
    /* every id the plan defines, in order; then every place that names one */
    (function find(n){if(Array.isArray(n))n.forEach(find);else if(n&&typeof n==='object')for(const k in n){if((k==='id'||k==='gid')&&typeof n[k]==='string')name(n[k]);else find(n[k])}})(plan);
    const put=n=>{if(Array.isArray(n))return n.map(put);if(n&&typeof n==='object')return Object.fromEntries(Object.entries(n).map(([k,v])=>[ids.get(k)||k,put(v)]));return typeof n==='string'&&ids.has(n)?ids.get(n):n};
    const out=put(plan);out.pid='sample-office-2026';delete out.saved;
    fs.writeFileSync(FILE,JSON.stringify(out)+'\n');console.log(`${FILE}: ${out.objs.length} objects, ${(fs.statSync(FILE).size/1024).toFixed(0)} KB, keys ${Object.keys(out).join(' ')}`)}finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
