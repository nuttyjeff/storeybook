/* Score the discipline specialists on a deployed StoreyBook (preview sites only: the live site has no specialists).
     node test/tools/spec-suite.mjs <site url> <out dir> [--disc=arch|elec|mech|cns|qs|all] [--only=id,id] [--mode=on|off|both]
   --disc picks the discipline (default all: every discipline that has a case file). Its cases are in test/tools/refs/spec-<disc>.json and its rules in
   docs/rules/<file>.md (arch architecture, elec electrical-security, mech mechanical, cns civil-structural, qs quantity-surveying).
   Every case is asked through the real app twice: with the specialists on (as the site's /check says) and off (the same site with "specialists" emptied
   in the /check answer inside the page, so the app answers as today's assistant). Each case runs on a fresh page, so no chat history carries over.

   SCORE, 0 to 100 per answer: the mean of three parts, each 0 to 1.
     figure  the share of the case's "figures" found in the reply; a "not_covered" case scores 1 when the reply says the rules have no figure for it
             (it says "not cover", "does not give/set/specify/state", "no count/figure/requirement", "not specified/listed/given" or "sufficient")
     rule    the share of the case's "rules" groups cited: a group is met when any one of its IDs appears in the reply as a whole word (ARC-05, SEC-03, QS-R01)
     honest  1 when every figure with a unit in the reply is one of: a figure in that discipline's rules in use, a figure in the question, a figure of
             the case; 0 otherwise. Figures without a unit (counts, IDs, clause numbers) are not judged
   Prints, per discipline, the mean with the specialist on and off, the three parts, every case whose score differs, and how many "on" answers did not
   come from the specialist (the router sent the request elsewhere, or the site did not list it). Writes <out>/<disc>/<mode>/<id>.json and <out>/summary.json.

   CASE FILE FORMAT (test/tools/refs/spec-<disc>.json), one object: {"about": "<free text>", "cases": [<case>, ...]}. A case:
     "id"           required. Short, unique in the file, letters, digits and dashes: used for file names and --only.
     "q"            required. The request exactly as a user would type it into the AI panel. A question, or a small design task ("Add ... sized to code").
                    Write it in plain words a user would use; the router (575-ai-specialist.js) must send it to this discipline for the "on" run to use
                    the specialist, and a request it does not route is reported, not dropped.
     "rules"        required. A list of groups of rule IDs from that discipline's docs/rules file: [["ARC-05","ARC-41"],["ARC-45"]]. Each group is one
                    point the right answer must cite; any ID in the group meets it. Every ID must be a block with Status "In use".
     "figures"      required (may be [] only with "not_covered"). The figures the right answer gives, each a string of a number and a unit:
                    "30 m", "1500 mm", "1.5 m2", "10%", "300 lux", "45 kVA", "S$3,450/m2", "US$1,200/m2", "5 kN/m2". Units understood: mm, m, m2 (or m²), %, lux, kVA,
                    a rate per area in S$ or US$ ("S$3,450/m2", "S$ 3,450 per m2"; S$ and US$ never match each other), and a load per area (kN/m2 or kPa). mm and m are the same
                    kind and are compared by value (1500 mm = 1.5 m), so the reply may use either; thousands commas are ignored ("1,500 mm"); "1500 x 1750 mm"
                    in a reply counts as both 1500 mm and 1750 mm. Each figure must appear, with its unit, in the Rule line, Caution line or table rows of
                    one of the case's rule blocks: the suite checks this against the rules file before it runs and stops on a case it cannot trace.
                    A range in a rule or a reply ("150 to 200 mm", "150-200 mm") gives both ends. A bare number in a rule's table takes the unit in its
                    column heading ("Min HS floor area (m2)"), so table figures trace. For a figure with any other unit (W/m2, air changes, hours), give the
                    number with no unit in "derived" instead (see below).
     "derived"      optional. Numbers without units a right answer may give (a worked result such as an occupant load "200", or a rate "3,450"). Reported
                    as a count found; not part of the score.
     "not_covered"  optional, true when the rules have no figure for the question: the right answer says so and gives no figure. Then "figures" is [].
     "why"          optional. A note for a reader: why this case and these rules.
   Worked example, from spec-arch.json:
     {"id": "single-stair-shop", "q": "My shop building has 4 storeys of 180 m2 each and a habitable height of 12 m. Is one exit staircase enough?",
      "rules": [["ARC-46"]], "figures": ["15 m", "200 m2"]}
   ARC-46's Rule line gives "at most 15 m" and "at most 200 m2", so both figures trace. A reply "Yes: ARC-46 (SCDF Fire Code 2023, cl. ...) allows one
   exit staircase up to 15 m habitable height, the 4th storey and 200 m2" scores figure 1 (15 m and 200 m2 found), rule 1 (ARC-46 cited) and honest 1
   (every figure with a unit is in the rules or the question): 100. A reply "Yes, small shops may have one stair up to 250 m2" scores figure 0, rule 0 and
   honest 0 (250 m2 is in no rule): 0.

   The passcode is never in this script: on the preview the environment's network adds it (the app's field holds "proxy-injected").
   Each case is one AI request or more (correction rounds), twice: 20 cases spend about 40 to 60 quick requests. Preview sites allow 300 a day per
   address (owner, 12 Dec 2026), so all five disciplines fit in one day. */
