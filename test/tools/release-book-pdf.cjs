/* Release book to PDF (owner, 21 Dec 2026: keep an infographic release book; send it as a PDF).
   Usage: node test/tools/release-book-pdf.cjs <project folder of the canvas> <out.pdf> [Main.dc.html Page2.dc.html ...]
   The canvas is the Design artifact "StoreyBook release book"; its project/ folder holds canvas.json and one .dc.html per A4 page.
   This fills each page the way the canvas does (renderVals, {{holes}}, <sc-for>), lays the pages out at 794 x 1123 px and prints them. */
const fs=require('fs'),path=require('path');
const {chromium}=require(require.resolve('playwright',{paths:[process.cwd(),'/opt/node-tools/node_modules']}));
const [dir,out,...want]=process.argv.slice(2);
if(!dir||!out){console.error('usage: node release-book-pdf.cjs <project dir> <out.pdf> [pages...]');process.exit(1)}
const idx=JSON.parse(fs.readFileSync(path.join(dir,'canvas.json'),'utf8'));
const pages=(want.length?want:idx.order).map(f=>fs.readFileSync(path.join(dir,f),'utf8'));
const part=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+a.length);return i<0||j<0?'':s.slice(i+a.length,j)};
(async()=>{
  const b=await chromium.launch(),p=await b.newPage({viewport:{width:794,height:1123}});
  const heads=[],bodies=[],scripts=[];
  for(const s of pages){const helmet=part(s,'<helmet>','</helmet>');heads.push(helmet);
    let body=part(s,'<x-dc>','</x-dc>').replace(/<helmet>[\s\S]*?<\/helmet>/,'');bodies.push(body);
    const m=s.match(/data-props='([^']*)'>([\s\S]*?)<\/script>/);scripts.push({props:m?m[1]:'{}',code:m?m[2]:''})}
  const html=`<!doctype html><html><head><meta charset="utf-8">${[...new Set(heads)].join('\n')}<style>@page{size:794px 1123px;margin:0}html,body{margin:0}.pg{width:794px;height:1123px;overflow:hidden;page-break-after:always;break-after:page}</style></head><body>${bodies.map((x,i)=>`<template id="t${i}">${x}</template><div class="pg" id="p${i}"></div>`).join('')}</body></html>`;
  await p.setContent(html,{waitUntil:'networkidle'});
  await p.evaluate(scripts=>{
    class DCLogic{constructor(props){this.props=props;this.state={}}setState(){}forceUpdate(){}}
    const get=(path,sc)=>{path=path.trim();if(/^(true|false)$/.test(path))return path==='true';if(/^-?\d+(\.\d+)?$/.test(path))return +path;return path.split('.').reduce((o,k)=>o==null?o:o[k],sc)};
    const fill=(str,sc)=>str.replace(/\{\{([^}]+)\}\}/g,(_,k)=>{const v=get(k,sc);return v==null?'':String(v)});
    const walk=(node,sc)=>{for(const c of [...node.childNodes]){
      if(c.nodeType===3){c.nodeValue=fill(c.nodeValue,sc);continue}
      if(c.nodeType!==1)continue;
      if(c.tagName==='SC-FOR'){const list=get(c.getAttribute('list').replace(/[{}]/g,''),sc)||[],as=c.getAttribute('as')||'item';const frag=document.createDocumentFragment();
        list.forEach((it,i)=>{const w=document.createElement('div');w.innerHTML=c.innerHTML;walk(w,Object.assign({},sc,{[as]:it,$index:i}));while(w.firstChild)frag.appendChild(w.firstChild)});c.replaceWith(frag);continue}
      if(c.tagName==='SC-IF'){if(get(c.getAttribute('value').replace(/[{}]/g,''),sc)){walk(c,sc);c.replaceWith(...c.childNodes)}else c.remove();continue}
      for(const a of [...c.attributes])if(a.value.includes('{{'))c.setAttribute(a.name,fill(a.value,sc));walk(c,sc)}};
    scripts.forEach((s,i)=>{const props={};try{const d=JSON.parse(s.props);for(const k in d)if(d[k]&&'default'in d[k])props[k]=d[k].default}catch(e){}
      const C=new Function('DCLogic',s.code+';return Component')(DCLogic),vals=new C(props).renderVals();
      const host=document.getElementById('p'+i);host.innerHTML=document.getElementById('t'+i).innerHTML;walk(host,vals)})},scripts);
  await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500);
  const over=await p.evaluate(()=>[...document.querySelectorAll('.pg')].map((g,i)=>{const r=g.firstElementChild;return r&&r.scrollHeight>1123?i+1:0}).filter(Boolean));
  if(over.length)console.log('warning: content taller than A4 on page(s) '+over.join(', '));
  await p.pdf({path:out,width:'794px',height:'1123px',printBackground:true});
  for(let i=0;i<pages.length;i++)await p.locator('#p'+i).screenshot({path:out.replace(/\.pdf$/,'')+`-p${i+1}.png`});
  await b.close();console.log('wrote '+out)})();
