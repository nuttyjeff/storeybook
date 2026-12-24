# Lessons for the AI, from trial buildings

What hundreds of buildings designed with no AI taught us, so that the paid AI runs start from it. Each lesson is one block: the plain statement first,
then the evidence from the trials, then the rule it rests on, if any. Only lessons the trials support are here.

A line that starts "For a connected AI (in use in the trial)" is what the AI Connector's guide passes on to a person's own AI, word for word (the build reads it here).
Take the words "in use in the trial" out of a line and it is no longer sent.

How the trials are made: `node test/tools/trial-suite.mjs run <out> --sets office,military --n 152` (seed 1) writes briefs the way a client would,
designs each one with StoreyBook's own steps (the floor planner, then structure, air, water, drainage, sprinklers where a rule asks, power, light)
and no AI, and scores it with the marks of `test/tools/team-suite.mjs`. A run of 304 buildings takes about 65 minutes of designing, and 1.5 to 3 hours
of wall time when the machine is shared. `summary` groups the points lost by cause; `compare` shows each building before and after a change.

Round 1 (22 Dec 2026): 152 offices and 152 military buildings, before and after the fixes of round 1.

| Set | Mean before | Mean after | Rooms the brief names, drawn before | After |
|---|---|---|---|---|
| Office | 92.8 | 93.4 | 355 of 358 | 355 of 358 |
| Military | 96.2 | 95.6 | 1,018 of 1,782 (57%) | 1,661 of 1,782 (93%) |

Most of the office gain is not a gain: one building's browser stopped in the first run and scored 0. Without it the offices went from 93.4 to 93.6.
These figures are from before the drawing sets, typed changes, structure and plant rooms were merged.

The military mean went down while the rooms drawn went up from 57% to 93%: dormitories, dining halls, lecture theatres, pharmacies, armouries and drill
sheds that were left out before are now drawn, and their air, power and escape are now there to be marked. The marks do not count rooms the brief named
and the plan left out (see "What the marks do not see" at the end).

Sources: only the public Singapore codes already in `docs/rules/` (SCDF Fire Code 2023 for occupant load, travel distance and exits, rules ARC-04,
ARC-41, ARC-42 and ARC-45; the BCA Code on Accessibility for the accessible washroom, ARC-20 and ARC-60; PUB and NEA through the plumbing rules). No
military requirement, security distance or protection figure is used anywhere: none is public, and the questions about them are for the owner.

## Offices

### Call the floor planner once for the whole building
Ask `plan_floor` for every floor at once, with the storeys, the size or area, the people and the rooms; do not place rooms one by one.
- Evidence: in the 152 trial offices the planner placed 3,075 of the 3,154 rooms it was asked for (97.5%), and 148 of 152 buildings had no must-fix
  finding from the architecture review. It is one command instead of hundreds, so it also saves the most tokens of any lesson here.
- Rule: the planner applies ARC-04, ARC-13, ARC-41 to ARC-45 and ARC-60 itself.
- For a connected AI (in use in the trial): call design once for the whole building, with every storey, the size or area, the people and the rooms. Do not place rooms one by one.

### No headcount: leave it out, do not guess one
When the user gives a floor area and no number of people or rooms, call `plan_floor` with `"use":"office"` and no `people`. The planner fills each floor
with as many desks as rule ARC-04 counts on it, and says so.
- Evidence: before round 1 such a brief stopped the planner, so no rooms and no plumbing were drawn: the 6 trial offices that lost plumbing this way scored 89.3.
  After the fix they score 94.7.
- Rule: ARC-04 (SCDF Fire Code 2023, Table 1.4B: 10 m² a person for offices).
- For a connected AI (in use in the trial): if the person gave a floor area and no number of people or rooms, leave people out. StoreyBook fills the floor by its own rule and says so.

### Allow about 12 m² of floor a person or more
Below about 12 m² of gross floor a person, desks are left out.
- Evidence: of 39 trial offices at 10 to 12 m² a person, 8 (21%) were short of desks by more than 5%; at 12 to 15 m² it was 6 of 69 (9%), and over
  15 m² 1 of 23.
- Rule: none. The desk spacing is a starting value in the planner, not a rule.
- For a connected AI (in use in the trial): below about 12 m2 of floor a person, expect desks to be left out, and say so. This is an observation, not a rule.

### An L-shaped or narrow floor needs one part at least 12 m deep
The core, its corridor and one row of rooms need about 12 m of depth. On an outline whose widest part is narrower, nothing is planned.
- Evidence: 3 of 34 trial offices on an L outline had arms 10 to 11 m deep and were not planned at all (score 72 each).
- Rule: none; this is how the planner sets out a core.
- For a connected AI (in use in the trial): a floor needs one part at least 12 m deep for the core, its corridor and a row of rooms; on a narrower one nothing is planned.

