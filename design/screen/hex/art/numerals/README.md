# The token's numerals

The strength number on the hex token's drawer, 0 to 20, one SVG each: Martin's own monoline digits, tuned digit by digit in the rim tool (https://claude.ai/artifact/HFzUVZK5hBKxwbHgmUcrhf, Digits tab) on 2026-11-18.

How to place one:

- The SVG's origin (0, 0), the centre of its viewBox `-1 -0.6 2 1.2`, goes on the centre of the drawer hexagon.
- 1 unit is the height of a one-digit number, and that is 50% of the drawer hexagon's height. Draw the SVG 1.2 units tall: its height on screen is 0.6 × the drawer's height.
- The numbers are already optically centred and two-digit numbers are already set (digit width 58, space 12, 96% of the size of one digit); place every file the same way.
- Strokes are cream `#ece3cd`, round caps and joins, stroke width 0.14 of a digit's height.

`numerals.json` holds the same strokes as data with the settings they came from. The files are written by the tool itself (its drawing code run against a recorder), so they match the tool exactly; to remake them after a change in the tool, rerun that export.
