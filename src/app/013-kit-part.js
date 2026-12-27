/* ================= the part of the app for a condominium's sales kit, a script of its own =================
   590-kit-*, 591-kit-* and 468-homes-e-change.js are some 650 KB that only somebody who draws from a sales kit, or changes the type of a drawn home, needs. On the website build.js puts them in a
   file of their own (kit.<hash>.js), so that the app's own script stays within its budget. It is fetched a few seconds after the page is up, or at once when it is asked for. In the single file, and
   in the checks in node, everything is in one piece and these files run in their place as they always did.
     The part uses the app's names as they are; build.js finds which ones and passes them over. The other way round is this list only: what the app asks of the part goes through KITX, filled by
     591-kit-z.js. Another name of the part used in the app stops the web build */
const KITX={};
/* true once the part is here, false when it cannot be fetched */
function kitPart(){if(KITX.kskOpen)return Promise.resolve(true);if(!VEND.kit)return Promise.resolve(false);return loadScript(VEND.kit).then(()=>!!KITX.kskOpen,e=>{console.warn(e);return false})}
function kitOpen(files){return kitPart().then(ok=>ok?KITX.kskOpen(files):toast('That part of StoreyBook could not be loaded. Check the connection and try again'))}
/* the part has run: what its features bring goes where the others' went (619-features-in.js), and the plans that are open are put right by its own rules, as a plan is when it opens */
function kitCame(n){featIn(n);new Set(tabs.map(t=>t.S).concat(S)).forEach(p=>{const b=p&&p.bld;if(b)FEAT.clean.bld.slice(n.clean).forEach(f=>f(b))});try{/* the bar of a half drawn condominium, and what Details says of a home */if(S&&S.bld&&(S.bld.kitd||S.bld.kit))renderFloorUI();if(homesOn())renderInspector()}catch(e){console.error(e)}}
if(window.SB_VENDOR&&window.SB_VENDOR.kit){const c=navigator.connection;if(!(c&&c.saveData))setTimeout(()=>kitPart(),4000)}