### An existing floor is planned as a tenant floor
For a fit-out of a floor that exists, pass `"tenant":true` with its size: the planner draws no new core (the stairs and lifts are there already), only rooms, corridors and doors.
- Evidence: the 35 trial fit-outs scored 96.5 on average, the best of any kind of office in the trials.

## Military buildings

The building types tried: headquarters and administration block, accommodation block (barracks), cookhouse and dining hall, medical centre, training
and lecture block, stores and workshops, guardhouse, and a combined camp block, 19 of each.

### Give the rooms as the client says them, with the count and the beds or seats
`{"name":"Dormitory","qty":12,"seats":16}` (seats are beds), `{"name":"Dining hall","qty":1,"seats":300}`, `{"name":"Lecture theatre","qty":2,"seats":100}`,
`{"name":"Armoury","qty":1}`, `{"name":"Drill shed","qty":1}`. Words such as "16-bed dormitories for 192 servicemen", "a dining hall seating 300" and
"a common room and a store on each floor" are read the same way.
- Evidence: before round 1 the planner did not read dormitories, dining halls in "a cookhouse and dining hall seating 300", lecture theatres,
  pharmacies, armouries, drill sheds, or "on each floor" at the end of a list: 1,018 of the 1,782 rooms the briefs named were drawn (57%). After the
  fix, 1,661 (93%).
- Rule: none. Their sizes are starting values (below), not rules.
- For a connected AI (in use in the trial): give each room by the name the person used, with how many (qty) and the seats or beds in each (seats).

### A room bigger than about a quarter of the floor does not go in
The planner sets rooms out in rows along the corridors. A lecture theatre or a hall over about a quarter of the floor area needs a floor of its own,
or a larger floor; say so to the user rather than leave it out silently.
- Evidence: lecture theatres at 2.5 m² a seat (starting value) were drawn in all 9 trial buildings where the theatre was at most 26% of the floor,
  and in 1 of 10 where it was 28% or more. Dining halls at 1.5 m² a seat were drawn in all 5 trial cookhouses where the hall was at most half the floor
  and in none of the 14 where it was more.
- Rule: none.
- For a connected AI (in use in the trial): a room of more than about a quarter of the floor is left out. Give it a floor of its own or a larger floor, and tell the person.

### An accommodation block is planned as a dormitory
The planner treats "accommodation", "barracks" and "dormitories" as SCDF's purpose group for hotels, hostels and dormitories: 30 m of travel with two
ways out and no sprinklers, and corridors of 1,500 mm. A long floor may need more than two stairs.
- Evidence: 2 of 19 trial accommodation blocks were still 0.6 to 1.7 m over the 30 m walk after the planner's own stair search.
- Rule: ARC-41 (SCDF Fire Code 2023, Table 2.2A), ARC-43.

### A stores and workshop building is industrial
The use named first in the words sets the rules: "a stores and workshop building with offices for 20" is industrial (30 m walk without sprinklers),
not an office.
- Evidence: before round 1 the 19 such trial buildings were planned as offices. After, they are industrial, and 4 of 19 are 2 to 7 m over the 30 m walk:
  the planner's own estimate of the walk differs from the review's on large open floors (a fault in the planner, on the backlog).
- Rule: ARC-41.

### Starting values the planner uses for military rooms (not rules: the owner may change them)
- Dormitory: 4.2 m² a bed, the floor area SCDF counts a dormitory person by (ARC-04), used here only as a size; 12 beds when the brief gives none.
- Dining hall: 1.5 m² a seat, SCDF's figure for a restaurant (ARC-04), used here only as a size.
- Drill shed: 300 m². Workshop: 150 m². Armoury: drawn as a store, 10 m², with no security fittings.
- Lift count: from the number of people (a starting value already in the planner); where that many do not fit in the core, one fewer is drawn and the
  plan says so.

## What the marks do not see

These are faults of the marking, listed so that a high mark is not read as a good building. The marks were not changed.
- Rooms the brief names and the plan leaves out are not counted. Military buildings scored 96.2 when 43% of the named rooms were missing.
- Desks are not counted: a trial office with 0 of 128 desks scored 97.
- Toilets have exhaust grilles, but only supply and return terminals count as air: every building loses about 2 points for "rooms with no air", nearly
  all of them toilets and electrical rooms (in round 1: 2.1 points a building on average, the largest single cause in both sets).
- How the rooms are arranged, daylight and the walk inside a room are not measured.
