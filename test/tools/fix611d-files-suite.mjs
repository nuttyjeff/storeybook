/* 6.1.1, faults of files going in and coming out, found on 31 Dec 2026: a typed cost plan missing from the cost sheet and the report, a Word brief with tracked changes,
   the library CSV, the requirements form. Each case fails on the code before. No AI, no browser.
     node test/tools/fix611d-files-suite.mjs [folder of another copy of the app]
   A case is [id, name, function run in the app's own scope]: it gives {ok, d}, or a promise of it. What only a browser shows is in test/release/checks/smoke/fix611d-files.mjs */
import path from 'path';import {fileURLToPath} from 'url';import {load} from './node-app.mjs';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
/* SAY: the last message. QST: the last question, QANS: the answer given to it. All rates and figures here are made up for the test */
const HELP=`globalThis.SAY='';toast=(f=>function(m){SAY=String(m);try{return f.apply(this,arguments)}catch(e){}})(toast);globalThis.QST='';globalThis.QANS=true;
globalThis.HALL=cost=>{newTab(blankPlan(),true);aiRun([{do:'room',name:'Hall',x:0,y:0,w:9000,h:6000}]);S.cost=cost||null};
globalThis.PLAN=(er,pct,rate)=>({type:'nb',basis:'ext',rate:{aa:null,nb:rate||null},gfa:null,plan:{er,pct}});
/* the words of the cost sheet and of the report's cost section */
globalThis.COSTSHEET=()=>{return JSON.stringify(shTabData('cost',shModel(),shCfg()))};
globalThis.CSV=rows=>['code,name,category,shape,width_mm,depth_mm,height_mm,unit_rate'].concat(rows).join('\\n');
globalThis.LIB0=()=>{LIB=libFromCSV(libBuiltIn());SAY='';QST='';QANS=true};
globalThis.PBOOK=(people,site)=>({'1 Project':[['Question','Answer'],['Project name','Test'],['Site area',site]],'2 People':[['Rank or grade','Headcount','Shift','Notes'],...people]});0`;
const W=(...p)=>'<w:document><w:body>'+p.join('')+'</w:body></w:document>';
export const LIST=[
['cost-sheet','the cost sheet prints the total of a typed cost plan, each percentage and how many elements are priced',()=>{
  HALL();const all=cpCalc().els.map(e=>e.k),er={};all.forEach(k=>er[k]=100);HALL(PLAN(er,{prelim:10}));const X=cpCalc(),t=COSTSHEET();
  const r={tot:t.includes(money(X.total)),n:t.includes(X.els.length+' of '+X.els.length),no:!/Needs a rate|No rate typed/.test(t),short:!/short of the whole/.test(t)};
  HALL(PLAN({[all[0]]:100},{}));const s=COSTSHEET();r.part=/short of the whole building/.test(s)&&s.includes('1 of ');
  HALL();r.none=/Needs a rate/.test(COSTSHEET());HALL(PLAN({},{},2000));const o=COSTSHEET();r.one=o.includes(money(costCalc(buildingSchedule()).total))&&!/Cost plan/.test(o);
  return{ok:Object.values(r).every(Boolean),d:JSON.stringify(r)}}],
['cost-panel','the cost panel and the schedule CSV know of a typed cost plan',()=>{
  HALL();const k=cpCalc().els[0].k,a=costWay(costCalc());HALL(PLAN({[k]:100},{}));const b=costWay(costCalc()),c=scheduleRows().find(r=>/^Cost plan total/.test(String(r[0])));
  return{ok:/data-costnone/.test(a)&&!/data-costnone/.test(b)&&!!c&&c[1]===Math.round(cpCalc().total),d:JSON.stringify([b.slice(0,80),c])}}],
['docx-tracked','a Word brief with tracked changes is read with them accepted, and field codes are not words',async()=>{
  const go=x=>aiDocx(__docx(x)),L=[];
  L.push(await go(__W(`<w:p><w:r><w:t>Office of </w:t></w:r><w:del w:id="1"><w:r><w:delText xml:space="preserve">6</w:delText></w:r></w:del><w:ins w:id="2"><w:r><w:t>8</w:t></w:r></w:ins><w:r><w:t xml:space="preserve"> storeys</w:t></w:r></w:p>`)));
  L.push(await go(__W(`<w:p><w:r><w:t xml:space="preserve">Page </w:t></w:r><w:r><w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r><w:t>3</w:t></w:r></w:p>`)));
  L.push(await go(__W(`<w:p><w:pPr><w:rPr><w:del w:id="3"/></w:rPr></w:pPr><w:r><w:t xml:space="preserve">For </w:t></w:r></w:p><w:p><w:r><w:t>200 people</w:t></w:r></w:p>`)));
  L.push(await go(__W(`<w:p><w:moveFromRangeStart w:id="5" w:name="m"/><w:moveFrom w:id="4"><w:r><w:t>Gym</w:t></w:r></w:moveFrom><w:moveFromRangeEnd w:id="5"/></w:p><w:p><w:r><w:t>Canteen</w:t></w:r></w:p><w:p><w:moveTo w:id="6"><w:r><w:t>Gym</w:t></w:r></w:moveTo></w:p>`)));
  L.push(await go(__W(`<w:p><w:pPr><w:jc w:val="left"/></w:pPr><w:r><w:t>One</w:t></w:r></w:p><w:p><w:r><w:t>Two</w:t></w:r></w:p>`)));
  return{ok:L[0]==='Office of 8 storeys'&&L[1]==='Page 3'&&L[2]==='For 200 people'&&L[3].replace(/\s+/g,' ')==='Canteen Gym'&&L[4]==='One\nTwo',d:JSON.stringify(L)}}],
['docx-say','the person is told of the tracked changes, and a Word file with no words is refused',async()=>{
  const f=(n,x)=>({name:n,type:'',arrayBuffer:async()=>__docx(x)}),o=await aiReadFile(f('a.docx',__W('<w:p><w:ins w:id="2"><w:r><w:t>8 storeys</w:t></w:r></w:ins></w:p>'))),q=await aiReadFile(f('b.docx',__W('<w:p><w:r><w:t>8 storeys</w:t></w:r></w:p>')));
  let no='';try{await aiReadFile(f('c.docx',__W('<w:p/>')))}catch(e){no=e.message}const L=[aiReadNote(o),aiReadNote(q),no];
  return{ok:/a\.docx has tracked changes.*accepted/.test(L[0])&&L[1]===''&&/c\.docx has no words/.test(no),d:JSON.stringify(L)}}],
['read-note','what was not read of a long file is said, and the text for the AI is as before',()=>{
  const c={name:'brief.pdf',kind:'doc',text:'abc',images:[],pages:40,read:30},a=aiReadNote(c),b=aiReadNote(Object.assign({},c,{pages:30})),k=aiReadNote({name:'x.txt',kind:'doc',text:'y'.repeat(200000),images:[],cut:true});
  AI.files=[c];const t=aiAttachText(5000);AI.files=[];
  return{ok:/first 30 of 40 pages of brief\.pdf/.test(a)&&b===''&&/only its first 200,000 characters/.test(k)&&t==='\n\nAttached document "brief.pdf":\n"""\nabc\n"""',d:JSON.stringify([a,b,k,t])}}],
['lib-ask','importing a library asks before the person\'s own items go, and keeps them on Cancel',()=>{
  LIB0();const n=LIB.length;LIB.push(Object.assign({},LIB.find(l=>l.shape==='rect'),{code:'MINE1',name:'My own desk'}));saveLib();
  QANS=false;importLib(CSV(['A1,Desk,Custom,rect,1600,800,750,']),'mine.csv');const a=[QST,LIB.length===n+1,LIB.some(l=>l.code==='MINE1'),SAY];
  QANS=true;QST='';importLib(CSV(['A1,Desk,Custom,rect,1600,800,750,']),'mine.csv');const b=[QST,LIB.length,SAY];
  /* nothing of the person's goes: no question, and the built-in items that went are counted */LIB0();importLib(CSV(['A1,Desk,Custom,rect,1600,800,750,']),'mine.csv');const c=[QST,LIB.length,SAY];
  /* the same list with one more: no question */LIB0();LIB.push(Object.assign({},LIB.find(l=>l.shape==='rect'),{code:'MINE1',name:'My own desk'}));importLib(libToCSV(LIB)+'\r\nA1,Desk,Custom,rect,1600,800','all.csv');const e=[QST,LIB.length===n+2,SAY];
  /* two lists without codes */LIB0();importLib('name,width_mm,depth_mm\nOld desk,1600,800','one.csv');QST='';importLib('name,width_mm,depth_mm\nNew desk,1600,800','two.csv');const g=QST;LIB0();saveLib();
  return{ok:/1 item you added.*My own desk.*Export CSV first/s.test(a[0])&&a[1]&&a[2]&&/Nothing was imported/.test(a[3])&&!!b[0]&&b[1]===1&&c[0]===''&&c[1]===1&&/built-in items are not in this file/.test(c[2])&&e[0]===''&&e[1]&&/^Loaded \d+ items from all\.csv$/.test(e[2])&&/Old desk/.test(g),d:JSON.stringify([a,b,c,e,g])}}],
['lib-rows','rows of a library CSV that cannot be used are counted, metres and feet are not taken as millimetres, an inch mark does not swallow rows',()=>{
  LIB0();importLib(CSV(['A1,Desk in metres,Custom,rect,1.6,0.8,0.75,','A2,Desk in feet,Custom,rect,5\' 3",2\' 6",30",','A3,Desk,Custom,rect,1600,800,750,','A4,No size,Custom,rect,,,,','A5,Thin sign,Custom,rect,600,6,300,']),'units.csv');const a=[LIB.map(l=>l.code).join(),SAY];
  LIB0();let b;importLib(CSV(['B1,Shelf 6" deep,Storage,rect,900,150,300,','B2,"Shelf, 9"" deep",Storage,rect,900,230,300,','B3, "Desk, plain",Storage,rect,900,600,300,']),'inch.csv');b=LIB.map(l=>l.name);
  LIB0();const n=LIB.length;importLib(CSV(['A1,Desk,Custom,rect,1.6,0.8,0.75,']),'m.csv');const c=[LIB.length===n,SAY];/* what the app itself kept is read as it was */const k=libFromCSV(CSV(['A5,Dot,Custom,rect,5,5,300,'])).length;LIB0();saveLib();
  return{ok:a[0]==='A3,A5'&&/2 rows were left out: under 10 mm/.test(a[1])&&/1 row was left out: no name/.test(a[1])&&/1 item is under 10 mm one way/.test(a[1])&&b.join('|')==='Shelf 6" deep|Shelf, 9" deep|Desk, plain'&&c[0]&&/in millimetres/.test(c[1])&&k===1,d:JSON.stringify([a,b,c,k])}}],
['lib-letters','a library CSV saved by Excel in the letters of Windows keeps its accents; UTF-8 is read as before',async()=>{
  const f=u=>({text:async()=>new TextDecoder().decode(u),arrayBuffer:async()=>u.buffer.slice(u.byteOffset,u.byteOffset+u.byteLength)}),en=s=>new TextEncoder().encode(s),L=[];
  L.push(await csvText(f(new Uint8Array([84,97,98,108,101,32,99,97,102,0xe9]))),await csvText(f(en('Table café 桌'))),await csvText(f(new Uint8Array([...en('桌 caf'),0xe9]))));
  return{ok:L[0]==='Table café'&&L[1]==='Table café 桌'&&L[2].startsWith('桌'),d:JSON.stringify(L)}}],
['form-cells','the requirements form: numbers typed as text, yes in any spelling, more than 200 rows, and a cell that is not a number is named',()=>{
  const a={},p=progFromSheets(PBOOK([['Clerk','1,200','y'],['Chief',40,'Yes'],['Cook','1 500','N'],['Guard','about 12',''],['Driver','-','no']],'12,000'),a),q=p.people.map(r=>r.n+r.shift).join(),b={},many=progFromSheets(PBOOK(Array.from({length:300},(_,i)=>['Rank '+i,1,'N']),500),b);
  return{ok:q==='1200Y,40Y,1500N,nullN,nullN'&&p.project.site===12000&&a.bad.join()==='Guard: about 12'&&many.people.length===300&&!b.bad.length&&!b.cut,d:JSON.stringify([q,p.project.site,a,many.people.length,b])}}],
['form-say','the message after the form is read names the cells that were not',async()=>{
  newTab(blankPlan(),true);const go=async r=>{SAY='';const x=xlsxWrite(PBOOK(r,1000));await progImportBuf(x.arrayBuffer?await x.arrayBuffer():x.buffer||x,'form.xlsx');return SAY},a=await go([['Clerk','1,200','Y'],['Guard','about 12','']]),b=await go([['Clerk',1200,'Y']]);
  return{ok:/1,?200 people/.test(a)&&/1 cell could not be read and is not counted: Guard: about 12/.test(a)&&!/could not/.test(b),d:JSON.stringify([a,b])}}],
];
/* a Word file with this document in it: a zip with one stored file */
function docx(xml){const te=new TextEncoder(),n=te.encode('word/document.xml'),d=te.encode(xml),b=new Uint8Array(30+n.length+d.length+46+n.length+22),v=new DataView(b.buffer);let o=0;
  v.setUint32(0,0x04034b50,true);v.setUint32(18,d.length,true);v.setUint32(22,d.length,true);v.setUint16(26,n.length,true);b.set(n,30);b.set(d,30+n.length);const c=o=30+n.length+d.length;
  v.setUint32(c,0x02014b50,true);v.setUint32(c+20,d.length,true);v.setUint32(c+24,d.length,true);v.setUint16(c+28,n.length,true);b.set(n,c+46);o=c+46+n.length;
  v.setUint32(o,0x06054b50,true);v.setUint16(o+8,1,true);v.setUint16(o+10,1,true);v.setUint32(o+12,46+n.length,true);v.setUint32(o+16,c,true);return b.buffer}
