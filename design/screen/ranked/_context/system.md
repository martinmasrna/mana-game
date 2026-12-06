# The system the ranked mockups are built on

Tokens are the game's own, copied from `game/animal_kingdom/web/static/mana.css` `:root` (the menus' materials): `--ground`, `--granite`, `--slab`, `--loud`, their shadows, `--ink`, `--ink2`. The you and them colours are from `static/tokens.css` (`--you-rgb`, `--them-rgb`). Two names are invented here and need adding on the way back: `--well` (the dark recessed fill the home's friend rows and inputs already use, `rgba(10,9,8,.5)`) and `--well-sh` (its inset shadow).

Spacing: a 4px base; the steps in use are 4, 8, 12, 16, 24, 32, 48, 64.

Type: Fira Sans Condensed, as on home. Sizes 14, 16, 20, 24, 34, 56; weights 500, 600, 700. One exception: the verdict's word on a desktop is 96, because 56 is lost on a 1512-wide board.

Sizes that are objects, not type: the league's mark is 160 on a phone and 200 on a desktop on the ranked screen, 220 when a league takes the screen, 24 to 32 beside a name; a win's socket is 22; a leader's portrait is 4:5, 64 wide in the deck's plate, 48 in the picker, 200 in versus on a phone and 264 on a desktop; corner buttons are 52 as on home; Play is 64 tall.

Placeholders: a league is a disc in the colour `web/tiers.py` holds for it, with its division's number (a star in Legend). A leader is an empty portrait with a generic bust. Neither is a proposal for how they will look.
