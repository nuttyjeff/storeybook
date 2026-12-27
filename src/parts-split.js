/* The app is written as one piece and stays one piece in the single file and in the checks in node. On the website build.js sorts it into the app's own script and the parts in src/parts.js, each a
   script of its own that src/app/013-parts.js fetches. How a statement finds its place:
     1. a part has its files, and its doors: the few names of it that the rest of the app may use;
     2. what the rest of the app needs, directly or through others, stays in the app;
     3. a function, or a plain table, that only a part uses goes with that part by itself. Nobody has to keep a list of them, and one that the app starts to use comes back by itself.
   Names of the app that a part uses are passed over by getters (SBX), so both see the same value at all times. Read docs/parts.md before changing any of it */
const {statements}=require('./parts-lex.js');
module.exports=esbuild=>{const print=s=>esbuild.transformSync(s,{legalComments:'none'}).code,def=(s,o,min)=>esbuild.transformSync(s,Object.assign({legalComments:'none',logLevel:'silent',define:o},min?{minify:true,target:'es2020'}:{})).code;
/* open: every name of a part is given out, for the checks in node that call the app's own functions (test/tools/node-app.mjs) */
function split(src,PARTS,open){const S=statements(print(src),'SBFILE'),IDS=Object.keys(PARTS),at=new Map(),own=S.map(()=>null);S.forEach((s,i)=>s.names.forEach(n=>at.set(n,i)));const ties=new Map();S.forEach((s,i)=>{if(s.tied&&s.tied.every(n=>at.has(n)))s.tied.forEach(n=>{const j=at.get(n);ties.set(j,(ties.get(j)||[]).concat(i))});else s.tied=null});
  const stop=t=>{throw new Error(t+'\nHow the parts of the app work: docs/parts.md')},needs=id=>{const L=new Set(),go=x=>(PARTS[x].needs||[]).forEach(y=>{if(!L.has(y)){L.add(y);go(y)}});go(id);return L},NEED=Object.fromEntries(IDS.map(id=>[id,needs(id)]));
  /* the parts' own files and doors, and what is wrapped round a door further on */
  S.forEach((s,i)=>{const id=IDS.find(p=>PARTS[p].files&&PARTS[p].files.test(s.file));if(id)own[i]=id;else{const r=!s.names.length&&IDS.find(p=>(PARTS[p].joins||[]).includes(s.head))||!s.names.length&&!s.tied&&IDS.find(p=>PARTS[p].roots&&PARTS[p].roots.test(s.file));if(r)own[i]=r}});
  for(const id of IDS)for(const n of Object.keys(PARTS[id].doors||{})){if(!at.has(n))stop(`src/parts.js: the part "${id}" has a door "${n}", and nothing in the app is called that`);const i=at.get(n);if(own[i]&&own[i]!==id)stop(`src/parts.js: "${n}" is a door of the part "${id}" and stands in the part "${own[i]}"`);own[i]=id}
  for(const id of IDS)for(const n of PARTS[id].also||[]){if(!at.has(n))stop(`src/parts.js: "${n}" is to go with the part "${id}", and nothing in the app is called that`);own[at.get(n)]=id}
  S.forEach((s,i)=>{if(s.still||s.names.length)return;const L=(s.tied||[...s.wraps]).filter(n=>at.has(n)&&own[at.get(n)]);if(!L.length||own[i])return;const id=own[at.get(L[0])],rest=(s.tied||[...s.wraps]).filter(n=>at.has(n)&&own[at.get(n)]!==id);
    if(rest.length)stop(`${s.file}: one statement gives a new value to ${L.join(', ')} (the part "${id}") and to ${rest.join(', ')}. Make it two statements, so that each can go where it belongs`);own[i]=id});
  /* what the app needs stays; then each part's own followers */
  const main=new Set(),two=new Map(),by0=new Map(),reach=(from,into)=>{const q=from.filter(i=>!into.has(i));q.forEach(i=>into.add(i));for(let k=0;k<q.length;k++){const go=j=>{if(j!=null&&!own[j]&&!into.has(j)){into.add(j);if(into===main)by0.set(j,q[k]);q.push(j)}};for(const n of S[q[k]].refs)go(at.get(n));(ties.get(q[k])||[]).forEach(go)}};
  reach(S.map((s,i)=>i).filter(i=>!own[i]&&!S[i].still&&!S[i].tied),main);
  for(;;){const by=new Map();for(const id of IDS){const R=new Set();reach(S.map((s,i)=>i).filter(i=>own[i]===id),R);R.forEach(i=>{if(!own[i]&&!main.has(i))(by.get(i)||by.set(i,[]).get(i)).push(id)})}
    const back=S.map((s,i)=>i).filter(i=>{if(own[i]||main.has(i))return false;const L=by.get(i);return!L||!L.some(p=>L.every(q=>q===p||NEED[q].has(p)))});if(back.length){back.forEach(i=>two.set(i,by.get(i)||['nothing']));reach(back,main);continue}
    by.forEach((L,i)=>{own[i]=L.find(p=>L.every(q=>q===p||NEED[q].has(p)))});break}
  const text=id=>S.filter((s,i)=>own[i]===id).map(s=>s.text).join('\n'),ownNames=id=>S.flatMap((s,i)=>own[i]===id?s.names:[]),app=text(null),use=(code,mark)=>[...new Set((code.match(new RegExp(mark+'\\.[\\w$]+','g'))||[]).map(x=>x.slice(mark.length+1)))];
  const setIn=(code,mark,n)=>new RegExp(mark+'\\.'+n.replace(/\$/g,'\\$&')+'\\s*(?:(?:[-+*/%&|^]|\\*\\*|<<|>>>?|&&|\\|\\||\\?\\?)?=(?![=>])|\\+\\+|--)|(?:\\+\\+|--)'+mark+'\\.'+n.replace(/\$/g,'\\$&')+'(?![\\w$])').test(code);
  /* the app may use the doors only */
  const door=new Map(IDS.flatMap(id=>Object.entries(PARTS[id].doors||{}).map(([n,how])=>[n,{id,how}]))),inPart=new Map(IDS.flatMap(id=>ownNames(id).map(n=>[n,id])));
  let appOut=def(app,Object.fromEntries([...inPart.keys()].map(n=>[n,(door.has(n)?'SBD.':'SBLEAK.')+n])));const leak=use(appOut,'SBLEAK');
  if(leak.length)stop('the app uses names that are inside a part of it, which is a script of its own and may not be there yet:\n'+leak.map(n=>{const i=at.get(n),w=S.filter((s,k)=>!own[k]&&s.refs.has(n)).slice(0,3).map(s=>s.file+(s.names[0]?' ('+s.names[0]+')':''));return`  ${n} (${S[i].file}, the part "${inPart.get(n)}") is used in ${w.join(', ')}`}).join('\n')+'\nMake it a door in src/parts.js, or move it to a file that is not in the part.');
  /* a door that the app itself changes for a while (476-team-agents.js draws with the screen held still): that has to reach the part too */const given=use(appOut,'SBD').filter(n=>setIn(appOut,'SBD',n));
  /* the parts: a name of the app is SBX.<short>, a name of a part it needs is SBN.<part>.<name> */
  const appNames=S.flatMap((s,i)=>own[i]?[]:s.names),key=new Map(),sets=new Set(),out={},outs=Object.fromEntries(IDS.map(id=>[id,new Set(Object.keys(PARTS[id].doors||{}))])),asks=Object.fromEntries(IDS.map(id=>[id,Object.fromEntries(given.filter(n=>door.get(n).id===id).map(n=>[n,1]))]));
  for(const id of IDS){const t=text(id),d=Object.fromEntries(appNames.map(n=>[n,'SBX.'+n]));inPart.forEach((p,n)=>{if(p!==id)d[n]=(NEED[id].has(p)?'SBN.'+p+'.':'SBLEAK.')+n});const c=def(t,d),bad=use(c,'SBLEAK').filter(n=>!door.has(n));
    if(bad.length)stop(`the part "${id}" uses names of a part it does not wait for: ${bad.map(n=>`${n} (${inPart.get(n)})`).join(', ')}. Name that part in its "needs" in src/parts.js, or make them doors`);
    use(c,'SBX').forEach(n=>{if(!key.has(n))key.set(n,'_'+key.size.toString(36));if(setIn(c,'SBX',n))sets.add(n)});
    for(const p of NEED[id])(c.match(new RegExp('SBN\\.'+p+'\\.[\\w$]+','g'))||[]).forEach(x=>{const n=x.slice(5+p.length);outs[p].add(n);if(setIn(c,'SBN\\.'+p,n))asks[p][n]=1});out[id]={t,d}}
  if(open)S.forEach((s,i)=>{if(own[i])s.names.forEach(n=>{outs[own[i]].add(n);if(s.head!=='const'&&s.head!=='class')asks[own[i]][n]=1})});
  for(const id of IDS){const {t,d}=out[id];Object.keys(d).forEach(n=>{if(key.has(n)&&d[n]==='SBX.'+n)d[n]='SBX.'+key.get(n);else if(d[n].startsWith('SBLEAK.'))d[n]='SBX.$.'+n});
    const give=`return{${[...outs[id]].map(n=>`get ${n}(){return ${n}}`+(asks[id][n]?`,set ${n}(v){${n}=v}`:'')).join(',')}}`,body=`'use strict';window.SB_PART(${JSON.stringify(id)},function(SBX,SBN){\n${t}\n${give}\n})`;out[id]={code:def(body,d,true),plain:def(body,d)}}
  const doors=IDS.map(id=>`${id}:${JSON.stringify({say:PARTS[id].say,doors:PARTS[id].doors||{},needs:PARTS[id].needs})}`).join(','),bridge=`window.SB_PART=partIn({get $(){return SBD},${[...key].map(([n,k])=>`get ${k}(){return ${n}}`+(sets.has(n)?`,set ${k}(v){${n}=v}`:'')).join(',')}});\n`;
  const moved=id=>{const m={};S.forEach((s,i)=>{if(own[i]===id)m[s.file]=(m[s.file]||0)+s.text.length});return m};
  return{app:`const SBD=partDoors({${doors}});\n`+appOut+bridge,parts:Object.fromEntries(IDS.map(id=>[id,Object.assign(out[id],{moved:moved(id),names:ownNames(id)})])),passed:key.size,/* why a name is in the app and not in a part: who needs it, and who needs that */why:n=>{const L=[];for(let i=at.get(n);i!=null&&L.length<12;i=by0.get(i))L.push((S[i].names[0]||(S[i].wraps.size?[...S[i].wraps][0]+'=':'statement'))+' ('+S[i].file+')');const i=at.get(n);let k=i;while(by0.has(k))k=by0.get(k);if(two.has(k))L.push('used by '+two.get(k).join(' and '));return L.join(' <- ')},list:()=>S.map((s,i)=>({names:s.names,file:s.file,part:own[i],size:s.text.length,still:s.still,tied:s.tied,head:s.text.slice(0,120)})),own:(n)=>inPart.get(n)||null}}
return{split}};
