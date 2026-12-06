# The mana game

The mana game is the two-player card game *Animal Kingdom* turned into from 2026-11-20: units with a mana cost on a board, food as the win condition, leaders. Everything about it lives in this one repo: its rules engine (Rust, `engine_rs/`), the bots, the web client, the card table, the design sources the board's pieces are exported from (`design/`, its `AGENTS.md` says what is where), the skill (`.agents/skills/patch`, seen by Claude Code as `.claude/skills`), the guards (`hooks/`) and the working instructions (`memory/`). The card-game toys of late November are in `prototypes/`. **Start every session at [`docs/STATUS.md`](docs/STATUS.md).**

Other games live in their own folders: *Animal Kingdom*, the original game, in `~/Work/fun/animal-kingdom`; the deckbuilder autobattler in `~/Work/fun/gladiator`.

## Commands

Python ≥3.11 with a venv at `.venv`: `python3 -m venv .venv && .venv/bin/pip install -e '.[dev]' maturin`; the Rust toolchain (`brew install rust`); the web tests need `cd animal_kingdom/web/test && npm install` once.

- The rules engine is compiled: `./play`, `./test` and `./cards` rebuild it whenever its source is newer than the built module (`engine_rs/build.sh --if-stale`, about ten seconds), so an edit under `engine_rs/src/` shows on the next run. How a card's effect is added or changed: [`engine_rs/README.md`](engine_rs/README.md).
- A machine with no Rust toolchain (Martin's work PC) gets the engine built for it: `gh workflow run engine-windows.yml`, then the two commands in that workflow's header install it. Again after every pull that changes `engine_rs/`.
- Tests: `./test` runs the Python tests and the web client's suite in parallel; `./test <path or -k ...>` runs named Python tests in a second or two. Martin never waits on a test, a deploy or a check: run the named tests a change touches in the foreground, commit as soon as they pass, and run `./test` and any deploy in the background (anything over about 15 seconds; a hook refuses a slow suite in the foreground), then keep the conversation going. Every client change passes the web suite (`cd animal_kingdom/web/test && node --test`) before Martin sees it, so design sessions never stall on bugs. A bug found in play gets a test that fails without the fix.
- The web tests drive Chrome for Testing from `~/.cache/puppeteer/chrome/` (`npx @puppeteer/browsers install chrome@stable --path ~/.cache/puppeteer`): Martin's Cold Turkey blocker quits any Google Chrome without its extension, which kills test browsers mid-run ("Target closed"). If browser tests die that way, check which binary the harness picked; never touch Cold Turkey.
- Web client: `./play` serves http://localhost:8000. Martin plays there; a `./play` he uses runs plain, logging (`AK_NO_GAME_LOGS=1` is for test servers only: it keeps nothing, not even the profile database). A server restart keeps running matches (saved to `results/web_matches/` after every move). `./play` restarts its server by itself within a second of a change to what the server loads at start (the card table, the decks, the maps, the engine, its own code: `tools/play/watch.py`); files under `static/` show at once. `AK_NO_WATCH=1` runs it once.
- A whole friend match through the server from both seats: `tools/mana/friend_match.py`.
- Card table: `./cards` (http://localhost:8002), every card's values and how settled each is, edited in place. `animal_kingdom/data/cards.json` and the crop tables in `static/art.js` change only through it or `tools/cards/hq.py` (the `cards-one-path` hook refuses anything else).
- Hosting: staging is https://animal-kingdom-staging.fly.dev/ (Fly app `animal-kingdom-staging`, asleep when unused): Martin tests there from any device, nobody else plays there. `deploy/deploy.sh staging` ships the committed HEAD, never the working tree, and every deploy goes through the `patch` skill (patch notes); run it in the background. Staging is deployed only when Martin asks for a deploy; a finished change waits on main for the next one. All work happens on main in this one folder: no branches or worktrees for anything he will look at, and never a checkout, stash or reset here (other sessions and his tools work in the same tree). Live (https://animal-kingdom.fly.dev/, app `animal-kingdom`) shows a coming-soon page (`deploy/coming-soon/`, deployed with `cd deploy/coming-soon && fly deploy`); its volume keeps the old game's profiles. The game goes back to live (`deploy/deploy.sh`) only when Martin says so.
- Game logs: every game with a human seat is written to `results/human_games/web/`, one file per match and one line per game, rematches included: the game Martin just played is the last line of the newest file; check it against his screenshot before analysing, and ask the bot for its scores at that position rather than guessing its motive. `deploy/nightly.sh` pulls staging's into it every night and commits them; `deploy/deploy.sh pull staging` does it by hand. `results/` is otherwise untracked: the profile database (`web.db`), saved matches, the OAuth keys.

## Invariants

- The rules live once, in `engine_rs/`. Python holds none: `animal_kingdom/game.py` hands the engine's data to the server, the tools and the tests and asks the engine every question. `apply_action` validates every action.
- Card numbers live in `cards.json` or the `config!` table in `engine_rs/src/data.rs`, never as literals in effect code.
- A panic inside the engine never takes the server down: the Python binding turns it into an error.
- The engine does exactly what a card's text says; an edge case gets a rewording, never a hidden rule.
- The bot is honest: it never reads hidden information.

## What gets written down about Martin

Docs and memories describe the game and how to work on it. They do not describe Martin. What he likes, thinks or said about the game is not recorded, not quoted, and not carried from one session into the next: it steers the session it was said in, and nothing else.

Two things are written down:

- **A decision.** A thing is decided only when he explicitly decides it ("decided", "lock it", "that's settled", "go with this one"). It goes into the list below, once, as a plain statement about the game with its date, and from then on docs state it as fact. Everything else he says is a reaction, and a reaction is not written anywhere. Built and live is not decided. When it is unclear whether he decided something, it is open, and the question goes to him.
- **A working instruction.** How to run something, how to show him something, what never to do again. It goes into memory as the bare instruction.

In conversation, answer what he asked. An argument stands on facts about games and rules that he can check for himself, never on his earlier words or on an agent's summary of his taste. When an argument needs to know what he wants, ask him then; do not look it up, and do not infer it from the record.

Decided:

- The game is set in a world of our own, not on Earth (2026-11-19).
- Its cards are not traditional Earth animals (2026-11-20).

## Who does what

Martin holds the taste and the vision; agents do everything else, end to end, and bring results.

- **He decides the game and the world.** Cards, numbers, the world and its creatures come out of his head. An agent feeds his thinking (research on how others solved the same question, real examples, one question at a time with a recommendation, pictures that test an idea of his) and never writes the world for him: generated content regresses to the mean and leaks into later sessions as false gospel. What gets written down is what he decided, as the section above says. Agreeing to a method for one set of cards is not agreeing to the agent's numbers for the next.
- **He judges what he sees, never how it was made.** Show finished results; every taste call and every picture is his.
- **Nothing changes the product unannounced.** A fix that brings in a new visible element, a convention or a number is named in the message as open. Findings from review or QA agents are triaged: real bugs and platform breakage fixed, the kinds he has always rejected (accessibility boilerplate, hand-holding labels, tooltips, generic polish) dropped and named, product changes put to him.
- **Rules are heuristics.** A line in a doc or skill is a compressed lesson about what wasted time before. When a case calls for something it advises against, do the sensible thing and say why in one line; never cite a rule as a reason something can't be done, and never ask permission to deviate.
- **A creative process changes on evidence.** Before reworking how something is made, read the record on disk (every attempt and whether it was kept or thrown out); write down only what the evidence supports, and state untested ideas as experiments with a prediction. Prefer telling the generator what good is over filtering what comes out.
