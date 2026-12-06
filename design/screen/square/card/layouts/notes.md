# The card, round 2: its layout from the ground up (2026-11-22)

Martin on round 1 (`../notes.md`), 2026-11-22: "these are more or less the same variation every single time"; "the same card just stretched to be made a bit taller is not really an entirely new layout"; "if we're discussing cards, then we need to see them even outside the board"; "now that we got rid of this hexagonal thing, it's time to like properly get the layout down from ground up"; "there's a good argument to be made that strength number should go to the top right corner".

What went wrong in round 1 (Claude's reading): its six directions moved the parts of one draft around instead of starting from how the genre's games lay a card out, and it showed the card only where the board round's camera pointed.

Locked: the card's facts (cost in the gold hexagon, strength in Martin's numeral, the creature, the name, the rules text, a legendary's gold); the creature as a cut-out that may come out over its frame; the octagon board.

Free: the layout, each direction on the order a known game's players already read. Strength sits top right wherever the layout allows.

Directions (`index.html`, keys 1-5 now; the three cut ones listed for the record): each shows four cards at reading size (the longest text, no text, a legendary, the dearest card), ten at the collection's size, then the hand at rest and a card hovered on the real board.

1. `medallion`, after Hearthstone: an oval portrait in a stone card, cost and strength on its shoulders, the name on a ribbon across its foot, the text under it.
2. `fullart`, after Marvel Snap: the whole card is the picture, the numbers in its top corners, the name on its foot; the text comes out on a plate when the card is read.
3. `header`, after Slay the Spire and Magic: one bar across the top reads cost, name, strength; the picture under it, the text under that.
4. `banner`, after Gwent: a tall picture with a banner down its left edge carrying cost and strength, so a tightly overlapped hand still reads.
5. `split`, after Legends of Runeterra: the picture runs to the card's edges on top, the name on the seam, the text on parchment below.
6. `tile`, after Clash Royale: a chunky tile, nearly square: the creature, its strength, the cost on its foot; name and text only when read.
7. `octagon`, after the board itself: the tile made tall, its cut corners seating the cost and the strength.

Martin's verdict, 2026-11-22: "Octangon, Tile and banner out, they're just worse version of one of the other"; of the other four, "they all look pretty good". The three are out of the kit and the page (in git at 6d7d809).

Asked for an opinion, Claude ranked split first, on the ground that a real card has its text printed on it. Martin dropped that ground the same day ("I think this is no longer true ... let's drop that constraint it's only going to hold us down", on "a physical board game, translated"; recorded in `game/docs/design.md`). Without it Claude's recommendation is a fifth layout, added to the page:

5. `opening`, Marvel Snap at rest and Runeterra when read: all picture at rest, as `fullart`; read (hovered, or held on a phone), the parchment rises inside the card, the name moves up onto the seam and the creature steps back to make room. A card with no text never opens. On the sheet the four large cards are shown open and the ten small ones at rest; hovering a small one opens it.

Choices made the same way in every layout, each open: a legendary is a gold frame, with no gem (the hex token's gem sat on its tip); a card with no text gives its text box's room to the picture; a long name sets smaller to fit its plate; in the hand, cards stand far enough apart that one card's strength never touches the next card's cost.

Stand-ins: the stone is the menus' slab, the parchment and plates are flat gradients, and the colour behind each creature stands in for a painting the card would have of its own (it is picked from the card's id, and means nothing).

How it is made: `../../rig/cardkit.mjs` holds the seven layouts as one card drawn seven ways. `../../rig/sheet.mjs` writes this page with the kit inside it (the cards on the sheet are live, not pictures) and copies the game's files they draw from into `assets/`; `../../rig/shots.mjs` runs the real client with the same kit patched in and photographs the hand (`shots/`). Run from `game/animal_kingdom/web/test`: `node ../../../../design/screen/square/rig/shots.mjs [layout ...]`, then `node ../../../../design/screen/square/rig/sheet.mjs`.
