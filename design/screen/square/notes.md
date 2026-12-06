# Square board, round 1: the tile's shape (2026-11-22)

Martin, 2026-11-22: "the hexagonal one looks nicer and much less 'default', it's just that there were a bunch of problems with it"; the rules pick the board ("the rules and gameplay should take priority. 100% agree"), and he wants to see the square board as a real candidate before choosing. Why the rules point at the square: `game/docs/design.md`, "The board and the screen".

The question of this round: can a board where each tile has four neighbours look as un-default as the hex board did? The rules fix only that each tile touches four others across a side and that four tiles meet at a corner (a region). The tile's outline, the gaps and what stands on a region's corner are free.

Locked: the 4x4 grid, the camera (tilt 40 degrees, the game's perspective), creatures standing on their tiles, the strength under the creature in Martin's numerals, team colours, the food balls and their trails, the pieces beside the board where he arranged them.

Free: the tile's outline, the gap between tiles, the region's stone.

Changed in every direction, as the starting point:

- The tile is 144 px (was 120); the food balls keep their size.
- A held tile is the team's wood at the tone the hex token's window had (blue about 56/69/87, red about 77/44/39 on his screen), not today's flat colour (red 117/69/59). Martin's "toned down ... to basically what it was before" is read as this; it is a reading.
- Where a card may go is the tile's own outline in the cream every legal place uses.
- The card is a portrait rectangle, the same in all directions, from his words: "the cards be like oval portraits, and then what comes out of them is like the creature itself", "the squares are already on the board from the beginning. They just get colored by your team when you land on them". Cost top left, the strength under the creature as on the board, name, text. A first draft: the card gets its own round.
- A leader beside the board is its creature on a tile; decks and the opponent's hand are card backs in the team's wood. Mana stays the gold hexagon.

Directions (`index.html`, keys 1-7, states q w e r):

1. `square`: squares edge to edge, a hairline between them. The chessboard, as the baseline.
2. `rounded`: rounded squares with a gap: today's look, larger and thick.
3. `octagon`: the corners cut. A hole opens where four tiles meet, and the region's stone lies in it.
4. `round`: round stones touching. The region's stone lies in the gap between four of them.
5. `slab`: one board of stone with a well sunk for each tile; a held well is inlaid in the team's wood.
6. `paths`: round clearings joined by paths to their four neighbours, a region's stone inside each ring of four.
7. `stones`: hand-cut flagstones, no two alike.

Key 8 shows the hex board as it is in the game today, for comparison (another position, one picture).

States: `rest` (your turn, nothing picked), `read` (a card in hand hovered), `place` (a card picked up and held over a tile: every legal tile outlined, the creature shown where it would land), `piece` (an enemy on the board hovered: its card beside it).

Not in the pictures: the last-plays column left of the board (it would show the rig's own practice match, not the crafted position). On the card the strength sits in a dark disc, on the board it is the bare numeral on the tile: two drawings of one number, left for the card's round.

Surfaces are the game's existing paintings (the hex tile's sand, the token's team wood, the menus' slab) laid out by code; a painting replaces each once a direction is picked.

Martin's verdict, 2026-11-22: "it's definitely octagon" (`octagon/`). The rig that rendered this round has since moved on to the card round (`card/notes.md`); this round's stylesheet is in git at 6ac376b.
