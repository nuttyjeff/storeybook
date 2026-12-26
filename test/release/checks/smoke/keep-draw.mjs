/* smoke checks: keeping work and drawing. The 30 bugs mended on 26 December 2026, one case each in test/tools/keep-draw-suite.mjs, run in node on the app's own code: no page is needed */
import {fileURLToPath} from 'node:url';import {spawn} from 'node:child_process';
const suite=only=>new Promise(res=>{const p=spawn('node',[fileURLToPath(new URL('../../../tools/keep-draw-suite.mjs',import.meta.url)),'--only='+only]);let out='';p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>out+=d);p.on('close',c=>res({pass:c===0&&/all \d+ passed/.test(out),detail:{out:out.split('\n').filter(l=>!/^pass/.test(l)).join('\n').slice(0,900)}}))});
export const checks=[
{id:'s-keep-suite',name:'Keeping work: import, two windows, snapshots, files, a full browser and My plans, 15 cases',open:false,run:()=>suite('k-')},
{id:'s-draw-suite',name:'Drawing: components on every floor, linked rooms, the padlock, arrays, bowed walls, turning the plan and the rest, 15 cases',open:false,run:()=>suite('d-')},
];
