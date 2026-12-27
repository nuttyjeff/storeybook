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
/* Homes rules (docs/rules/homes.md, HOM-..) and the "Homes" lines in the other files are for flats and condominiums only (owner, 26 Dec 2026). The app cannot yet be told that a building is homes, so
   nothing in it may ask for them: injectRules stops the build if a page asks for the homes rules or if a HOM number turns up in what it writes, and compactRules leaves the Homes lines out.
   homesRules(root) is what a homes design will be given once a plan can say that it is homes: {text, ids, notRead, lines: [{id, title, say}]}. Until then only test/tools/homes-rules.mjs calls it */
function homesRules(root){const d=path.join(root,'docs','rules'),h=compactRules(path.join(d,'homes.md')),lines=fs.readdirSync(d).filter(f=>f.endsWith('.md')&&f!=='README.md'&&f!=='homes.md').flatMap(f=>parseBlocks(fs.readFileSync(path.join(d,f),'utf8'))).filter(b=>/^In use\b/.test(b.fields.Status||'')&&b.fields.Homes).map(b=>({id:b.id,title:b.title,say:b.fields.Homes}));
  const text=h.text+'\n\nWHAT CHANGES FOR HOMES IN THE OTHER RULES\n'+lines.map(l=>`${l.id} · ${l.title}: ${srcOnly(l.say)}`).join('\n');return{...h,text,lines,bytes:Buffer.byteLength(text)}}
const noHomes=(t,where)=>{const m=/\bHOM-N?\d\d\b/.exec(t);if(m)throw new Error(`${m[0]} is a rule for homes only and reached ${where}: nothing in the app can say yet that a building is homes, so it would reach every building`);return t};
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
function injectRules(src,root,log,file){if(/@rules(?:-scored)?:homes\b/.test(src))throw new Error('the app asks for the homes rules, but nothing in it can say yet that a building is homes (docs/rules/README.md)');const done={};src=src.replace(/\/\*@rules-for\*\/\{\}/g,()=>JSON.stringify(rulesFor(root))).replace(/\/\*@lessons:connected\*\/\[\]/g,()=>JSON.stringify(connectedLessons(root))).replace(/\/\*@rules-date\*\/''/g,()=>JSON.stringify(rulesDate(root)));let out=src.replace(/\/\*@rules:([a-z-]+)\*\/''/g,(_,d)=>{const f=path.join(root,'docs','rules',d+'.md');if(!fs.existsSync(f))throw new Error(`the app asks for the ${d} rules, but docs/rules/${d}.md is missing`);const r=done[d]||(done[d]=d==='services'?compactServices(f):compactRules(f));noHomes(r.text,`the ${d} rules`);return file?JSON.stringify({src:r.src||(r.src=file(d,r.text)),bytes:r.bytes}):JSON.stringify(r.text)});
  out=out.replace(/\/\*@rules-scored:([a-z-]+)\*\/''/g,(_,d)=>{const sf=path.join(root,'docs','rules','scored',d+'.txt');if(!fs.existsSync(sf))return'null';const t=fs.readFileSync(sf,'utf8');if(!done[d]||t===done[d].text)return'null';done[d].old=1;noHomes(t,`the ${d} rules last scored`);return file?JSON.stringify({src:file(d,t),bytes:Buffer.byteLength(t)}):JSON.stringify(t)});
  for(const d in done)(log||console.log)(`  rules: ${d}.md, ${done[d].ids.length} in use (${done[d].notRead.length} not read, left out), ${(done[d].bytes/1024).toFixed(1)} KB${file?' in '+done[d].src:' into the app'}${done[d].old?'. HELD: the AI keeps the text last scored (docs/rules/scored) until the new one is scored':''}`);return noHomes(out,'the app')}
/* the lifts' starting values go in first (src/starts-lifts.js) */
{const f=injectRules,{startsLifts}=require('./starts-lifts.js');injectRules=function(src,root,...a){return f(src.replace(/\/\*@starts:lifts\*\/null/g,()=>JSON.stringify(startsLifts(root,parseBlocks))),root,...a)}}
module.exports={homesRules,rulesFor,connectedLessons,rulesDate,compactRules,compactServices,parseBlocks,injectRules};
