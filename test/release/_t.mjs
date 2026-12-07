import {chromium} from 'playwright';
const m=await import(process.cwd()+'/test/release/checks/_smoke_t.mjs');
const b=await chromium.launch();const R=await m.desktop(b);
for(const r of R)if(!r.pass||/^s-ai/.test(r.id))console.log(r.pass?'PASS':'FAIL',r.id,r.pass?'':JSON.stringify(r.detail).slice(0,3000));
console.log(R.filter(r=>!r.pass).length,'failed of',R.length);await b.close();
