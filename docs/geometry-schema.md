# Geometry schema (drawing import)

The AI proxy's `POST /api/ai/import` (`functions/api/ai/[[path]].js`, a Cloudflare Pages Function) reads a floor plan drawing and returns its structure as the JSON below.
StoreyBook's importer (`geoCommands` in `app.js`) builds one floor from it and stacks it to the number of floors asked for.

Two readers produce this JSON: the drawing-reader agent (a Claude Managed Agent session, the default) and the direct
Opus reader (`IMPORT_MODE=messages`). Both must follow this schema; StoreyBook reads nothing else. The agent's job is
started by `POST /api/ai/import`, which answers `{ "job": "sesn_...", "status": "running" }`; `POST /api/ai/import/status`
with `{ "job" }` answers `{ "status": "running" }` until it is done, then the response below with `"status": "done"`, or
`{ "status": "failed", "message" }`.

## Response of POST /api/ai/import

```json
{
  "geometry": { ... see below ... },
  "scale_source": "dimension",
  "confidence": "high",
  "issues": ["2 wall ends do not meet another wall, for example at 12.4 m, 0 m from the top-left corner."]
}
```

| Field | Type | Meaning |
|---|---|---|
| `geometry` | object | The traced structure, below. |
| `scale_source` | `"dimension"`, `"scale_bar"`, `"overall"`, `"assumed"` or `"you"` | Where the scale came from. `assumed` means no dimension, scale bar or written overall size was found and the size is a placeholder. StoreyBook sets `you` after Fix scale. |
| `confidence` | `"high"`, `"medium"` or `"low"` | How clearly the drawing could be read. Always `low` when the scale is assumed. |
| `issues` | string[] | Problems found by the geometry checks and by the reader's own check (the agent's, or the direct reader's second call). Empty when none. |

## geometry

All lengths are in metres. The origin is the top-left end of the traced walls; x grows to the right and y grows
downwards, as in StoreyBook.

```json
{
  "version": 1,
  "units": "m",
  "walls": [
    { "a": [0, 0], "b": [24, 0], "thickness": 0.25, "exterior": true }
  ],
  "columns": [
    { "at": [8.4, 0], "size": 0.6, "round": false }
  ],
  "openings": [
    { "type": "door", "at": [12, 16], "width": 0.9 },
    { "type": "window", "at": [4, 0], "width": 1.5 }
  ],
  "grid": [
    { "label": "A", "axis": "x", "at": 0 },
    { "label": "1", "axis": "y", "at": 0 }
  ],
  "rooms": [
    { "name": "Office", "at": [6, 8] }
  ],
  "scale": { "source": "dimension", "note": "The dimension \"24000\" along the top.", "value_m": 24 },
  "image": { "w": 1600, "h": 1131, "m_per_px": 0.0187, "origin_px": [112.5, 96] }
}
```

| Field | Type | Meaning |
|---|---|---|
| `version` | 1 | Schema version. |
| `units` | `"m"` | Always metres. |
| `walls[]` | `{a, b, thickness, exterior}` | One straight wall each, as its centre line from point `a` to point `b` (`[x, y]`). Walls that meet share the point where they meet. `thickness` in metres (0.25 outside, 0.15 inside when the drawing does not say). `exterior` is true for outside walls. |
| `columns[]` | `{at, size, round}` | Structural columns: centre point, side or diameter in metres (0.6 when not read), round or square. |
| `openings[]` | `{type, at, width}` | Doors and windows: `"door"` or `"window"`, centre point, width in metres (0.9 for a door and 1.5 for a window when not written). |
| `grid[]` | `{label, axis, at}` | Structural grid lines: bubble label, `"x"` for a vertical line at x = `at`, `"y"` for a horizontal line at y = `at`. |
| `rooms[]` | `{name, at}` | Room names as written and where. They name the rooms StoreyBook makes from the enclosed spaces. |
| `scale` | `{source, note, value_m}` | How the scale was set: the source, a sentence for the user, and the real length of the dimension or scale bar used. |
| `image` | `{w, h, m_per_px, origin_px}` | How the geometry lies on the drawing: the picture's size in pixels, metres per pixel, and the pixel at the geometry's origin. A point `[x, y]` in metres is at pixel `origin_px + [x, y] / m_per_px`. StoreyBook uses this to draw the traced walls over the drawing, to lay the drawing under the plan, and to rescale after Fix scale. |

## What the importer builds

`geoCommands(geometry, {floors, ftf, dx, dy})` returns StoreyBook commands (the same commands the AI assistant uses):

- one wall per `walls[]` item, at its thickness;
- one column per `columns[]` item, shared by every typical floor;
- a door at each door opening, turned to lie along its nearest wall;
- windows along the outside walls when the drawing shows any (the standard window spacing, not each traced position);
- the structural grid, when there are at least two lines in each direction (lines only; columns come from `columns[]`);
- floors added on top until the building has `floors` floors, each `ftf` metres floor to floor (3.2 by default, editable
  before building). New floors are typical floors, so they share the walls, columns, doors and windows. No furniture.

Slabs come with every floor. Rooms: StoreyBook traces the new building's outline, cuts it into the spaces its walls enclose (slivers along
wall faces left out), and adds a room for each, named from the `rooms[]` labels that fall inside it (two or three labels in one space
are joined, as in "Dining / family"; a space with none is named "Room"). A space whose walls were not all traced is part of its neighbour.
