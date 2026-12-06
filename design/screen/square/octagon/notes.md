# Octagon: the corner cut (2026-11-22)

Martin on round 1, 2026-11-22: "it's definitely octagon the only question is how big the cut off corners should be". A reaction to the round, not recorded as settled.

Locked: everything round 1 held, and the octagon. Free: one knob, how much of the tile's side each corner loses.

`index.html` is a slider over fifteen cuts from 6% to 35% (24% is round 1's; 29.3% is the regular octagon, all eight sides equal), each photographed from the real client at rest and with a card held over a tile. The region's stone always fills the hole the four cuts leave (a square on its point, the hole's side less a 4 px joint each side), so the one slider moves the tile's outline and the stone's size together.

Martin's pick, 2026-11-22: "let's make it 12%". Built into the game for the square map (`game/animal_kingdom/web/static/mana.css`, the `#board.sq` rules; `board.js`).

The surfaces (`paint/`, each log holding its prompt): `sand_1.png`, `sand_2.png`, two sheets of nine sand tiles painted by Codex to the 12% template (`ref_grid.png`), and `studs_1.png`, `studs_2.png`, the region's stone in grey and as each team's gem. `../../kit/sqtile/export.py` cuts sixteen tiles to the exact outline, tones them to the hex board's sand, stains the same sixteen in each team's colour and writes the game's sheets. The team tiles are a stain of the sand painting, not a painting of their own, so a tile keeps its marks when a creature lands on it.

Rendered with `CUTS=6,8,10,12,14,16,18,20,22,24,26,28,29.3,32,35 STATES=rest,place node rig/shots.mjs octagon` (see `../notes.md`).
