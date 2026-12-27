# Starting values

Figures the owner chose for StoreyBook where no Singapore rule gives one. **They are not rules.** They are kept here, and not in `docs/rules/`, so that nobody mistakes one for the other. The app says "a starting value" wherever it shows one, with its source.

| File | What it holds |
|---|---|
| lifts.md | How many passenger lifts a building has |
| toilets-and-showers.md | How many toilets, urinals, basins and showers a floor has |

- One block for each figure, plain statement first, its source under it, and a line for the owner's note.
- The tables are what the app reads. Change a number in a table and the next build uses it. Nothing else has to be changed.
- `node test/tools/lifts-suite.mjs` and `node test/tools/toilets-suite.mjs` say if a table can no longer be read. The build stops too, and names the line.
