# Den, round 1: what the den is on the board

Martin, 2026-11-22, on the enemy den: "it isn't clear, like not at all, that I can place a unit there." He chose that the den becomes part of the board.

Locked: the 19 tiles, the pieces, team colours, the food dot and count, the leader left of each den and the mana pips right of it. Free: the den's shape and how it joins the board. The dens are grey-box (structure, no material); the board is drawn flat at 92 px tiles so a den fits at each end on a 1512 x 760 window.

Better means: with a card selected, a first-time player sees that the enemy's food is somewhere a piece goes.

States in every direction: neutral, card selected (legal tiles outlined; the enemy den lit with the same outline), raided (your piece in their den), empty (their den at 0).

Directions (`index.html`, keys 1-8, states q w e r):

1. `big-hex`: a hexagon 1.6 tiles wide at the end of the base row: one more, larger tile.
2. `den-row`: one more row behind the base: two den tiles, each touching two base tiles, joined into one chamber.
3. `pit`: a sunk hollow whose near edge is the base row's own zigzag.
4. `three-mouths`: a small team-framed hollow behind each base tile (the earlier hex board's den, `static/hex/den_a/b.webp`); the food between them.
5. `ground-plate`: the board stands on one ground that runs on behind the base row into a chamber dug into it.
6. `gate-arc`: an arch as wide as the base row closing the board's end.
7. `giant-token`: a long hexagonal token in the team frame, as wide as the base row: the den is a piece.
8. `socket`: a chamber holding an empty tile-shaped socket, a place sized for one piece, the food beside it.

One change across all eight: the lit den uses the tiles' cream legal-place outline. Today it lights gold while tiles light cream, two codes for one meaning.
