# Tile colours: white and black (2026-11-23)

Martin, 2026-11-23: "I was wondering if we could try making them white and black rather than blue and red. I remember we tried it on the hexagonal board. For some reason we couldn't make it work, but maybe that was back when it was 2D. I feel like now it's worth a try".

`index.html` switches the real client's board (the rig's crafted position, `../rig/shots.mjs` with `REAL=1`) between three colourings of the held tiles and region stones: white and black (rgb 226,222,212 and 40,38,38), pale stone and slate (188,184,174 and 66,68,74), and today's blue and red. Nothing else is changed in the renders: the food balls, lines, deck piles and the End turn button stay blue and red, and the strength numbers stay cream, so they vanish on the light tiles.

The tile sheets were made from the same paintings with `../../kit/sqtile/export.py`'s functions and served through the rig's `assets/` folder for the run; they are not in the game.
