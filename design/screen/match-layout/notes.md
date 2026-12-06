# Match screen layout: round 1 (2026-11-22)

Martin on the column layout: "still looks a bit random and unorganized"; get the basics (layout, visual hierarchy) right from Hearthstone's deeper principles, not its surface; nothing is locked.

Measured on his screenshot: about ten pieces around the board (two mana rows, two leaders, two decks, End turn, four controls, the last plays), none aligned to the board or to each other except the column's left edge; each side's things split up (the ball under the board, its leader 600 px away); a third of the screen empty; the board itself with no edge to attach anything to.

Principles taken from Hearthstone: one bounded object with every piece attached to it; two mirrored halves, each side's things clustered at its edge around its avatar (ours: the den ball), the same item in the same slot on both sides; rank by size and distance from the centre; End turn neutral on the midline; meta controls small in a corner.

Locked: the board (tiles, tilt, size), the balls and trails, both hands, the materials. Free: where leader, deck, mana and End turn stand, and whether the board has a frame.

The round lives in the real client (app.js LAYOUTS, switched with the number keys under ?lay): 1 column (the current), 2 table, 3 bars, 4 flanks, 5 hub, 6 sidebar, 7 hand.

## How it converged (2026-11-22)

- Of the ten preset layouts none won outright. Martin dragged the pieces himself (free layout), then asked for the result laid on the table in perspective, made symmetric, and editable in place (drag, wheel to resize).
- Laid on the table, true perspective made the far side's pieces read as tucked away; equal size on screen made them read as giants (the eye judges size against the far tiles around them). His pick on a live control: 50% evened out.
- Mana shows only the crystals earned, as Hearthstone; decks are full cards face down with the count in the middle (his asks).
- Winner, built into the game: leaders, decks, mana and End turn right of the board, on its plane, mirrored about its centre line. Positions as distances from the board's right edge and centre line in its plane: leader (19, 326) at 134%, deck (130, 132) at 106%, mana (65, 404), End turn (140, 0). App.js drawRail.
