/* smoke checks: keeping work and drawing. The bugs mended on 26 December 2026, 44 cases in test/tools/keep-draw-suite.mjs, run in node on the app's own code: no page is needed */
import {fileURLToPath} from 'node:url';import {spawn} from 'node:child_process';
const mends=()=>new Promise(res=>{const p=spawn('node',[fileURLToPath(new URL('../../../tools/mends-suite.mjs',import.meta.url))]);let out='';p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>out+=d);p.on('close',c=>{const m=/(\d+) cases: (\d+) right, 0 wrong/.exec(out);res({pass:c===0&&!!m&&m[1]===m[2]&&+m[1]>=108,detail:{out:out.slice(0,900)}})})});
const suite=only=>new Promise(res=>{const p=spawn('node',[fileURLToPath(new URL('../../../tools/keep-draw-suite.mjs',import.meta.url)),'--only='+only]);let out='';p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>out+=d);p.on('close',c=>res({pass:c===0&&/all \d+ passed/.test(out),detail:{out:out.split('\n').filter(l=>!/^pass/.test(l)).join('\n').slice(0,900)}}))});
export const checks=[
{id:'s-keep-suite',name:'Keeping work: import, two windows, snapshots, files, a full browser and My plans, 26 cases',open:false,timeout:180000,run:()=>suite('k-')},
{id:'s-draw-suite',name:'Drawing: components on every floor, linked rooms, the padlock, arrays, bowed walls, turning the plan and the rest, 18 cases',open:false,run:()=>suite('d-')},
{id:'s-mends-suite',name:'Words, commands, plan files, beams and services: the faults mended on 26 December 2026, 108 cases in node',open:false,timeout:300000,run:mends},
];
