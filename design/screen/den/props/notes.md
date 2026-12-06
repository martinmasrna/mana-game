# Den, round 5: three dens

Round 4 reaction (Martin, 2026-11-22): "stop giving me these low-effort suggestions that I have to micro-correct every time". The raid-legal outline was "almost invisible ... what's the point of all that stone around the cave opening if it's just going to be empty chrome?"; the "+2" was "just bolted UI in the middle of nowhere"; with no orange orb, "these numbers 9 and 22 might mean something completely different than the food score". He asked for three distinct, polished proposals.

Shared by all three, from those verdicts (agent's reading):

- The food is shown by the game's own food orb (mana.css `.fdot`, the dot food flies in as), with the count on it.
- When a raid is legal, the whole den is the target: its painted silhouette takes the tiles' cream outline (an SVG dilate of its alpha), so all the stone around the mouth lights.
- Next turn's income is part of the food, never a loose label.
- Stone, so the den stands apart from the sandy tiles. Thin trails from the base tiles' far tips run into the den.

The three differ in what the den is and where its food lives:

1. `hoard`: a stone burrow; the food orb lies in its mouth and lights the cave from inside (brighter the fuller it is, dark when empty). Income: a smaller unripe orb at the food orb's shoulder holding "+N". Paintings `hoard/burrow_down.png` (theirs) and `burrow_up.png` (yours, mouth toward the board).
2. `larder`: a long stone ridge with the mouth in its middle and six pits of five, one small orb per food up to the 30 that wins; next turn's income as faded orbs in the next places; the count on an orb at the ridge's centre. The race to 30 is visible as how full the larder is. Paintings `larder/ridge_down.png`, `ridge_up.png`.
3. `nest`: a ring of stones around a hollow seen from above (one painting serves both sides); the food orb lies in the hollow and lights it; income as faded orbs resting on the far rim. The smallest of the three. Painting `nest/nest_2.png` (of three).

States: neutral, card selected, endgame (28 +3 against 2 +0), empty (0).

Round 5 reaction (Martin, 2026-11-22): "hoard carries a lot of stone as well ... could we make it a floating, pulsating ball of glowing light? and the more food you have the bigger it gets?"

4. `light`, built from his idea: the den is its food, a ball of light. Its area grows with the food (diameter 34 px at 0 to 110 at 30, by the square root, since size is read by area); the count and next turn's "+N" on it; a slow breath (4.5% over 2.8 s), quicker when a raid is legal, when it also takes the tiles' cream ring; a thin team rim like the pieces' frames; a soft shadow below so it floats; at 0 a dark ember. Code-drawn light for now; a painted version would come after the idea holds.

Light reaction (Martin, 2026-11-22): "Okay much better. Now don't forget that the real board is tilted, so it will need to actually look like a ball, not flat circle."

The page now lies on the game's tilt (board.js TILT: perspective 1400, rotateX 40 deg, about the board's middle), the animals standing out of their tokens as in the game, tiles 100 px. The light floats upright over its spot (an upright layer turned back by -40 deg, like `.mstand`): shaded as a lit sphere (warm core top left, a specular highlight, the far side darker), bobbing 5 px with the breath, its shadow and the light it casts drawn on the ground below it as foreshortened ellipses in the same layer (a ground-plane pool intersected the upright glow and cut it). Your ball sits further from the board than theirs so, nearer the camera, it clears the base row. Hoard, larder and nest were not re-fitted to the tilt.

Reaction (Martin, 2026-11-22): "forget the other 3, we're going with Light. Looks good", with two notes: the board's numerals for the count, and no hard border on his ball.

The count and the income are drawn in the board's numerals (`static/hex/num`, Martin's monoline digits), inked dark on the light. The files stop at 20, so 21 to 30 are set from `numerals.json`'s digit strokes where 20.svg sets its two digits (96%, the first digit at x -0.325, the second at +0.3155): a stand-in until the rim tool exports 21-30 itself. "+N" is a "+" in the same stroke beside the digit. The team rim is gone from every state; the legal raid keeps the cream ring.
