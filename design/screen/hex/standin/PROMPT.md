# How a stand-in figure is painted

The method that made the hero figures. Codex's built-in image generator, run from a scratch folder that holds four of the set's own figures as `ref_1.png` to `ref_4.png`, so it reads them itself. The references are the figures in `fig/` nearest to the new subject: for a humanoid, `assassin_legend`, `hunter_5`, `flight_4`, `djinn_burn` work.

```
/opt/homebrew/bin/codex exec --skip-git-repo-check -s workspace-write -m gpt-5.6-sol "$(cat prompt.txt)" < /dev/null
```

The prompt, with the figure's line filled in:

```
Use your built-in image generator (not code) to create this image, then save it as ./NAME.png in this folder.

The images ref_1.png to ref_4.png are figures from one set of game art for a fantasy card game: soft, clean, hand-painted cartoon style, bold simple readable shapes, smooth gradients, gentle light from the upper left, a thin darker outline of the same hue. Few elements, one big readable idea per figure. The set's register is a little dark and dangerous, never cute: no chibi proportions, no big friendly smiles, no rosy cheeks, no child-like faces. Most of its characters are creatures, spirits, or figures whose face is hidden by a hood, mask or helm.

Paint a new figure for the same set, matching that style and that register exactly: FIGURE. One idea only, no props beyond what is named, no scenery, no magic particles. The figure has its own irregular silhouette and a pose, like the references; not a symmetrical bust cut off flat at the bottom.

Background: a perfectly flat, uniform pure magenta (#FF00FF), nothing else on it; no shadow, no glow, no text, no border. One figure only, centred, whole, not touching the edges. Square image.
```

FIGURE names the subject, its framing and pose (upper body, from the front or three-quarter), and the one thing that is the star ("the mouth is the star"). The magenta is keyed out afterwards.

A hidden face is not a rule (Martin, 2026-11-25: "it's not a hard rule, I mean it doesn't matter too much I just don't want the art to look distacting which the cute cartoon register definitely was"). A face that shows is serious, adult and small in the figure.

What failed (2026-11-25):

- A shrunk contact sheet as the reference, "glossy saturated" in place of the style's own words, and scenes with hands, props and effects. Martin: "garbage-ass pictures ... absolute garbage compared to art we have so far".
- "In the set's cute-cartoon register", "Legendary: it should feel like a hero" and head-and-shoulders briefs of human subjects, with references that held no human face. The brushwork matched and the figures still read as an emote pack of grinning people. Martin: "does that look NOTHING like the rest of the placeholder art we have in the game?"