export async function cases(dir){const out=[];let E;try{E=load(dir||ROOT);Object.assign(E.w,{__docx:docx,__W:W,DecompressionStream,Response,TextDecoder,TextEncoder});E(HELP);E.w.confirm=q=>{E.w.QST=String(q);return E.w.QANS}}catch(e){return[{id:'load',name:'the app loads in node',ok:false,d:String(e&&e.stack||e).slice(0,300)}]}
  for(const[id,name,f]of LIST){let r;try{E.w.__r=null;E('('+`async()=>(${f})()`+')().then(v=>{window.__r={v}},e=>{window.__r={v:{ok:false,d:String(e&&e.stack||e)}}});0');for(let i=0;i<400&&!E.w.__r;i++)await new Promise(q=>setTimeout(q,i<5?0:25));r=E.w.__r?E.w.__r.v:{ok:false,d:'no answer in 10 s'}}catch(e){r={ok:false,d:String(e&&e.stack||e)}}out.push({id,name,ok:!!r.ok,d:String(r.d||'').slice(0,900)})}return out}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){const L=await cases(process.argv[2]);L.forEach(c=>console.log((c.ok?'ok   ':'FAIL ')+c.id+'  '+c.name+'\n       '+c.d));console.log(L.filter(c=>c.ok).length+' of '+L.length);process.exit(0)}