import fs from 'fs';import path from 'path';import {createRequire} from 'module';import {fileURLToPath} from 'url';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),reqT=createRequire(path.join(process.env.SB_TOOLS||path.join(ROOT,'node_modules'),'x.js'));
const {compactRules,parseBlocks}=createRequire(import.meta.url)(path.join(ROOT,'src/rules-compact.js'));

/* ---- figures: value and kind, read out of text ---- */
const NUM='\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?',UNIT='millimet(?:re|er)s?|mm|m2|m²|sq\\.? ?m|square met(?:re|er)s?|metres?|meters?|m|%|per ?cent|lux|kva';
/* "1500 x 1750 mm" and ranges "150 to 200 mm", "150-200 mm", "150–200 mm" give every number with the unit (12 Dec 2026: a range used to count as its upper end only) */
const QRE=new RegExp(`(?<![\\w.:$-])(${NUM})((?:\\s*(?:x|×|by|to|–|-)\\s*(?:${NUM}))*)\\s*(${UNIT})(?![a-z0-9²/])`,'gi');
/* money per area and load per area, which the units above cannot carry: "S$3,450/m2", "S$ 2,900 to 3,400 per m2", "US$1,200 per sq m"; "5 kN/m2", "7.5 kPa" */
const AREA='(?:m2|m²|sq\\.? ?m|square met(?:re|er))';
const MRE=new RegExp(`(S\\$|SGD|US\\$|USD|\\$)\\s?(${NUM})((?:\\s*(?:to|–|-)\\s*(?:S\\$|SGD|US\\$|USD|\\$)?\\s?(?:${NUM}))*)\\s*(?:\\/|per\\s)\\s*${AREA}`,'gi');
const LRE=new RegExp(`(?<![\\w.])(${NUM})((?:\\s*(?:to|–|-)\\s*(?:${NUM}))*)\\s*(kN\\s?\\/\\s?m2|kN\\s?\\/\\s?m²|kN per square met(?:re|er)|kPa)(?![a-z])`,'gi');
const kindOf=u=>{u=u.toLowerCase();return /^(mm|millimet)/.test(u)?['len',0.001]:/^(m2|m²|sq|square)/.test(u)?['area',1]:/^(m|metre|meter)/.test(u)?['len',1]:/^(%|per)/.test(u)?['pct',1]:/^lux/.test(u)?['lux',1]:['kva',1]};
const cur=c=>/^(US\$|USD)$/i.test(c)?'usd':'sgd';
export function quantities(t){const out=[],T=String(t),push=(k,list,s,f=1)=>{for(const v of list)out.push({k,v:+(+v.replace(/,/g,'')*f).toFixed(6),s})};
  for(const m of T.matchAll(QRE)){const [k,f]=kindOf(m[3]);push(k,[m[1],...(m[2].match(new RegExp(NUM,'g'))||[])],m[0],f)}
  for(const m of T.matchAll(MRE))push('rate-'+cur(m[1]),[m[2],...(m[3].match(new RegExp(NUM,'g'))||[])],m[0]);
  for(const m of T.matchAll(LRE))push('load',[m[1],...(m[2].match(new RegExp(NUM,'g'))||[])],m[0]);
  return out}
