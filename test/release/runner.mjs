/* StoreyBook release gate
   node test/release/runner.mjs                 run every layer, print the table, exit 1 on any failure
   --only=build,smoke   run some layers         --accept-visual  take the current screenshots as the new baseline
   --accept-perf        record current numbers  --json           also write test/release/out/last.json
   --quick              skip the slow matrix slices (layout, robust) for a fast check while working; a release always runs the full gate
   --check=<regex>      run only the checks whose id matches, in the layers named by --only (needs --only). It sets SB_CHECK for those layers.
                        Layers that read SB_CHECK: smoke, functions, and the matrix slices that support it; any other layer named runs in full.
                        Smoke: a check in checks/smoke/<area>.mjs (most of them since 12 Dec 2026) runs alone on a fresh page: seconds, the tutorial
                        ones under a minute. A check still in smoke.mjs runs its whole group, because a group's checks share one page (the groups
                        left are small: ownerFixes, the largest, takes about 15 s); only matching rows are reported. s-desktop-clean and p-phone-clean also run every
                        check moved out of their group, because they count the console errors on those checks' pages.
                          node test/release/runner.mjs --only=build,smoke --check='^s-move-snap$'
                          node test/release/runner.mjs --only=build,smoke --check='^s-(room|keys-dialog-set)$'
   known.json           open bugs that are logged in the backlog: their checks still run and still show, as KNOWN, but do not block.
                        Every entry names its backlog row. A known check that starts passing is reported so the entry can be removed.
   matrix-su            the device checks again with SketchUp keys on (ids end in @su). Slices: MX_SU_FILES, or the default list below.
   Retry                a layer with failures is run once more (the matrix retries its own slices). A check that fails and then passes is
                        kept as FLAKY: listed, not blocking. SB_NORETRY=1 turns this off. Layers that read SB_CHECK (smoke, functions) re-run only
                        the failed ids, not the whole layer.
   Timings              every row carries ms, how long it took. Layers that do not measure it get the gap since the row before (marked ~, an estimate;
                        layers that run checks side by side make it rough). Each layer prints its ten slowest checks; all of them go to
                        test/release/out/timings.json (slowest first) and, per row, to last.json.
   Screenshots          a failing check leaves a picture of the page in use in test/release/out/shots (see row() in lib.mjs).
   The test kit (kit.mjs: npm run kit, kit:standard, kit:full) runs this and writes a report page from last.json.
*/
import fs from 'fs';import path from 'path';import {browser,appVersion,ROOT,flushShots,SHOT_DIR} from './lib.mjs';
const args=process.argv.slice(2);
/* a flag it does not know once ran the whole gate for minutes (23 Dec 2026, "--help"): refused instead, and --help prints the notes at the top of this file and runs nothing */
{const FLAGS=['--accept-visual','--accept-perf','--json','--quick'],VALUE=['--only=','--check='];if(args.some(a=>a==='--help'||a==='-h')){const t=fs.readFileSync(new URL(import.meta.url),'utf8');console.log(t.slice(t.indexOf('/*')+2,t.indexOf('*/')).trim());process.exit(0)}
  const odd=args.filter(a=>!FLAGS.includes(a)&&!VALUE.some(v=>a.startsWith(v)&&a.length>v.length));if(odd.length){console.error(`Not known: ${odd.join(' ')}. The flags are ${VALUE.map(v=>v+'...').concat(FLAGS,'--help').join(' ')}. Nothing was run.`);process.exit(2)}}
