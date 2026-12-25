# Corners: one size for each kind of thing

The same kind of thing has the same shape on every screen size, in light and in dark. No other size may appear.

| Kind of thing | Corner | Name in the styles |
|---|---|---|
| Buttons, boxes of one line that you type in or choose from, chips, tabs, switches | full pill | `--r-pill` |
| Panels, menus, sheets, dialogs, the assistant, and a box in a panel that holds buttons or fields | 24 px | `--r-sheet` |
| Messages, keys to a drawing, the bar over the 3D view | 20 px | `--r-l` |
| Tool buttons in the bar and in the phone's Draw and More sheets | 18 px | `--r-tool` |
| Rows in a list, text boxes of several lines, notes and small boxes | 16 px | `--r-m` |
| Colour squares, key caps, cells in a table | 6 px | `--r-s` |

Round things (the send button, a round icon button, a dot) are circles, 50%.

Rules that go with it:

- **A button whose words take two lines** uses 24 px. Up to 48 px high that is still a full pill.
- **In the corner of a panel** a thing stands as far in at the side as at the top or bottom. On a desktop that is 6 or 8 px. On touch, where buttons are 40 px or more, it is 14 px, or 6 px in a panel without an outline.
- **Tick boxes and round choices** are 18 px on every screen, in the middle of the first line of their words, 8 px from them. On a touch screen the box and its words together are one target, 44 px high.
- **The knob of a switch** is in the middle of its height, and as far from the end as from the top.
- **A panel as wide as the screen** has no corner where it meets the edge of the screen.
- **Exceptions:** the logo keeps its own 12 px (`--r-logo`), a colour key of 11 px keeps 3 px, a person's own message to the assistant has one 6 px corner, and the opening book is a picture with its own shapes.

The sizes are set once, at the top of `head.html`. `test/release/checks/build.mjs` (b14) refuses a size written by hand. `test/tools/corners.mjs` opens the screens and measures them; the checks `s-corners` and `p-corners` run its main screens.