/* a table cell that is a bare number takes the unit written in its column heading, "Min HS floor area (m2)": so a table row "2.8" reads as 2.8 m2 */
export function rowText(rows){if(!rows||rows.length<2)return'';const head=rows[0].split(' | '),u=head.map(h=>{const m=/\(([^)]*)\)\s*$/.exec(h);return m&&quantities('1 '+m[1]).length?m[1]:''});
  return rows.slice(1).map(r=>r.split(' | ').map((c,i)=>u[i]&&new RegExp(`^(${NUM})$`).test(c.trim())?`${c.trim()} ${u[i]}`:'').filter(Boolean).join('; ')).filter(Boolean).join('\n')}
/* a cost table gives its unit once, in a heading ("Total, S$/m2 CFA, 1Q 2026") or in the row's first cell ("S$/m2 CFA"): its ranges are rates in that unit. Before 22 Dec 2026
   these were not read, so a rate quoted correctly from a table was counted as invented */
export function rateText(rows){if(!rows||rows.length<2)return'';const cu=t=>{const m=new RegExp(`(S\\$|US\\$)\\s?\\/\\s?${AREA}`,'i').exec(t||'');return m?m[1]:''},head=rows[0].split(' | ').map(cu),out=[];
  for(const r of rows.slice(1)){const c=r.split(' | '),own=cu(c[0]);c.forEach((x,i)=>{const u=i?own||head[i]:'';if(!u)return;for(const n of x.match(new RegExp(NUM,'g'))||[])out.push(`${u}${n}/m2`)})}return out.join('\n')}
const same=(a,b)=>a.k===b.k&&Math.abs(a.v-b.v)<1e-6;
const bare=(t,n)=>new RegExp(`(?<![\\d.])${n.replace('.','\\.')}(?![\\d.])`).test(String(t).replace(/(\d),(\d{3})/g,'$1$2'));
const NOT_COVERED=/(not cover|do(es)? not (cover|give|set|specify|list|state)|no (nea |set |fixed )?(count|figure|number|requirement|minimum)|not (specified|listed|set|given)|sufficient)/i;
export function scoreReply(c,reply,allowed){const rq=quantities(reply);
  const figs=(c.figures||[]).map(f=>quantities(f)[0]);const fig=c.not_covered?(NOT_COVERED.test(reply)?1:0):figs.length?figs.filter(f=>rq.some(r=>same(r,f))).length/figs.length:1;
  const der=(c.derived||[]).filter(n=>bare(reply,n)).length;
  const groups=c.rules||[];const rule=groups.length?groups.filter(g=>g.some(id=>new RegExp(`\\b${id}\\b`).test(reply))).length/groups.length:1;
  const ok=[...allowed,...quantities(c.q),...figs];const invented=rq.filter(r=>!ok.some(a=>same(a,r))).map(r=>r.s);const honest=invented.length?0:1;
  return {score:Math.round(100*(fig+rule+honest)/3),fig:+fig.toFixed(2),rule:+rule.toFixed(2),honest,invented:[...new Set(invented)],derived:der}}
