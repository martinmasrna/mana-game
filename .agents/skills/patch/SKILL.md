---
name: patch
description: Ship a deploy of the game as a numbered patch with patch notes players read in the game, so the notes never fall behind what is on the server. Use whenever Martin says "deploy", "deploy to staging", "ship it", "ship a patch", "release", or an agent is about to run deploy/deploy.sh to staging or live. Do NOT fire for changes on localhost with no deploy coming (a patch is measured from the last one at deploy time), for deploy.sh pull / feedback / players, or for the coming-soon page.
---

# Ship a patch

## What we are making

The game's Patch notes screen is how a player learns what changed since they last played: the fundamental rules that changed, in a few plain sentences, and every card and hero power that changed, arrived or left, shown as the cards themselves, before and after. A deploy that changes the game without a patch leaves players guessing, so every deploy ships as one.

## Principles

**1. Only what changes how the game plays.** Cards, hero powers and fundamental rules are in a patch; the interface, animations and bug fixes are not. The test is whether a player would play differently.

**2. The cards speak for themselves; words are for rules.** A changed card is shown, never described. Words go only to rules, written the way Martin would say them to a friend: the game's own terms, normal language, as few as possible.

**3. A change is told against what it replaced.** A player knows the old game, so each rule says how it differs from before, not only what it is now.

**4. The player's view decides what a change is.** Whatever reaches the player as a different card is a different card, whatever the files say happened to it.

## How the work goes

- **Find what changed for players** since the last patch: the cards and hero powers from the patch tool's diff, the rules from the commits since then. If nothing changed for players, deploy without a patch.
- **Number it** one step up; the larger numbers move only when Martin says so.
- **Draft the rule bullets,** then have Martin review the patch exactly as the game will show it, in his browser (ask which machine he is on first: on his phone or work PC a local page reaches nothing). Wait until he says he is done, then resolve every note he left; what you cannot settle goes back to him. If he edited the wording, save his annotated version to `~/.claude/redlines/` as training data before you act on it.
- **Build, commit, deploy:** build the patch, run the web tests, commit it with the change it ships, push, deploy to staging in the background. Live only when Martin says so. Hand back the patch number and the staging link.

Everything else is yours: how you read the commits, how you word a rule within these principles, how you fix what a note points at.

## Go deeper

The machinery lives in this repo: `tools/patch/build.py` (the diff against the last patch, and building it), `tools/patch/review.py` (Martin's review page), `animal_kingdom/web/patches/` (each patch's rule bullets and his review notes), `static/patches/` (what the screen reads). Their docstrings have the commands and file formats.

## Self-improvement

At the start of every run, read `LEARNINGS.md` in this folder and apply it. After the patch ships, run the retrospective in `~/.claude/skills/_shared/self-improvement.md` (read it before writing to either file). A good staged learning here is something Martin's review taught about what counts as a player-facing change or how a rule is worded, stated so it applies to the next patch.
