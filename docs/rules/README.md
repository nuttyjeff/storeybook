# Discipline rules

For the discipline specialists in StoreyBook's AI assistant: architecture, electrical and security, mechanical, civil and structural, quantity surveying.

**Status:** approved for use by the owner on 11 Dec 2026, open to change. Rules marked "Not read" are never used.

| File | Rules in use | Not read |
|---|---|---|
| architecture.md | 97 | 1 |
| electrical-security.md | 54 | 1 |
| mechanical.md | 55 | 3 |
| civil-structural.md | 70 | 0 |
| quantity-surveying.md | 44 | 13 |
| **Total** | **319** | **18** |

**services.md** (criteria for ducts, pipes, power and the fire alarm) has a layout of its own, with the approval in each Status line: 46 in use, 10 not used.

**Added on 27 Dec 2026** (approved by the owner; read by an AI, not by a professional): fire protection, MEC-51 to MEC-58, SVC-D42 to SVC-D54, ELE-37 and ELE-38; one staircase, ARC-67 to ARC-80. Later the same day: SVC-D55 and SVC-D56, ARC-81 to ARC-96 (how many people a room counts for, and two more cases of one staircase), ARC-97 (an accessible shower beside each group of showers), and SVC-D44 to SVC-D46 made to follow SCDF's Table 6.3A. On 29 Dec 2026 the same table was taken for one storey of the other uses (SVC-D04, SVC-D43, SVC-D47), and ARC-98 was added (the door of an accessible toilet opens outward). The drafts they came from are kept in `docs/rules-drafts`.

**Homes only** (approved by the owner on 26 Dec 2026, "for now"; read by an AI, not a professional):

| File | Rules in use | Not used |
|---|---|---|
| homes.md | 83 | 7 |

The 7 were not read at source, so they are never used.

## How homes rules are kept apart

`homes.md` is for flats and condominiums, never for an office, a camp, a school or any other building. Ten rules in the other files also have a **Homes** line: what a home needs instead. The rule itself stays as it is for every other building.

A plan can say that it is homes: make the first home, or use the command `homes`. Only then are these rules used, by the checks (`src/app/469-homes-checks.js`), by StoreyBook's specialists and consultants, and by a linked AI (`src/app/468-homes-d-rules.js`). Every other building gets the same rule text to the letter as before. The build stops if a homes number gets into another rule. `node test/tools/homes-rules.mjs` and `node test/tools/homes-app.mjs` prove both. A rule that no drawing can show is listed as not checked, with the reason, in `HOMES_NOT` in the checks file: when you add a rule here, put its number there or in `HOMES_CHECKED`, or the test fails.

## Who owns these files

Each file belongs to its discipline owner. The owner's edit outranks what was read at source. Every file opens with a short "How to edit this file" note.

## How a rule is laid out

One block per rule:

```
#### ARC-07 · Short title

- **Rule:** the rule in plain words, with its number and unit.
- **Applies to:** building use, size, height or condition.
- **Source:** document, edition, clause · link
- **Quote:** "the exact words or figure read in the source"
- **Checked:** Read at source, confirmed. / corrected: the first draft said … / added.
- **Status:** In use / Not read
- **App check:** what the app could measure on a plan, or "Advice only".
- **Caution:** (only where there is one) an edition change, a conflict, something unclear.
- **Homes:** (only where flats and condominiums differ) what they need instead, naming the HOM rule or its own source and link.
- **Owner note:** (for the owner to write in)
```

Keep the labels exactly as written: the app reads them. After editing, run `node test/tools/rules-check.mjs`. It checks the layout and the counts, and changes nothing.

## How they were made, and how far to trust them

1. A first draft from web search results. None of it was read at source.
2. Two passes that opened the official documents and marked each rule confirmed, corrected or not found.
3. A rewrite into this layout, with a count check that no rule was lost.

About one in four first-draft rules was wrong when checked. "Read at source" means an AI agent read the document and quoted it. That is strong evidence, not a professional sign-off; the owner's review is the sign-off. Codes change: each rule names its edition and is rechecked when its code is reissued.

## Why 18 are not read

- **Paid Singapore Standards** (SS 531 lighting, SS 553 ventilation, SS 608, SS 636, CP 97, SS CP 80). Only the owner's copies settle these.
- **Cost publishers out of reach or behind a login** (SJ Group, Turner and Townsend, JLL, Lee and Co, SISV's and BCA's quarterly tender price indices), EMA's licensing pages and ECDA.

For cost, RLB is the only publisher whose current Singapore-dollar rates were read in full. Arcadis now publishes Singapore rates in US dollars only.

## Cautions the owners should settle first

- **CNS-26** fire engine access road load: stated only for buildings up to 10 m; the quoted table has higher loads for taller bands.
- **CNS-67**: a more-than or less-than sign was lost when the text was taken from the PDF.
- **MEC-26** refuse output: 30 for retail and 200 for restaurants, with no unit recorded.
- **ARC-11**: called corridor widths in the notes, but the source table is titled "Minimum width of exits".
- **Toilets (architecture):** NEA's text asks for at least one male and one female WC in every listed place; its tables allow one unisex WC for the smallest malls and food places.

## Rules the AI has not been scored on yet

When a rule file changes, the app's own layouts, checks and cost plan, and the design team, follow it at once. The AI specialist in the chat is different: a change to what it reads is scored first. If `docs/rules/scored/<discipline>.txt` is there, that is the text the specialist was last scored on, and it keeps using it until the new text is scored (Monday runs, `SB_AINEXT=1`). The build prints HELD for each such file. After scoring, delete the `.txt` file and the AI follows the rule file again.