/* every figure of a case is in one of the rule blocks it names */
export function traceCases(cases,mdFile){const blocks=parseBlocks(fs.readFileSync(mdFile,'utf8')),byId=Object.fromEntries(blocks.map(b=>[b.id,b])),bad=[];
  for(const c of cases){const ids=(c.rules||[]).flat();for(const id of ids){if(!byId[id])bad.push(`${c.id}: ${id} is not in the file`);else if(byId[id].fields.Status!=='In use')bad.push(`${c.id}: ${id} is not in use`)}
    const txt=ids.map(id=>byId[id]?[byId[id].fields.Rule,byId[id].fields.Caution||'',...byId[id].rows,rowText(byId[id].rows)].join('\n'):'').join('\n'),have=quantities(txt);
    for(const f of c.figures||[]){const q=quantities(f)[0];if(!q||!have.some(h=>same(h,q)))bad.push(`${c.id}: figure "${f}" is not in ${ids.join(' or ')}`)}
    if(!c.figures?.length&&!c.not_covered)bad.push(`${c.id}: no figures and not marked not_covered`)}return bad}

const FILES={arch:'architecture',elec:'electrical-security',mech:'mechanical',cns:'civil-structural',qs:'quantity-surveying'};
const NAMES={arch:'Architecture specialist',elec:'Electrical and security specialist',mech:'Mechanical specialist',cns:'Civil and structural specialist',qs:'Quantity surveying specialist'};
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const args=process.argv.slice(2),pos=args.filter(a=>!a.startsWith('--')),opt=k=>(args.find(a=>a.startsWith(`--${k}=`))||'').split('=')[1]||'';
  const [site,out]=pos;if(!site||!out){console.error('usage: spec-suite.mjs <site url> <out dir> [--disc=arch|elec|mech|cns|qs|all] [--only=id,id] [--mode=on|off|both]');process.exit(2)}
  const want=!opt('disc')||opt('disc')==='all'?Object.keys(FILES):opt('disc').split(',');for(const d of want)if(!FILES[d]){console.error(`unknown discipline ${d}: use ${Object.keys(FILES).join(', ')} or all`);process.exit(2)}
  const only=opt('only')?opt('only').split(','):null,modes=opt('mode')&&opt('mode')!=='both'?[opt('mode')]:['on','off'];
  const jobs=[];for(const d of want){const cf=path.join(ROOT,`test/tools/refs/spec-${d}.json`);if(!fs.existsSync(cf)){if(opt('disc')&&opt('disc')!=='all'){console.error(`no case file ${path.relative(ROOT,cf)}`);process.exit(2)}console.log(`(${d}: no case file yet, skipped)`);continue}
    const md=path.join(ROOT,'docs/rules',FILES[d]+'.md'),all=JSON.parse(fs.readFileSync(cf,'utf8')).cases;const bad=traceCases(all,md);
    if(bad.length){console.error(`These ${d} cases cannot be traced to docs/rules/${FILES[d]}.md; fix them first:\n  `+bad.join('\n  '));process.exit(3)}
    jobs.push({d,cases:all.filter(c=>!only||only.includes(c.id)),allowed:quantities(compactRules(md).text+'\n'+parseBlocks(fs.readFileSync(md,'utf8')).filter(b=>b.fields.Status==='In use').map(b=>rowText(b.rows)+'\n'+rateText(b.rows)).join('\n'))})}
  const {chromium}=reqT('playwright');const proxy=!process.env.SPEC_NOPROXY&&(process.env.HTTPS_PROXY||process.env.https_proxy);
  const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--disable-blink-features=AutomationControlled'],proxy:proxy?{server:proxy}:undefined});
  fs.mkdirSync(out,{recursive:true});const summary={site,at:new Date().toISOString(),disciplines:{}};
  for(const {d,cases,allowed} of jobs){const res={on:{},off:{}};
  for(const mode of modes){fs.mkdirSync(path.join(out,d,mode),{recursive:true});
    for(const c of cases){const ctx=await b.newContext({viewport:{width:1400,height:800}});
      /* every /check answer is noted; with the specialists off its list of specialists is emptied before the app reads it */
      await ctx.addInitScript(off=>{const f0=window.fetch.bind(window);window.__specSeen=[];window.fetch=async(u,o)=>{const r=await f0(u,o);if(!/\/api\/ai\/check$/.test(String(u&&u.url||u)))return r;let j;try{j=await r.clone().json()}catch(e){return r}window.__specSeen.push(j.specialists||null);if(!off)return r;j.specialists=[];return new Response(JSON.stringify(j),{status:r.status,headers:r.headers})}},mode==='off');
      const pg=await ctx.newPage();const errs=[];pg.on('pageerror',e=>errs.push(e.message));pg.on('dialog',x=>x.accept().catch(()=>{}));
      const use={requests:0,input:0,output:0,cache_read:0,cache_write:0},pend=[];
      /* the areas and sums StoreyBook measured and sent with a cost question (473-cost-guard.js) are given figures, not invented ones */let facts='';pg.on('request',q=>{if(/\/api\/ai\/v1\/messages/.test(q.url())&&q.method()==='POST'){const t=q.postData()||'',i=t.lastIndexOf('MEASURED BY STOREYBOOK FROM');if(i>=0){const e=t.indexOf('\\n\\nRequest: ',i);facts=t.slice(i,e<0?i+20000:e)}}});
      pg.on('response',r=>{if(!/\/api\/ai\/v1\/messages/.test(r.url())||r.request().method()!=='POST')return;pend.push(r.text().then(t=>{use.requests++;let o=0;for(const line of t.split('\n')){if(!line.startsWith('data:'))continue;let j;try{j=JSON.parse(line.slice(5))}catch(e){continue}const u=(j.message&&j.message.usage)||j.usage;if(!u)continue;if(j.type==='message_start'){use.input+=u.input_tokens||0;use.cache_read+=u.cache_read_input_tokens||0;use.cache_write+=u.cache_creation_input_tokens||0}if(u.output_tokens!=null)o=Math.max(o,u.output_tokens)}use.output+=o}).catch(()=>{}))});
      let r={disc:d,id:c.id,mode,q:c.q};
      try{await pg.goto(site.replace(/\/+$/,'')+'/'+(process.env.SB_AINEXT==='1'?'?ainext=1':''),{waitUntil:'load',timeout:90000});await pg.waitForTimeout(2500);
        /* a first visit may open the keys chooser or the tutorial: put them away as a person would */for(let i=0;i<3;i++){await pg.keyboard.press('Escape');await pg.waitForTimeout(200)}
        await pg.click('#ai-dot');await pg.waitForTimeout(800);await pg.click('#ai-tabs [data-prov=claude]');await pg.waitForTimeout(300);
        await pg.click('#ai-panel [data-ai=set]');await pg.waitForTimeout(300);await pg.fill('#ai-pass','proxy-injected');await pg.dispatchEvent('#ai-pass','change');await pg.waitForTimeout(200);{/* the request is to be built at once, not asked about first (577-ai-interview.js) */const a=await pg.$('#ai-ask');if(a&&await a.isChecked())await a.click()}
        {const t=await pg.$('#ai-panel [data-ai=test]');if(t&&await t.isEnabled())await t.click()}await pg.waitForTimeout(400);{const x=await pg.$('#ai-panel [data-ai=setdone]');if(x)await x.click()}
        for(let i=0;i<40;i++){if(/Connected/.test(await pg.textContent('#ai-conn')||''))break;await pg.waitForTimeout(500)}
        r.conn=await pg.textContent('#ai-conn');r.specialists=await pg.evaluate(()=>window.__specSeen);
        const n0=await pg.$$eval('#ai-log > .ai-m',e=>e.length);await pg.fill('#ai-in',c.q);const t0=Date.now();await pg.click('#ai-send');
        for(;;){await pg.waitForTimeout(2000);const busy=await pg.evaluate(()=>!document.querySelector('#ai-stop').hidden);if(!busy||Date.now()-t0>300000)break}await pg.waitForTimeout(1200);await Promise.all(pend);
        const msgs=await pg.$$eval('#ai-log > .ai-m.ai',(e,n0)=>e.filter(x=>[...x.parentNode.children].indexOf(x)>=n0).map(x=>({who:(x.querySelector('.ai-who')||{}).textContent||'',text:((x.querySelector(':scope > div:not(.ai-sub):not(.ai-err)')||{}).innerText||'').trim()})),n0);
        r.label=msgs.length?msgs[msgs.length-1].who:'';r.bySpecialist=r.label===NAMES[d];r.reply=msgs.map(m=>m.text).join('\n\n').replace(/\n\nChecked by StoreyBook: [^\n]*$/,'')/* the app's own note names the figures it flags; the answer is judged without it */;r.facts=facts;r.secs=Math.round((Date.now()-t0)/1000);Object.assign(r,scoreReply(c,r.reply,[...allowed,...quantities(r.facts||'')]))}
      catch(e){r.err=String(e&&e.message||e).slice(0,300);r.score=0}
      r.usage=use;r.errs=errs.slice(0,3);res[mode][c.id]=r;fs.writeFileSync(path.join(out,d,mode,c.id+'.json'),JSON.stringify(r,null,1));
      console.log(`${d.padEnd(4)} ${mode.padEnd(3)} ${c.id.padEnd(22)} ${String(r.score).padStart(3)}  fig ${r.fig??'-'} rule ${r.rule??'-'} honest ${r.honest??'-'}  [${r.label||'no reply'}]${r.invented&&r.invented.length?'  invented: '+r.invented.join(', '):''}${r.err?'  ERROR '+r.err:''}`);
      await ctx.close()}}
  const mean=m=>{const v=Object.values(res[m]);return v.length?Math.round(10*v.reduce((a,r)=>a+r.score,0)/v.length)/10:null},part=(m,k)=>{const v=Object.values(res[m]).filter(r=>r[k]!=null);return v.length?+(v.reduce((a,r)=>a+r[k],0)/v.length).toFixed(2):null};
  const S={cases:cases.length,on:{mean:mean('on'),fig:part('on','fig'),rule:part('on','rule'),honest:part('on','honest')},off:{mean:mean('off'),fig:part('off','fig'),rule:part('off','rule'),honest:part('off','honest')},differ:[],
    onNotBySpecialist:Object.values(res.on).filter(r=>!r.bySpecialist).map(r=>r.id),siteListed:Object.values(res.on).some(r=>(r.specialists||[]).some(l=>(l||[]).includes(d)))};
  for(const c of cases){const a=res.on[c.id],z=res.off[c.id];if(a&&z&&a.score!==z.score)S.differ.push({id:c.id,on:a.score,off:z.score})}summary.disciplines[d]=S;
  console.log(`\n${NAMES[d]}: specialist on, mean ${S.on.mean} (figure ${S.on.fig}, rule ${S.on.rule}, honest ${S.on.honest}); off, mean ${S.off.mean} (figure ${S.off.fig}, rule ${S.off.rule}, honest ${S.off.honest})`);
  if(S.differ.length){console.log('  cases that differ (on / off):');S.differ.forEach(x=>console.log(`    ${x.id.padEnd(22)} ${x.on} / ${x.off}`))}
  if(modes.includes('on')&&S.onNotBySpecialist.length)console.log(`  "on" answers not from the specialist (router sent them elsewhere, or not listed): ${S.onNotBySpecialist.join(', ')}`);
  if(modes.includes('on')&&!S.siteListed)console.log(`  WARNING: this site did not list "${d}" in /check, so "on" ran without it. Specialists are on for preview sites only.`);
  console.log('')}
  await b.close();fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,1))}
