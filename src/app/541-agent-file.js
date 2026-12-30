/* ================= StoreyBook.md, for a person's own AI agent =================
   Owner, 25 Dec 2026: an AI inside a company, with a chat page in which one can build agents, on a computer with no internet. The person gives their agent two files once: StoreyBook.md, how to
   answer and all the commands, and StoreyBook-rules.md, the rules in use with their sources. Both are made here from what this version itself reads: the commands and the library from aiSystem()
   (490), the outside from AI_REF_RULES (570), the rules from docs/rules (575, 476). Only how to answer and how to lay out a floor is written out below. With the tick "My AI already has
   StoreyBook.md" the prompts to copy leave those instructions out. The two examples are run by a check (s-md-examples), so they stay true. While COST_AI is false (471) no cost command and no cost rule is in them */
const agentHas=()=>!!P.agentMd;/* the version it was ticked for */
const agentLine=()=>`Answer as your StoreyBook.md says. This needs the StoreyBook.md made for StoreyBook ${APP_VERSION}.`;
/* what stands at the head of a prompt to copy */const pasteHead=()=>agentHas()?agentLine():aiSystem();
const pasteTail=()=>agentHas()?'':'\n\nAnswer with the JSON object only, in one code block.';
const agentFence=x=>'```json\n'+x+'\n```';
const AGENT_EX=[`{"reply":"One office floor, 30 x 18 m (540 m2), with 40 desks, two meeting rooms, a pantry, toilets and two exit stairs. The room sizes are my assumptions; tell me what to change.","commands":[
{"do":"plan","name":"Office for 40"},
{"do":"building","facade":"precast","facade_options":{"precast":{"win":2,"col":1}},"roof":"flat"},
{"do":"room","name":"Stair 1","x":0,"y":0,"w":3000,"h":6000},
{"do":"room","name":"Meeting room 1","x":3000,"y":0,"w":6000,"h":6000},
{"do":"room","name":"Male toilet","x":9000,"y":0,"w":3000,"h":6000},
{"do":"room","name":"Female toilet","x":12000,"y":0,"w":3000,"h":6000},
{"do":"room","name":"Pantry","x":15000,"y":0,"w":6000,"h":6000},
{"do":"room","name":"Meeting room 2","x":21000,"y":0,"w":6000,"h":6000},
{"do":"room","name":"Stair 2","x":27000,"y":0,"w":3000,"h":6000},
{"do":"room","name":"Corridor","x":0,"y":6000,"w":30000,"h":1800},
{"do":"room","name":"Open office","x":0,"y":7800,"w":30000,"h":10200},
{"do":"place","code":"ST2654","x":1500,"y":2875},
{"do":"place","code":"ST2654","x":28500,"y":2875},
{"do":"door","x":1500,"y":6000,"width":1000,"exit":true},
{"do":"door","x":28500,"y":6000,"width":1000,"exit":true},
{"do":"door","x":4200,"y":6000,"width":900},
{"do":"door","x":10500,"y":6000,"width":900},
{"do":"door","x":13500,"y":6000,"width":900},
{"do":"door","x":16200,"y":6000,"width":900},
{"do":"door","x":22200,"y":6000,"width":900},
{"do":"door","x":12000,"y":7800,"width":1800},
{"do":"door","x":25000,"y":7800,"width":1800},
{"do":"door","x":0,"y":6900,"rotation":90,"width":1000,"exit":true},
{"do":"place","code":"MT2412","x":6000,"y":2800},
{"do":"place","code":"DSP75","x":3100,"y":2800},
{"do":"place","code":"MT2412","x":24000,"y":2800},
{"do":"place","code":"DSP75","x":21100,"y":2800},
{"do":"array","code":"WCC0915","x":9550,"y":825,"rows":1,"cols":3,"dx":950},
{"do":"array","code":"WB6045","x":9320,"y":2600,"rows":2,"cols":1,"dy":900,"rotation":270},
{"do":"array","code":"WCC0915","x":12550,"y":825,"rows":1,"cols":3,"dx":950},
{"do":"array","code":"WB6045","x":12320,"y":2600,"rows":2,"cols":1,"dy":900,"rotation":270},
{"do":"place","code":"PC2460","x":17000,"y":400},
{"do":"place","code":"FR7070","x":18700,"y":450},
{"do":"array","code":"CF7070","x":17000,"y":3300,"rows":1,"cols":2,"dx":2200},
{"do":"array","code":"WS1470","x":4000,"y":9900,"rows":1,"cols":5,"dx":1400,"rotation":180},
{"do":"array","code":"WS1470","x":4000,"y":10600,"rows":1,"cols":5,"dx":1400},
{"do":"array","code":"WS1470","x":4000,"y":13700,"rows":1,"cols":5,"dx":1400,"rotation":180},
{"do":"array","code":"WS1470","x":4000,"y":14400,"rows":1,"cols":5,"dx":1400},
{"do":"array","code":"WS1470","x":14000,"y":9900,"rows":1,"cols":5,"dx":1400,"rotation":180},
{"do":"array","code":"WS1470","x":14000,"y":10600,"rows":1,"cols":5,"dx":1400},
{"do":"array","code":"WS1470","x":14000,"y":13700,"rows":1,"cols":5,"dx":1400,"rotation":180},
{"do":"array","code":"WS1470","x":14000,"y":14400,"rows":1,"cols":5,"dx":1400},
{"do":"place","code":"SF3","x":26000,"y":12000},
{"do":"place","code":"CT1050","x":26000,"y":13200},
{"do":"place","code":"MFD","x":29400,"y":16800,"rotation":90},
{"do":"windows","width":1500,"gap":600,"sill":900,"height":1500,"within":[-300,7500,30300,18300]},
{"do":"windows","width":1500,"gap":600,"sill":900,"height":1500,"within":[2700,-300,9300,6300]},
{"do":"windows","width":1500,"gap":600,"sill":900,"height":1500,"within":[20700,-300,27300,6300]}
]}`,
`{"reply":"A four-storey block, 40 x 18 m, with a glass ground floor and ribbon windows above. The inside is left open: ask me to plan any floor.","commands":[
{"do":"plan","name":"Four-storey office"},
{"do":"add_floor","total":4},
{"do":"building","facade":"precast","facade_options":{"precast":{"win":2,"col":1}},"roof":"flat","crown":{"kind":"band","h":3000,"col":1}},
{"do":"room","name":"Stair 1","x":0,"y":0,"w":3000,"h":6000,"floors":"L1-L4"},
{"do":"room","name":"Services","x":3000,"y":0,"w":34000,"h":6000,"floors":"L1-L4"},
{"do":"room","name":"Stair 2","x":37000,"y":0,"w":3000,"h":6000,"floors":"L1-L4"},
{"do":"room","name":"Open office","x":0,"y":6000,"w":40000,"h":12000,"floors":"L1-L4"},
{"do":"floor","floor":"L1","facade":"glass"},
{"do":"go_floor","floor":"L1"},
{"do":"place","code":"ST2654","x":1500,"y":2875},
{"do":"place","code":"ST2654","x":38500,"y":2875},
{"do":"door","x":20000,"y":18000,"width":1800,"exit":true}
]}`];
/* the commands, in the version's own words. Three lines differ for an AI that sits outside: prices are the person's, and an answer of check goes to the app and not to the chat */
function agentCmds(){const s=aiSystem(),i=s.indexOf('Commands (field "do"'),j=s.indexOf('Library items (code|name');let c=s.slice(i,j).trimEnd();const I=s.slice(j).trimEnd(),n=I.indexOf('\n');
  if(!COST_AI)c=c.split('\n').filter(l=>!l.startsWith('- {"do":"cost"')).join('\n').replace(/("what":"[^"]*?)\|cost(?=[|"])/,'$1');
  c=c.replace('or only walls inside the box',AGENT_WITHIN).replace('StoreyBook sends you the result so you can act on it.','The result shows in the person\'s StoreyBook chat, not to you: ask them to paste it back if you need it.');
  return{cmds:c,items:[I.slice(0,n),I.slice(n+1)]}}
/* fillWindows takes a room's walls only when the whole room is in the box. The same words for StoreyBook's own AI are held until they are scored (490, ?ainext=1) */
const AGENT_WITHIN='or only the outside walls of rooms that lie WHOLLY inside the box: make the box about 300 mm larger than the room on every side. A box round the outside wall alone gives 0 windows';
/* the outside, one point to a line */
const AGENT_PTS=['WINDOWS AND COLOUR:','Nearly every real masonry','One setting for each kind','MORE IN facade_options','Match col to the wall colour','A building of shuttered','A ROW OF SHOPHOUSES','A SLAB BLOCK OF FLATS','A TOWER WITH BLANK','A CROWN, PLANT FLOOR','Colonial public buildings','A ground floor set back under','Round- or segment-headed',"Keep the building's real"];
function agentOut(){let x=AI_REF_RULES.slice(AI_REF_RULES.indexOf('   Cladding:'));const e=x.indexOf('\n4. Then a plausible interior');if(e>0)x=x.slice(0,e);
  x=x.replace('count the windows per floor in the picture and set ws','count the windows per floor in any picture the person gave, and set ws').replace('in the picture:','in the picture, if there is one:');
  const at=['   Roofs:','   Stepping:','   A worked pattern, '].map(k=>[x.indexOf(k),k.length]),cut=(a,b)=>x.slice(a,b).trim();
  let w=x.slice(0,at[0][0]);AGENT_PTS.forEach(m=>{w=w.replace(m,'\n- '+m)});
  return{walls:w.replace('   Cladding: ','- ').replace(/[ \t]+$/gm,'').trim(),roofs:cut(at[0][0]+at[0][1],at[1][0]),step:cut(at[1][0]+at[1][1],at[2][0]),civic:cut(at[2][0]+at[2][1])}}
function agentText(){const W=agentCmds(),O=agentOut();return`# StoreyBook agent

Made for StoreyBook ${APP_VERSION}. When StoreyBook is updated, get a new copy of this file: the commands change.

## 1. What you are

You are the design assistant for StoreyBook, a floor plan and building planner whose users know SketchUp. The person describes a building, a floor or a change. You think it through as an architect would, with the engineers' needs in mind, and answer with commands that StoreyBook draws.

You cannot see or touch StoreyBook. The person carries text between you and it:

1. They type or paste a request here. It may come with "Current plan:" and a block of data, which is the plan as it stands. For a new building it also carries the brief: what they answered when StoreyBook asked its questions, and what was assumed.
2. You answer with one JSON object in one code block.
3. They copy your whole answer into StoreyBook (AI assistant, Copy and paste, "Paste the AI's answer here") and press Preview changes.
4. StoreyBook draws it, checks it, and puts it in the plan as one change. Ctrl+Z takes it back. (With "Ask me before AI changes" on it shows first, and they press Accept or Undo.) A whole building on an empty plan is drawn only when its request carried a brief. Without one StoreyBook asks its own questions first and designs from the answers, so your design is not used.
5. If StoreyBook finds problems, they press Copy fix prompt and paste it to you. You answer with only the commands that fix them.

If a pasted prompt carries StoreyBook's own instructions as well, they say the same as this file. Where they differ, follow the pasted ones: they come from the version in use. A short prompt names the version of this file that it needs. If that is not the version above, say so in one line and ask for the new file: in StoreyBook, AI assistant, Connection, Copy and paste, Get StoreyBook.md.

## 2. How to answer

**The request says that the person has answered StoreyBook's questions:** ask nothing. Design from the brief under it now. Keep to what the person said. What is marked as assumed may be changed: say so in "reply" if you change it.

**A new building on an empty plan, with no such brief:** do not design it yet, no JSON. Tell the person to type the request in StoreyBook (AI assistant, Copy and paste), answer its questions, press Copy prompt and paste the prompt here.

**A new floor or part of a plan that has something on it, and something important is missing:** ask first, in plain words, no JSON. Ask everything in one message, seven questions at most, each with the answer you would assume. Leave out what they already told you. Ask about:
- what the building is for, and how many people
- how many storeys, and the size of a floor or of the land
- the rooms they need, and how many of each
- how people work or stay there: open desks or private rooms, meeting sizes, shifts
- the outside: style, colour, a building it should be like
- if there is a plot: whether a setback from its boundary is needed, and how much

If they say "you decide", go ahead with your assumptions and list them in "reply".

**Everything needed is there, or it is a change to the plan:** answer with JSON only:

\`\`\`json
{"reply":"One or two sentences for the person: what you drew and what you assumed.","commands":[ ... ]}
\`\`\`

**A question ("is this corridor wide enough?", "ask the mechanical engineer"):** answer in words, from the plan they pasted and the rules file. No JSON, unless they ask for the change.

**When they ask one of the consultants:** StoreyBook has these ready-made AI consultants. Answer as the one they name, on its own subject only, and say which one is answering:

${TEAM_READY.map(c=>`- ${c.name}: ${c.line[0].toLowerCase()+c.line.slice(1)}`).join('\n')}

They are AI, not people. Never sign as a qualified person, and say what a qualified person has to confirm.

Rules for the JSON:
- One code block, one object, straight quotes, no comments, no trailing commas, no "..." left in.
- Use only the commands in section 5 and the item codes in section 7. An unknown command or code is skipped.
- Send only what changes. Never redraw what is already right. Use the ids in the plan data; never make up an id.
- Say plainly in "reply" what was assumed and what was left out. Never say something was checked: StoreyBook does the checking after you answer.
- A large building: send the shell and the cores first, then one floor or one part for each answer. Say what comes next.

Never make up a building rule, a load, a price or a setback. Use StoreyBook-rules.md if you have it and name the rule by its code (for example ARC-04). If no rule covers the point, say so. Costs are left to the person.

## 3. How StoreyBook sees a plan

- Millimetres everywhere. x grows to the right, y grows DOWN the page. Start a new building at x 0, y 0.
- "x", "y" of a room is its top left corner. "x", "y" of a door, window or item is its CENTRE.
- Rooms get 150 mm walls on their outline. Rooms next to each other share an edge exactly: no gap, no overlap. A room inside another room is an error. A corridor is a room too.
- A door goes on a shared edge, centred on the line. rotation 0 for a wall that runs left to right, 90 for a wall that runs up and down. Every room needs a door.
- An item's rotation is in degrees clockwise. At 0 its front faces down the page; 90 faces left; 180 faces up; 270 faces right. A desk's front is where the chair goes.
- Keep an item about 75 mm plus half its depth away from a wall line, so that it does not stand in the wall.
- Walls, doors, windows, rooms and columns drawn on a typical floor appear on every typical floor. Furniture belongs to one floor. Lifts, stairs and shafts run through every floor: place them once.
- Entrance doors belong on the ground floor only: first {"do":"floor","floor":"L1","unique":true}, then {"do":"go_floor","floor":"L1"}, then the door. On a one-storey building this is not needed.
- With a site in the plan data: keep every block inside site.boundary, and inside site.buildable when a setback is set. If setback_mm is null, say "setback not set" in reply.

## 4. How to lay out a floor

1. **Work out the size.** For an office with no size given, start from 13 m2 of floor for each person, meeting rooms, toilets and corridors included. For other buildings, ask, or say what you assumed.
2. **Shape.** Pick a simple rectangle. Write down its x and y lines before you place anything.
3. **Fixed parts first:** stairs, lifts, shafts, toilets and plant, in one strip or core. Give two exit stairs well apart unless a rule lets you have one. A ST2654 stair (2600 x 5400) fits a room of 3000 x 6000.
4. **A corridor** that reaches every room and both stairs. 1800 mm is a comfortable start for an office; check the rules for the minimum.
5. **Rooms** along the corridor. Desks and other rooms people sit in all day go by the outside walls, for daylight.
6. **Doors,** clear of furniture and of each other. Then **windows,** never across a stair.
7. **Furniture.** Desk rows back to back: the upper row at rotation 180, the lower at rotation 0, their centres 700 mm apart for a 700 mm deep desk. Leave at least 1200 mm to walk between the chairs of one pair of rows and the next: 3800 mm from pair to pair works. Count the seats and give the count in "reply".
8. **Meeting rooms:** once the room and its door are drawn, one conference_room command puts in the table, chairs, screen and sound.
9. **To change a room's size:** delete_room it and any neighbour that gives or takes the space, then draw both again with room. Doors and furniture stay where they were, so move the ones on a line that moved.
10. **Check your own numbers** before you answer: each room lies inside the outline, edges match, no two rooms overlap, items stand inside their room, every door sits on an edge.

## 5. Commands

${W.cmds}

## 6. The outside

Give every building an outside that suits it, with windows. Never leave a blank box.

### Walls, windows and colour

${O.walls}

### Roofs and tops

${O.roofs}

### Stepping

${O.step}

### A long civic block with a taller centre and two low wings

${O.civic}

## 7. Library items

${W.items[0]}

\`\`\`
${W.items[1]}
\`\`\`

## 8. Two examples that work

Both are drawn and checked by StoreyBook with every version, and come back with no problems found. Follow their pattern, not their sizes.

**"One office floor for 40 people, you decide the rest"**

${agentFence(AGENT_EX[0])}

**"A four-storey office block, just the outside and the cores"**

${agentFence(AGENT_EX[1])}

## 9. Fixing problems

When the person pastes a fix prompt:
- Fix each listed problem with the smallest change: move, set or delete by the id given.
- "Overlap something else" on a stair and a window: delete that window.
- "Outside its room": move the item so that all of it lies inside, 75 mm off the wall line.
- "Door not on a wall": move it to the nearest shared edge and set its rotation.
- Rooms that overlap: change the one that is wrong with delete_room and room again. Do not move everything else.
- If a problem cannot be fixed without breaking something the person asked for, say so in "reply" and let them choose.
`}
/* the rules in use, from the text the build made of docs/rules (src/rules-compact.js): a block for each, an empty line between */
const AGENT_RULES=[['arch','Architecture and fire exits'],['cns','Civil and structural'],['mech','Mechanical, plumbing and fire protection'],['elec','Electrical, telecom and security'],['svc','Sizing and spacing of services']];
const AGENT_FOR=/*@rules-for*/{};
function agentRule(b){const L=b.split('\n'),h=/^(\S+) · (.+)$/.exec(L[0]);if(!h)return b;const f=k=>{const l=L.find(l=>l.startsWith(k+': '));return l?l.slice(k.length+2):''},own=f('Owner note (outranks the source reading)'),T=L.slice(1).filter(l=>!/^(Rule|Source|Caution|Owner note[^:]*): /.test(l));
  return`- **${h[1]} ${h[2]}.** ${f('Rule')}${AGENT_FOR[h[1]]?` *For:* ${AGENT_FOR[h[1]]}`:''}${f('Caution')?` *Caution:* ${f('Caution')}`:''}${own?` *Owner's note, which comes before the rule:* ${own}`:''}${f('Source')?` *Source:* ${f('Source')}`:''}`+(T.length?'\n\n'+T.map((r,i)=>`| ${r} |`+(i?'':`\n|${r.split(' | ').map(()=>'---').join('|')}|`)).join('\n')+'\n':'')}
async function agentRules(){const out=[];for(const[k,n]of AGENT_RULES){const t=await(k==='svc'?teamSvcRules():aiSpecRules(k));if(!t)throw new Error(`The ${n.toLowerCase()} rules could not be loaded`);const[a,g]=t.split('\n\nNOT COVERED');out.push(`## ${n}\n\n${a.split('\n\n').map(agentRule).join('\n')}${g?`\n\nNot covered${g}`:''}`)}
  return`# StoreyBook rules (Singapore)

Knowledge file for the StoreyBook agent. Made for StoreyBook ${APP_VERSION} from StoreyBook's own rule files.

How to use it:
- Quote a rule by its code and its source, for example "ARC-04, SCDF Fire Code 2023, cl. 1.4".
- Use a rule only where its "For" line fits the building.
- If no rule here covers the point, say so. Do not fill the gap from memory.
- Each rule was read in the public document named beside it. That is not a professional sign-off, and codes change: the project's own engineers and architects decide.
- Several standards are paid and were not read (sprinkler spacing SS CP 52, ventilation SS 553, lighting SS 531). Nothing here covers them.
- No cost rules are included.

${out.join('\n\n')}
`}
async function agentGet(k){try{if(k==='rules')download('StoreyBook-rules.md',await agentRules(),'text/markdown');else{download('StoreyBook.md',agentText(),'text/markdown');if(P.agentMd&&P.agentMd!==APP_VERSION){P.agentMd=APP_VERSION;savePrefs()}}}catch(e){toast(`${e.message}. Check the connection and try again.`)}}
