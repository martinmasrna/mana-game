# Den, round 4: the mouth

Round 3 reaction (Martin, 2026-11-22): the frame was "a bit too much chrome just for a single effect"; and the target is not the leader: "you aren't really attacking the hero/leader himself ... but more a base/den/whatever of the entire team". He pointed at the old den: "it served as food counter and yet it was immediately obvious that you can put animals there".

The old dens, rendered from git (the last commit before mana, classic board and hex board). Agent's reading of why they read as a place to go:

1. It was a hole: a cave mouth in the ridge (on the hex board, an empty socket a piece's size). An opening invites a piece in.
2. The board's paths ran into it: the trails from the end crossroads bent to the mouth, so being connected was something you could see.
3. The food was its stock: fruit in pits on the same ridge as the mouth, one object, so a raid takes from that pile.
4. It was terrain past the field's edge, not a tile and not UI.

This round is one grey-box design from those four: past each base row a low mound (terrain, the team's rim), a dark mouth cut into its side facing the board, three trails from the base tiles' far tips into the mouth, the food count and income on the mound's crown. The board's hexagon is untouched. A legal raid draws the tiles' cream outline around the enemy's mouth. The leader token (today also the power button) and the mana pips stay beside the den, as in the game now.

States: neutral, card selected, endgame (28 +3 against 2 +0), empty (0).

Round 4 reaction (Martin, 2026-11-22): "we can try this cause I'll need to see this painted to judge"; trails thin, "they don't need to be crazy thick".

Painted pass: the mound is `den.png`, cut from `paint/den_1.png` (one of three generations by Sol's image tool, prompt in `paint/log_den.txt`, the tile and a token as style refs). The same painting serves both sides; yours is it flipped, so its light comes from below (a placeholder until a second painting). Team ownership is a thin team-coloured edge on the cut-out, open. Trails 5 px.

Painted pass reaction (Martin, 2026-11-22): the team colour "is invisible", the food counter "is now getting completely lost", and the earth mound lacks contrast with the board: "why not just make it stone-colored?"

Second pass: the mound repainted as grey stone (`paint/stone_1.png`, an edit of den_1 with the old board's ridge boulders as the material ref, `paint/log_stone.txt`). The food count moved into the old dens' team gem (`static/kit2/gem_a/gem_b.webp` with the `gemnum` digits) on the mound's crown, income beside it: one object carries both the team and the count. The cut-out's team-coloured edge is gone.
