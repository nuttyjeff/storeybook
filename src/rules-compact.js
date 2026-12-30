/* Discipline rules for the in-app specialists, read from docs/rules/<discipline>.md at build time (the only way rule text reaches the app: never hand-copied).
   compactRules(file) returns {text, ids, notRead, bytes}: every block whose Status is "In use", as
     ID · title
     Rule: ...            (the rule's own words, figures unchanged)
     Source: ...          (document and clause; the web links are left out)
     Caution: ...         (where the block has one)
     Owner note: ...      (where the owner wrote one; it outranks the source reading)
     a | b | c            (the rows of a table that follows the block, header row kept, the |---| line dropped)
   followed by the file's "Gaps" list, so the specialist can say plainly what the rules do not cover.
   It throws when the layout is broken: test/tools/rules-check.mjs (the same check the owners run after editing) must pass on the file, and every block in use
   must have its Rule, Source and Status lines. Labels and layout: docs/rules/README.md. */
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
function parseBlocks(text){const out=[];let sec='',cur=null;for(const line of text.split('\n')){let m;
  if((m=/^## (.+)$/.exec(line))){sec=m[1].trim();cur=null}else if(/^### /.test(line))cur=null;
  else if((m=/^#### (\S+) · (.+)$/.exec(line))){cur={id:m[1],title:m[2].trim(),section:sec,fields:{},rows:[]};out.push(cur)}
  else if(cur&&(m=/^- \*\*([^:*]+):\*\*\s?(.*)$/.exec(line)))cur.fields[m[1]]=m[2].trim();
  else if(cur&&/^\|.*\|\s*$/.test(line)){if(!/^\|[\s:|-]+\|\s*$/.test(line))cur.rows.push(line.trim().replace(/^\|\s*|\s*\|$/g,'').split(/\s*\|\s*/).join(' | '))}}
  return out}
/* the source without its web links: every document, clause and date is kept; only the addresses go */
const srcOnly=s=>s.replace(/(?:https?:\/\/|www\.)[^\s;]*/g,'').replace(/\s*·\s*(?=;|·|$)/g,'').replace(/^\s*;\s*/,'').replace(/\s+;/g,';').replace(/\s{2,}/g,' ').trim();
function compactRules(file){const text=fs.readFileSync(file,'utf8');
  /* the owners' own layout check: a broken file stops the build */
  try{execFileSync(process.execPath,[path.join(__dirname,'..','test','tools','rules-check.mjs'),file],{stdio:'pipe'})}
  catch(e){throw new Error(`${path.basename(file)}: the rule layout is broken, so the build stops. node test/tools/rules-check.mjs says:\n${String(e.stdout||e.message)}`)}
  const blocks=parseBlocks(text),use=blocks.filter(b=>b.fields.Status==='In use'),notRead=blocks.filter(b=>b.fields.Status!=='In use').map(b=>b.id);
  if(!use.length)throw new Error(`${path.basename(file)}: no rule is in use`);
  for(const b of use){for(const k of ['Rule','Source'])if(!b.fields[k])throw new Error(`${path.basename(file)}: ${b.id} is in use but its ${k} line is empty`);if(b.section!=='Rules')throw new Error(`${path.basename(file)}: ${b.id} is in use but sits under "${b.section}"`)}
  const out=use.map(b=>{const f=b.fields,L=[`${b.id} · ${b.title}`,`Rule: ${f.Rule}`,`Source: ${srcOnly(f.Source)}`];
    if(f.Caution)L.push(`Caution: ${f.Caution}`);if(f['Owner note'])L.push(`Owner note (outranks the source reading): ${f['Owner note']}`);return L.concat(b.rows).join('\n')});
  const gm=/^## Gaps\s*\n([\s\S]*?)(?=^## )/m.exec(text),gaps=gm?gm[1].split('\n').filter(l=>/^- /.test(l)).map(l=>l.trim()):[];
  const all=out.join('\n\n')+(gaps.length?'\n\nNOT COVERED (no rule was sourced for these: say so and give no figure):\n'+gaps.join('\n'):'');
  return {text:all,ids:use.map(b=>b.id),notRead,bytes:Buffer.byteLength(all)}}
/* docs/rules/services.md is laid out like a rule file but keeps its approval in the Status line ("In use (approved by the owner 20 Dec 2026 ...)" or "Not used (...)") and has no
   Gaps, Library items or edit note, so the owners' layout check does not fit it. Its blocks whose Status starts "In use" are taken the same way, for the AI design team (476) */
function compactServices(file){const use=parseBlocks(fs.readFileSync(file,'utf8')).filter(b=>b.section==='Rules'),on=b=>/^In use\b/.test(b.fields.Status||'');
  if(!use.some(on))throw new Error('services.md: no rule is in use');for(const b of use)if(!b.fields.Rule||!/^(In use|Not used|Not read)\b/.test(b.fields.Status||''))throw new Error(`services.md: ${b.id} needs a Rule line and a Status of In use, Not used or Not read`);
  const text=use.filter(on).map(b=>[`${b.id} · ${b.title}`,`Rule: ${b.fields.Rule}`,`Source: ${srcOnly(b.fields.Source||'')}`].concat(b.fields.Caution?[`Caution: ${b.fields.Caution}`]:[],b.fields['Owner note']?[`Owner note (outranks the source reading): ${b.fields['Owner note']}`]:[],b.rows).join('\n')).join('\n\n');
  return{text,ids:use.filter(on).map(b=>b.id),notRead:use.filter(b=>!on(b)).map(b=>b.id),bytes:Buffer.byteLength(text)}}
/* Homes rules (docs/rules/homes.md, HOM-..) and the "Homes" lines in the other files are for flats and condominiums only (owner, 26 Dec 2026). A plan can say that it is homes since 26 Dec 2026
   (468-homes-a-model.js); the page asks for them once, as @rules:homes, and gives them to an AI only for such a plan (468-homes-d-rules.js). Every other text stays without them: compactRules leaves
   the Homes lines out, and noHomes stops the build when a HOM number turns up in the rules of another file, what a rule is for, or a lesson for a linked AI.
   homesRules(root) is that text: {text, ids, notRead, lines: [{id, title, say}]} */
function homesRules(root){const d=path.join(root,'docs','rules'),h=compactRules(path.join(d,'homes.md')),lines=fs.readdirSync(d).filter(f=>f.endsWith('.md')&&f!=='README.md'&&f!=='homes.md').flatMap(f=>parseBlocks(fs.readFileSync(path.join(d,f),'utf8'))).filter(b=>/^In use\b/.test(b.fields.Status||'')&&b.fields.Homes).map(b=>({id:b.id,title:b.title,say:b.fields.Homes}));
  const text=h.text+'\n\nWHAT CHANGES FOR HOMES IN THE OTHER RULES\n'+lines.map(l=>`${l.id} · ${l.title}: ${srcOnly(l.say)}`).join('\n');return{...h,text,lines,bytes:Buffer.byteLength(text)}}
const noHomes=(t,where)=>{const m=/\bHOM-N?\d\d\b/.exec(t);if(m)throw new Error(`${m[0]} is a rule for homes only and reached ${where}, which every building is given`);return t};
/* build.js: each placeholder in the app's source (the comment @rules:<discipline> directly followed by an empty string) becomes the compact rules of docs/rules/<discipline>.md, as a string literal.
   The comment @rules-scored:<discipline> becomes the text in docs/rules/scored/<discipline>.txt while that differs from the rules in use, else null: the specialist in the
   chat keeps the text it was last scored on (575), and a page opened for scoring (?ainext=1) gives it the new one. The app itself and the design team always follow the
   .md. Once scored, delete the .txt file.
   With file(discipline, text) given (the web build), the text goes to a file of its own and the placeholder becomes {src: <its path>, bytes}, which the app fetches when first needed */
/* for the AI Connector's guide (583): the lines of docs/ai-lessons.md written for a connected AI and marked in use, and the date of the newest entry in the rule files' change logs */
function connectedLessons(root){const f=path.join(root,'docs','ai-lessons.md');return fs.existsSync(f)?[...fs.readFileSync(f,'utf8').matchAll(/^- For a connected AI \(in use in the trial\): (.+)$/gm)].map(m=>m[1].trim()):[]}
function rulesDate(root){const M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],d=path.join(root,'docs','rules');let best=0,say='';for(const f of fs.readdirSync(d).filter(f=>f.endsWith('.md')&&f!=='README.md'&&f!=='homes.md')){const t=fs.readFileSync(path.join(d,f),'utf8').split('## Change log')[1]||'';for(const m of t.matchAll(/^- (\d{1,2}) (\w{3}) (\d{4})(?!\s*[·:] Homes only)/gm)){const v=+m[3]*400+M.indexOf(m[2])*31+ +m[1];if(v>best){best=v;say=`${m[1]} ${m[2]} ${m[3]}`}}}return say}
/* for StoreyBook-rules.md (541): what each rule in use is for, its Applies to line, which the compact text leaves out. Not the cost ones */
function rulesFor(root){const o={};for(const d of ['architecture','civil-structural','mechanical','electrical-security','services'])for(const b of parseBlocks(fs.readFileSync(path.join(root,'docs','rules',d+'.md'),'utf8')))if(/^In use\b/.test(b.fields.Status||'')&&b.fields['Applies to'])o[b.id]=b.fields['Applies to'];return o}
/* STARTING VALUES, kept apart from the rules: docs/starting-values/toilets-and-showers.md, the owner's to edit by hand. The comment @starts:toilets directly followed by null becomes its tables and short
   sources: {sleep, wc, men, dine, basin, mom, men100, src: {SAN-01: ...}}. A table that cannot be read stops the build and says which. test/tools/toilets-suite.mjs reads the same */
function startsToilets(root){const f='docs/starting-values/toilets-and-showers.md',B=new Map(parseBlocks(fs.readFileSync(path.join(root,f),'utf8')).map(b=>[b.id,b])),bad=(id,t)=>{throw new Error(`${f}: ${id}: ${t}`)};
  const T=(id,cols,o={})=>{const b=B.get(id);if(!b)bad(id,'the block is missing');for(const k of['Figure','Source','Short source'])if(!b.fields[k])bad(id,`its ${k} line is empty`);const R=b.rows.slice(1).map(r=>{const c=r.split(' | ');if(c.length!==cols+1)bad(id,`"${r}" has ${c.length} columns, not ${cols+1}`);const v=c.slice(1).map(x=>{const n=+x.replace(/,/g,'');if(!/^[\d,]+$/.test(x)||!Number.isInteger(n))bad(id,`"${x}" in the row "${r}" is no whole number`);return n});return[c[0].trim(),...v]});if(!R.length)bad(id,'its table is empty');
    if(!o.steps)return R;const more=R.pop(),m=/^Each ([\d,]+) more/i.exec(more[0]);if(!m)bad(id,'its last row has to start with "Each", a number and "more"');const up=R.map(r=>{const n=+r[0].replace(/,/g,'');if(!(n>0))bad(id,`"${r[0]}" is no number`);return[n,...r.slice(1)]});up.forEach((r,i)=>{if(i&&r[0]<=up[i-1][0])bad(id,`the row ${r[0]} is not larger than the one above it`)});const each=+m[1].replace(/,/g,'');if(!(each>0))bad(id,'"Each 0 more" has no meaning');return{up,each,more:more.slice(1)}},
    row=(id,R,re,name)=>{const r=R.find(q=>re.test(q[0]));if(!r)bad(id,`there is no row for ${name}`);return r.slice(1)},pos=(id,v)=>{if(!(v>0))bad(id,'a number of people for one has to be more than 0');return v};
  const s=T('SAN-01',1),k=T('SAN-06',2),out={sleep:{wc:pos('SAN-01',row('SAN-01',s,/^WC/,'the WC')[0]),sh:pos('SAN-01',row('SAN-01',s,/^Shower/,'the shower')[0]),wb:pos('SAN-01',row('SAN-01',s,/^Basin/,'the basin')[0]),ur:pos('SAN-01',row('SAN-01',s,/^Urinal/,'the urinal')[0])},wc:T('SAN-02',2,{steps:1}),men:T('SAN-03',2,{steps:1}),dine:T('SAN-04',5,{steps:1}),basin:pos('SAN-05',T('SAN-05',1)[0][1]),mom:{now:row('SAN-06',k,/^New/,'a new dormitory'),old:row('SAN-06',k,/^Older/,'an older dormitory')},men100:T('SAN-07',1)[0][1],src:{}};
  if(!(out.mom.now[0]>0&&out.mom.old[0]>0))bad('SAN-06','a number of people for one has to be more than 0');if(out.men100>100)bad('SAN-07','more than 100 of 100');B.forEach((b,id)=>{if(b.fields['Short source'])out.src[id]=b.fields['Short source']});return out}
function injectRules(src,root,log,file){src=src.replace(/\/\*@starts:toilets\*\/null/g,()=>JSON.stringify(startsToilets(root)));const HP=(src.match(/@rules(?:-scored)?:homes\b/g)||[]).length;if(HP>1||/@rules-scored:homes\b/.test(src))throw new Error('the homes rules are asked for once, in 468-homes-d-rules.js, which gives them to homes only (docs/rules/README.md)');const done={};src=src.replace(/\/\*@rules-for\*\/\{\}/g,()=>noHomes(JSON.stringify(rulesFor(root)),'what each rule is for')).replace(/\/\*@lessons:connected\*\/\[\]/g,()=>noHomes(JSON.stringify(connectedLessons(root)),'the lessons for a linked AI')).replace(/\/\*@rules-date\*\/''/g,()=>JSON.stringify(rulesDate(root)));let out=src.replace(/\/\*@rules:([a-z-]+)\*\/''/g,(_,d)=>{const f=path.join(root,'docs','rules',d+'.md');if(!fs.existsSync(f))throw new Error(`the app asks for the ${d} rules, but docs/rules/${d}.md is missing`);const r=done[d]||(done[d]=d==='homes'?homesRules(root):d==='services'?compactServices(f):compactRules(f));if(d!=='homes')noHomes(r.text,`the ${d} rules`);return file?JSON.stringify({src:r.src||(r.src=file(d,r.text)),bytes:r.bytes}):JSON.stringify(r.text)});
  out=out.replace(/\/\*@rules-scored:([a-z-]+)\*\/''/g,(_,d)=>{const sf=path.join(root,'docs','rules','scored',d+'.txt');if(!fs.existsSync(sf))return'null';const t=fs.readFileSync(sf,'utf8');if(!done[d]||t===done[d].text)return'null';done[d].old=1;noHomes(t,`the ${d} rules last scored`);return file?JSON.stringify({src:file(d,t),bytes:Buffer.byteLength(t)}):JSON.stringify(t)});
  for(const d in done)(log||console.log)(`  rules: ${d}.md, ${done[d].ids.length} in use (${done[d].notRead.length} not read, left out), ${(done[d].bytes/1024).toFixed(1)} KB${file?' in '+done[d].src:' into the app'}${done[d].old?'. HELD: the AI keeps the text last scored (docs/rules/scored) until the new one is scored':''}`);return out}
/* the lifts' starting values go in first (src/starts-lifts.js) */
{const f=injectRules,{startsLifts}=require('./starts-lifts.js');injectRules=function(src,root,...a){return f(src.replace(/\/\*@starts:lifts\*\/null/g,()=>JSON.stringify(startsLifts(root,parseBlocks))),root,...a)}}
module.exports={startsToilets,homesRules,rulesFor,connectedLessons,rulesDate,compactRules,compactServices,parseBlocks,injectRules};
