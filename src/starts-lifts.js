/* STARTING VALUES for the number of lifts, kept apart from the rules: docs/starting-values/lifts.md, the owner's to edit by hand. The comment @starts:lifts directly followed by null in the app becomes its
   tables and short sources: {work:{per, storeys, least, from}, sleep:{...}, homes:{...}, group, small:{storeys, people, n}, src:{LFT-01: ...}}. A table that cannot be read stops the build and says which row. Used by
   src/rules-compact.js, so by build.js and test/tools/node-app.mjs alike; test/tools/lifts-suite.mjs checks it */
const fs=require('fs'),path=require('path');
const FILE='docs/starting-values/lifts.md';
function startsLifts(root,parse){const B=new Map(parse(fs.readFileSync(path.join(root,FILE),'utf8')).map(b=>[b.id,b])),src={},bad=(id,t)=>{throw new Error(`${FILE}: ${id}: ${t}`)};
  const T=(id,want)=>{const b=B.get(id);if(!b)bad(id,'the block is missing');for(const k of['Figure','Source','Short source'])if(!b.fields[k])bad(id,`its ${k} line is empty`);src[id]=b.fields['Short source'];
    return Object.fromEntries(want.map(([k,re,name])=>{const r=b.rows.slice(1).find(q=>re.test(q));if(!r)bad(id,`there is no row for ${name}`);const c=r.split(' | ')[1]||'',n=+c.replace(/,/g,'');if(!/^[\d,]+$/.test(c)||!Number.isInteger(n)||n<1)bad(id,`"${c}" in the row "${r}" is no whole number of 1 or more`);return[k,n]}))};
  const K=per=>[['per',per,'the people, beds or homes for one lift'],['storeys',/^Storeys for one lift/,'the storeys for one lift'],['least',/^At least/,'the least'],['from',/^That least holds/,'the storeys from which the least holds']];
  return{work:T('LFT-01',K(/^People for one lift/)),sleep:T('LFT-02',K(/^Beds for one lift/)),homes:T('LFT-03',K(/^Homes for one lift/)),group:T('LFT-04',[['n',/^Lifts in one group/,'the lifts in one group']]).n,small:T('LFT-05',[['storeys',/^Storeys, up to/,'the storeys of a small building'],['people',/^People, up to/,'the people of a small building'],['n',/^Lifts in such a building/,'the lifts of a small building']]),src}}
module.exports={startsLifts,LIFTS_FILE:FILE};
