/* Check that the discipline rule files keep the layout the app and their owners rely on (docs/rules/<discipline>.md; layout in docs/rules/README.md).
     node test/tools/rules-check.mjs [file ...]        with no files: every docs/rules/*.md except README.md
   Homes is a line that says what flats and condominiums need instead: the build never gives it to another building (src/rules-compact.js). homes.md may also have a block with Status "Not used":
   read, and held back by its owner. It stands under "Not read" and is counted there.
   Prints one line per file and every fault found; exit code 1 if any file has a fault. Reads only; changes nothing. */
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../docs/rules');
const files=process.argv.slice(2).length?process.argv.slice(2):fs.readdirSync(root).filter(f=>f.endsWith('.md')&&f!=='README.md').map(f=>path.join(root,f));
const NEED=['Rule','Applies to','Source','Checked','Status','App check','Owner note'],ALLOW=new Set([...NEED,'Quote','Caution','Homes']),SECTIONS=['How to edit this file','Summary','Rules','Not read','Questions to ask the user','Library items','Gaps','Sources read','Change log'];
export function parseRules(text){const out=[];let sec='',topic='',cur=null;for(const line of text.split('\n')){let m;if((m=/^## (.+)$/.exec(line))){sec=m[1].trim();topic='';cur=null}else if((m=/^### (.+)$/.exec(line))){topic=m[1].trim();cur=null}else if((m=/^#### (\S+) · (.+)$/.exec(line))){cur={id:m[1],title:m[2].trim(),section:sec,topic,fields:{}};out.push(cur)}else if(cur&&(m=/^- \*\*([^:*]+):\*\*\s?(.*)$/.exec(line)))cur.fields[m[1]]=m[2].trim()}return out}
let bad=0;const total={use:0,not:0};
for(const f of files){const t=fs.readFileSync(f,'utf8'),rules=parseRules(t),faults=[],seen=new Set();
  const secs=[...t.matchAll(/^## (.+)$/gm)].map(m=>m[1].trim());SECTIONS.forEach(s=>{if(!secs.includes(s))faults.push(`section "${s}" is missing`)});
  if(!/^# .+ rules$/m.test(t))faults.push('the title line "# <Discipline> rules" is missing');
  for(const r of rules){if(seen.has(r.id))faults.push(`${r.id} appears twice`);seen.add(r.id);
    NEED.forEach(k=>{if(!(k in r.fields))faults.push(`${r.id}: no "${k}" line`)});Object.keys(r.fields).forEach(k=>{if(!ALLOW.has(k))faults.push(`${r.id}: unknown label "${k}"`)});
    const st=r.fields.Status;const off=st==='Not read'||(st==='Not used'&&/^HOM-/.test(r.id));if(st!=='In use'&&!off)faults.push(`${r.id}: Status must be "In use" or "Not read", found "${st}"`);if('Homes' in r.fields&&!/\bHOM-\d\d\b|https?:\/\//.test(r.fields.Homes))faults.push(`${r.id}: its Homes line names no HOM rule and no source`);
    if(st==='In use'){if(r.section!=='Rules')faults.push(`${r.id}: in use but under "${r.section}"`);if(!r.fields.Rule)faults.push(`${r.id}: empty Rule`);if(!/https?:\/\//.test(r.fields.Source||''))faults.push(`${r.id}: Source has no link`);if(!r.fields.Quote)faults.push(`${r.id}: in use but no Quote`);if(!/^Read at source/.test(r.fields.Checked||''))faults.push(`${r.id}: Checked does not start "Read at source"`)}
    if(off&&r.section!=='Not read')faults.push(`${r.id}: ${st.toLowerCase()} but under "${r.section}"`);
    if(r.section==='Rules'&&!r.topic)faults.push(`${r.id}: no topic heading above it`)}
  if(/—/.test(t))faults.push('contains an em dash');
  const use=rules.filter(r=>r.fields.Status==='In use').length,not=rules.filter(r=>r.fields.Status==='Not read'||r.fields.Status==='Not used').length;total.use+=use;total.not+=not;
  const m1=/\| Rules in use \| (\d+) \|/.exec(t),m2=/\| Not read \(not used\) \| (\d+) \|/.exec(t);if(!m1||+m1[1]!==use)faults.push(`Summary says ${m1?m1[1]:'nothing'} in use, the file has ${use}`);if(!m2||+m2[1]!==not)faults.push(`Summary says ${m2?m2[1]:'nothing'} not read, the file has ${not}`);
  console.log(`${faults.length?'FAULTS':'ok    '} ${path.basename(f)}: ${use} in use, ${not} not read, ${new Set(rules.filter(r=>r.section==='Rules').map(r=>r.topic)).size} topics`);faults.slice(0,25).forEach(x=>console.log('   - '+x));if(faults.length>25)console.log(`   … and ${faults.length-25} more`);if(faults.length)bad++}
console.log(`total: ${total.use} in use, ${total.not} not read`);process.exit(bad?1:0);