const flag=f=>args.includes(f);/* the last --only wins, so the kit's own list can be narrowed: npm run kit -- --only=build,smoke */const only=(args.filter(a=>a.startsWith('--only=')).pop()||'').slice(7).split(',').filter(Boolean);
const check=(args.filter(a=>a.startsWith('--check=')).pop()||'').slice(8);
if(check){if(!only.length){console.error('--check needs --only, to say which layers it narrows (for example --only=build,smoke)');process.exit(2)}try{new RegExp(check)}catch(e){console.error('--check is not a valid regular expression: '+e.message);process.exit(2)}}
const LAYERS=['build','load','golden','smoke','rules','except','users','chaos','functions','sync','textfit','matrix','matrix-su','detect','visual','perf','deploy'];
/* layers that run the whole matrix list unless --only names them */const OPT_IN=['matrix-su'];
/* the SketchUp-keys pass: every slice where keys, snapping, selection or the new tools can differ. Not phone2d (phone only) or layout (geometry) */
const SU_DEFAULT='edit-create,tablet-desktop,views-building,shell,view3d,data,objects,robust';
const RETRY=new Set(['load','golden','smoke','rules','except','users','chaos','functions','sync','textfit','detect','visual','perf']);
/* layers that can run single checks again (SB_CHECK): only the failed ones are re-run */const SINGLE=new Set(['functions','smoke']);
const ver=appVersion();console.log(`StoreyBook release gate · v${ver} · ${new Date().toISOString()}\n`);
const known=(()=>{try{return JSON.parse(fs.readFileSync(path.join(ROOT,'test/release/known.json'),'utf8')).map(k=>Object.assign(k,{re:new RegExp(k.id)}))}catch(e){return[]}})();
const knownOf=id=>known.find(k=>k.re.test(id));
if(flag('--quick'))process.env.MX_QUICK='1';
fs.rmSync(SHOT_DIR,{recursive:true,force:true});
const NARROW=new Set(['smoke','functions','matrix','matrix-su']);
if(check)console.log(`--check=${check}: narrows ${only.filter(L=>NARROW.has(L)).join(', ')||'none of the layers named'}${only.some(L=>!NARROW.has(L))?`; ${only.filter(L=>!NARROW.has(L)).join(', ')} run in full`:''}\n`);
/* ms for rows a layer did not time: the gap since the row before (or the layer's start), marked as an estimate */
const timed=(rows,t)=>{let last=t;for(const r of rows){if(r.ms==null&&r.at){r.ms=Math.max(0,r.at-last);r.msEst=true}if(r.at)last=Math.max(last,r.at)}return rows};
const timings={};
const b=await browser();const all=[];const stats=[];let blocked=false;const t0=Date.now();const fixedKnown=[];
async function runLayer(L,accept,fresh){
  const file=L==='matrix-su'?'matrix':L;const mod=await import(`./checks/${file}.mjs${fresh?'?r='+Date.now():''}`);
  const keep={SB_SUKEYS:process.env.SB_SUKEYS,MX_FILES:process.env.MX_FILES,SB_CHECK:process.env.SB_CHECK};if(check&&process.env.SB_CHECK==null)process.env.SB_CHECK=check;
  if(L==='matrix-su'){process.env.SB_SUKEYS='1';const want=(process.env.MX_SU_FILES||SU_DEFAULT).split(',');process.env.MX_FILES=(keep.MX_FILES?want.filter(f=>keep.MX_FILES.split(',').includes(f)):want).join(',')||'none'}
  const t=Date.now();try{let rows=timed(await mod.run(b,{accept}),t);if(L==='matrix-su')rows=rows.map(r=>({...r,id:r.id+'@su',name:r.name+' (SketchUp keys)'}));return rows}
  catch(e){return [{id:L+'-crash',name:`${L} layer crashed: ${e.message}`,pass:false,detail:String(e.stack||'').slice(0,400),ms:Date.now()-t}]}
  finally{for(const k in keep){if(keep[k]==null)delete process.env[k];else process.env[k]=keep[k]}await flushShots()}}
