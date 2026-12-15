/* smoke checks: which found photos go to the AI for a building asked for by name (15 Dec 2026). "A building identical to the CMPB building in Singapore"
   sent a single photo, an aerial view of the old Kallang Airport terminal, and the AI built the airport. A found photo is now kept only when the Wikipedia
   page it leads, or the Commons file's own name or categories, name the building asked for. No network: the search answers come from a fixture
   (test/release/fixtures/ai-refphotos.json) and go through the app's own filter, the same one its Wikipedia and Commons lookup uses */
import {ev} from './_lib.mjs';
import fs from 'node:fs';
const FX=JSON.parse(fs.readFileSync(new URL('../../fixtures/ai-refphotos.json',import.meta.url),'utf8'));
export const checks=[
/* the building's name is found in the ways people ask (15 Dec 2026: the owner's own "Build an identical building to the new CMPB building in Singapore"
   gave no name, so no photo was looked for); a site request with no building named gives none */
{id:'s-ai-refname',name:'The building named in a look-alike request is found however it is asked, and a site request names none',open:{sample:false},
 run:async pg=>{const cases=[['Build an identical building to the new CMPB building in Singapore','new CMPB building in Singapore'],['Make me a model of Trellick Tower in London','Trellick Tower in London'],['Recreate the Golden Mile Complex','Golden Mile Complex'],['build me a building similar to the new cmpb building of singapore bounded by this plot of land in red','new cmpb building of singapore'],['Build a building identical to the CMPB building in Singapore','CMPB building in Singapore'],['Build a 6 storey office inside the red plot.','']];
  const got=await ev(pg,cs=>cs.map(([q])=>window.__osp.aiRefName(q)),cases);const bad=cases.map(([q,w],i)=>({q,want:w,got:got[i]})).filter(x=>x.got!==x.want);return{pass:!bad.length,detail:{bad}}}},
{id:'s-ai-refphoto-filter',name:'Reference photos by name: for "CMPB building in Singapore" the Kallang Airport photo is dropped (from Wikipedia and from Commons), the photo whose Wikipedia page is "Central Manpower Base" is kept, and each kept photo names its page',
  run:async(pg)=>{const d=await ev(pg,FX=>{const o=window.__osp,pick=o.aiRefPick(FX.query,FX.wp,FX.cm);
      return {kept:pick.map(p=>({title:p.title,from:p.from,page:p.page,pageUrl:p.pageUrl})),rejected:pick.rejected,
        /* the words of a name, one at a time */
        m:{acr:o.aiRefMatch('CMPB building in Singapore','Central Manpower Base'),kallang:o.aiRefMatch('CMPB building in Singapore','Kallang Airport'),
          desc:o.aiRefMatch('CMPB building in Singapore','Central Manpower Base',false),baz:o.aiRefMatch('Baz Tower in Singapore','Baz Tower 1'),half:o.aiRefMatch('Baz Tower in Singapore','Baz Street'),
          nus:o.aiRefMatch('NUS','National University of Singapore'),mbs:o.aiRefMatch('Marina Bay Sands','Marina Bay at night')},
        none:o.aiRefPick('Foo Tower',FX.wp,FX.cm).length}},FX);
    const titles=d.kept.map(k=>k.title),cm=d.kept.find(k=>k.page==='Central Manpower Base');
    const pass=!titles.includes('Kafv210117.jpg')&&d.rejected.includes('Kafv210117.jpg')&&!!cm&&cm.title==='CMPB main entrance.jpg'&&cm.from==='Wikipedia'&&/wikipedia\.org\/wiki\/Central_Manpower_Base$/.test(cm.pageUrl||'')
      &&titles.includes('Depot Road 2018.jpg')&&!titles.includes('Singapore skyline 2019.jpg')&&!titles.includes('Marina Bay at night.jpg')&&d.kept.every(k=>k.page&&k.pageUrl)
      &&d.m.acr&&!d.m.kallang&&!d.m.desc&&d.m.baz&&!d.m.half&&d.m.nus&&!d.m.mbs&&d.none===0&&!pg.pe.length;
    return {pass,detail:d}}},
];
