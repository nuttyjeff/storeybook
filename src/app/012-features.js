/* ================= what each feature brings, from its own file =================
   A feature says once, in its own file, what it adds to the commands, to "set", to the guide a linked AI reads and to the library. Nobody has to touch the shared files
   (060, 490, 500, 501, 583) for it, so several people can add features at once. This file only holds the lists; 500-ai-commands.js, 501-ai-settings.js, 508-ai-many.js,
   476-team-agents.js, 583-ai-connector.js and 585-ai-connector-team.js read them. 619-features-in.js puts them into the older tables once, after every file has been read.
   feature({
     name:'homes',                               for messages when something is wrong
     commands:{home:{                            {"do":"home",...}
       run(c,x){...;return'home 03 made'},       the words for the log. Throw new Error('why') to refuse. x: {put(o), item(lib,x,y,r), ids(c), info, not(text)}
       topic:'rooms',                            the guide topic it belongs to: rooms, floors, walls, facade, forms, plot, site, services, structure, furniture
       disc:'arch',                              whose it is: 'arch' (the default: other consultants may not use it) or 'any'
       facade:true,                              the facade designer may use it too
       agent:false,                              not open to a linked AI
       makes:c=>12}},                            about how many things it draws, for the limit on one proposal
     fields:{room:{outdoor(o,v,c,x){...}},       a field of the commands room, building, floor or place: put it on o (the room, S.bld, the level, the item).
             building:{},floor:{},place:{}},     Return a string to say why it was not done
     sets:[{k,on,t,lo,hi,f or put,say}],         rows for "set", as in AI_SETS (501). They are looked at before the older rows
     kinds:{home:o=>...},                        a kind of thing "set" and "all" can name. Asked before the older kinds, so name the narrow ones
     guide:{rooms:['- {"do":"home",...} ...']},  lines for a linked AI, by topic. StoreyBook's own assistant is told of them only with ?ainext=1, until its wording is scored
     checks:{homes:()=>'text'},                  {"do":"check","what":"homes"}
     shapes:{xpool:{plan:o=>'<svg parts>',model(o,g,K){...}}},   how an item of that shape is drawn: on the plan (its centre at 0,0) and in 3D (K = {THREE,mat,s,dark,accent})
     clean:{room(o){...},item(o){...},bld(b){...}},          a plan file is not to be trusted: put this feature's own fields right, or delete them, as a plan opens
     bldKeys:['homes'],facadeKeys:['crowns'],    fields of S.bld that are the architect's; those the facade designer may change
     facadeObjKeys:['outdoor']})                 fields of a room or a wall that the facade designer may change
   Library rows are needed earlier than the rest: libAdd(rows,note) in a file numbered 026 to 039 */
const FEAT={cmds:Object.create(null),shapes:Object.create(null),clean:{room:[],item:[],wall:[],bld:[]},fields:{room:{},building:{},floor:{},place:{}},sets:[],kinds:{},guide:{},checks:Object.create(null),bldKeys:[],facadeKeys:[],facadeObjKeys:[],lib:[]};
function feature(f){const twice=(o,k)=>{if(Object.prototype.hasOwnProperty.call(o,k)||k in o)throw new Error(`feature ${f.name}: ${k} is there already`)};
  Object.entries(f.commands||{}).forEach(([k,v])=>{twice(FEAT.cmds,k);FEAT.cmds[k]=Object.assign({topic:'rooms',disc:'arch',agent:true},v)});
  Object.entries(f.fields||{}).forEach(([c,m])=>Object.entries(m).forEach(([k,v])=>{twice(FEAT.fields[c],k);FEAT.fields[c][k]=v}));
  FEAT.sets.push(...f.sets||[]);Object.entries(f.kinds||{}).forEach(([k,v])=>{twice(FEAT.kinds,k);FEAT.kinds[k]=v});
  Object.entries(f.guide||{}).forEach(([k,v])=>{(FEAT.guide[k]=FEAT.guide[k]||[]).push(...v)});Object.entries(f.checks||{}).forEach(([k,v])=>{twice(FEAT.checks,k);FEAT.checks[k]=v});
  Object.entries(f.shapes||{}).forEach(([k,v])=>{twice(FEAT.shapes,k);FEAT.shapes[k]=v});Object.entries(f.clean||{}).forEach(([k,v])=>FEAT.clean[k].push(v));
  ['bldKeys','facadeKeys','facadeObjKeys'].forEach(k=>FEAT[k].push(...f[k]||[]));FEAT.bldKeys.push(...f.facadeKeys||[])}
/* rows of the built-in library, in the columns of lib.js: "CODE,Name,Category,shape,w,d,h,,seats,front,back,no,,,,Group,mount,mount height" */
const libAdd=(rows,note)=>FEAT.lib.push({csv:[].concat(rows).map(r=>'\n'+r).join(''),codes:[].concat(rows).map(r=>r.split(',')[0]),note});
const featLibCSV=()=>FEAT.lib.map(l=>l.csv).join('');
/* a feature's own command: what it says, or null when no feature has it */
function featCmd(d,c,x){const f=FEAT.cmds[d];if(!f)return null;const r=f.run(c,x);return r==null?'':String(r)}
/* the fields a feature adds to an older command */
function featFields(cmd,o,c,x){Object.keys(FEAT.fields[cmd]).forEach(k=>{if(c[k]===undefined)return;const no=FEAT.fields[cmd][k](o,c[k],c,x);if(typeof no==='string'&&no)x.not(no)})}
const featArch=d=>!!FEAT.cmds[d]&&FEAT.cmds[d].disc==='arch',featFacade=d=>!!FEAT.cmds[d]&&!!FEAT.cmds[d].facade;
const featGuide=()=>Object.values(FEAT.guide).flat().join('\n');