for(const L of LAYERS){
  if(only.length?!only.includes(L):OPT_IN.includes(L))continue;
  const t=Date.now();const accept=(L==='visual'&&flag('--accept-visual'))||(L==='perf'&&flag('--accept-perf'));
  let rows=await runLayer(L,accept,false);
  /* one more run for a layer that failed: a check that passes the second time was a timing fluke, not a bug */
  const bad=rows.filter(r=>!r.pass&&!knownOf(r.id));
  if(bad.length&&RETRY.has(L)&&!process.env.SB_NORETRY&&!accept){console.log(`  … ${L}: ${bad.length} failed, running ${SINGLE.has(L)?'only '+(bad.length>1?'those':'that one'):'the layer'} once more to tell bugs from timing flukes`);
    const kc=process.env.SB_CHECK;if(SINGLE.has(L))process.env.SB_CHECK='^('+bad.map(r=>r.id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')$';
    let again;const tr=Date.now();try{again=new Map((await runLayer(L,false,true)).map(r=>[r.id,r]))}finally{if(kc==null)delete process.env.SB_CHECK;else process.env.SB_CHECK=kc}
    console.log(`  … ${L}: second run of ${SINGLE.has(L)?again.size+' check(s)':'the layer'} took ${((Date.now()-tr)/1000).toFixed(0)}s`);
    /* a check that fails twice keeps its first result; the picture comes from the second run when the first had none (several pages were busy
       the first time, as in layers that run checks side by side; the second run is of the failed checks only) */
    rows=rows.map(r=>{const a=again.get(r.id);return !r.pass&&a&&a.pass?{...a,detail:'FLAKY (failed, then passed on a second run): '+String(r.detail||'').slice(0,300)}:!r.pass&&a&&!r.shot&&a.shot?{...r,shot:a.shot,shotNote:undefined}:r})}
  rows.forEach(r=>{if(r.pass&&/^FLAKY/.test(String(r.detail||'')))r.flaky=true;const k=knownOf(r.id);if(k){r.known=k.row;if(r.pass)fixedKnown.push(r.id)}});
  const fails=rows.filter(r=>!r.pass&&!r.known),kn=rows.filter(r=>!r.pass&&r.known),fl=rows.filter(r=>r.flaky);all.push(...rows.map(r=>({layer:L,...r})));
  const sec=Math.round((Date.now()-t)/1000);stats.push({layer:L,checks:rows.length,fail:fails.length,known:kn.length,flaky:fl.length,sec});
  console.log(`${fails.length?'✗':'✓'} ${L.padEnd(9)} ${String(rows.length-fails.length-kn.length).padStart(4)}/${rows.length} pass${kn.length?`, ${kn.length} known`:''}${fl.length?`, ${fl.length} flaky`:''}  ${sec}s`);
  for(const f of fails){console.log(`    FAIL ${f.id}: ${f.name}${f.detail?'\n         '+String(f.detail).slice(0,process.env.CI?6000:300):''}`);blocked=true}
  for(const f of fl)console.log(`    FLAKY ${f.id}: ${f.name}`);
  for(const f of kn)console.log(`    KNOWN (backlog row ${f.known}) ${f.id}: ${f.name}`);
  const byT=rows.filter(r=>r.ms!=null).sort((a,b)=>b.ms-a.ms);timings[L]=byT.map(r=>({id:r.id,ms:r.ms,...(r.msEst?{est:true}:{})}));
  if(byT.length>1)console.log(`    slowest: ${byT.slice(0,10).map(r=>`${r.id} ${r.msEst?'~':''}${(r.ms/1000).toFixed(1)}s`).join(' · ')}`);
  if(L==='build'&&fails.length){console.log('\nbuild failed; later layers skipped');break}
}
await b.close();
if(fixedKnown.length)console.log(`\nThese known issues now pass; remove them from known.json and close their backlog rows:\n  ${fixedKnown.join('\n  ')}`);
const nk=all.filter(r=>!r.pass&&r.known).length,nf=all.filter(r=>r.flaky).length;
console.log(`\n${blocked?'RELEASE BLOCKED':'RELEASE OK'} · ${all.filter(r=>r.pass).length}/${all.length} checks pass${nf?` · ${nf} flaky (passed on a second run)`:''}${nk?` · ${nk} known issues (logged in the backlog)`:''}${flag('--quick')?' · QUICK run: not valid for a release':''} · ${((Date.now()-t0)/1000).toFixed(0)}s`);
fs.mkdirSync(path.join(ROOT,'test/release/out'),{recursive:true});fs.writeFileSync(path.join(ROOT,'test/release/out/timings.json'),JSON.stringify(timings,null,1));fs.writeFileSync(path.join(ROOT,'test/release/out/last.json'),JSON.stringify({version:ver,at:new Date().toISOString(),ok:!blocked,sec:Math.round((Date.now()-t0)/1000),args,layers:stats,rows:all},null,1));
process.exit(blocked?1:0);
