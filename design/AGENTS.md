# Animal Kingdom design

The sources the game's board pieces are exported from. The game is the repo around it (`../docs/STATUS.md` says where it stands). These are the files the design repo tracked on 2026-12-06; its history is in `~/Work/fun/archive/animal-kingdom-design` (github.com/martinmasrna/animal-kingdom-design). Only the masters listed here are images worth keeping; other images are local scratch.

- `screen/hex/art/rimtool/`: the rim tool Martin set the token in (`rim.src.html`): the team-coloured frame and its stone and wood materials.
- `screen/hex/art/numerals/`: his numerals 0-20, drawn on the piece's drawer.
- `screen/hex/standin/fig/`: the stand-in figure standing in each card's token. How a new one is painted, the prompt included: `screen/hex/standin/PROMPT.md`.
- `screen/kit/hextoken/export.py`: turns the three above into the game's `static/hex/` (`../.venv/bin/python screen/kit/hextoken/export.py`, run from `design/`).
- `screen/kit/sqtile/`: the square board's tiles and region stones: their paintings (`src/`) and `export.py`, which turns them into the game's `static/sq/`.
- `screen/square/`: the rounds the square board's look came from, and the rig that renders a mockup from the real client (`rig/`, `notes.md`).
- `screen/ranked/`: the grey mockup ranked's screens were built from (the ranked screen, versus, a match's ending, the leaderboard), with what Martin said to each round (`greybox/notes.md`).
- `cards/wisp_sheet.png`: the placeholder sheet the mana cards' figures were cut from.

## Decided, keep

- The game is set in a world of our own, not on Earth (Martin, 2026-11-19); its cards are not traditional Earth animals (Martin, 2026-11-20). What they are instead is open.
- The board runs bottom to top on every device, your side at the bottom (Martin, 2026-11-17: "bottom to top 100%"). The camera may tilt (2026-11-20).
- Open: the board's grid (the 4x4 of squares on staging, or the 19 hexagons the tokens here were made for) and with it the card's shape. Martin's words and reasons: `docs/design.md`, removed 2026-11-27 and in the history, "The board and the screen".
- Team colours: blue you, red opponent, one measured hue per team on every piece (blue about h213, red about h9), Martin, 2026-11-18.
- Image generation paints surfaces and pieces; code only places, masks and composes them, never draws a visible surface itself.

## Working with Martin

Own the whole pass and bring one finished result. Judge renders at the real 2x scale before showing. Clear beats clever; state, never hints; contrast, not more colour; one plain legible serif. He judges the whole screen as one image, and he judges every picture himself: show every one, pick none, praise none. Open things in his browser rather than sending files.
