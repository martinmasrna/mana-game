"""Cards change one way only: tools/cards/hq.py. Blocks any other edit of the card data (cards.json) or of
the crop tables in static/art.js, so every change respects Martin's locks and lands in his review on the card table.

A PreToolUse hook for both harnesses (Claude Code: .claude/settings.json; Codex: .codex/hooks.json), run from the repo
folder, the folder every session starts in. Both send one JSON object on stdin with tool_name, tool_input and cwd, and both
take exit code 2 with the reason on stderr as a refusal. Claude Code's edits carry tool_input.file_path; Codex's carry the
apply_patch text in tool_input.command, with its "*** Update File:" lines.
"""
import json
import re
import sys
from pathlib import Path

MSG = ("Cards change only through the card table's tool, so locks hold and Martin reviews every change:\n"
       "  .venv/bin/python tools/cards/hq.py set ID COLUMN VALUE [--note N]   (columns: habitat rarity animal tag strength effect)\n"
       "  .venv/bin/python tools/cards/hq.py level ID COLUMN LEVEL [--note N]\n"
       "  .venv/bin/python tools/cards/hq.py crop ID [--crop x,y,d] [--strip x,y,z] [--full y|reset]\n"
       "  .venv/bin/python tools/cards/hq.py show [ID...]\n"
       "(run from the repo root). Its docstring has the rules.")

# only the real repo is guarded; worktrees and scratch copies aren't. Paths are compared as lower-case forward-slash
# strings so the same hook holds on the Mac and on Windows.
GAME = Path(__file__).resolve().parents[1].as_posix().lower() + "/"
DATA = re.compile(r"^" + re.escape(GAME) + r"animal_kingdom/data/cards\.json$")
ART = re.compile(r"^" + re.escape(GAME) + r"animal_kingdom/web/static/art\.js$")
# a CROP, STRIP or FULL entry: `  lion: [.651, .373, .55],` or `bat: .349,`
ENTRY = re.compile(r"(^|[\s,{])[a-z0-9_]+: (\[[\d., ]+\]|\.\d+|\d\.\d+)\s*,", re.M)
SHELL_WRITE = re.compile(r"(sed\s+(-[a-zA-Z]*i|--in-place)|perl\s+-[a-zA-Z]*i|>\s*\S*|\btee\b|\bmv\b|\bcp\b|\.write|json\.dump|writeFile|set-content|out-file|add-content)", re.I)
NAMES = re.compile(r"(data/cards\.json|static/art\.js|\bcards\.json|\bart\.js)")
PATCH_FILE = re.compile(r"^\*\*\* (?:Update|Add|Delete) File: (.+?)\s*$", re.M)


def drive(s: str) -> str:
    """Git Bash spells C:/Users as /c/Users; the hook compares in the Windows spelling."""
    return re.sub(r"(?<![\w:/])/([a-z])/", r"\1:/", s, flags=re.I)


def norm(p: str, cwd: str = "") -> str:
    if not p:
        return ""
    path = Path(drive(p))
    if not path.is_absolute() and cwd:
        path = Path(drive(cwd)) / path
    return path.resolve().as_posix().lower()


def refuse() -> None:
    print(MSG, file=sys.stderr)
    sys.exit(2)


def main() -> None:
    try:
        ev = json.load(sys.stdin)
    except ValueError:
        return
    tool, inp = ev.get("tool_name", ""), ev.get("tool_input", {}) or {}
    cwd = ev.get("cwd", "")
    if tool in ("Edit", "Write", "MultiEdit"):
        if "file_path" in inp:   # Claude Code
            paths = [norm(inp.get("file_path", ""), cwd)]
            texts = [inp.get("content", ""), inp.get("old_string", ""), inp.get("new_string", "")]
            texts += [e.get(k, "") for e in inp.get("edits", []) for k in ("old_string", "new_string")]
            whole = tool == "Write"
        else:   # Codex: apply_patch
            patch = inp.get("command", "") or ""
            paths = [norm(p, cwd) for p in PATCH_FILE.findall(patch)]
            texts = [patch]
            whole = "*** Add File:" in patch
        for path in paths:
            if DATA.search(path):
                refuse()
            if ART.search(path) and (whole or any(ENTRY.search(t or "") for t in texts)):
                refuse()
    elif tool in ("Bash", "PowerShell"):
        cmd = inp.get("command", "")
        if "hq.py" in cmd:
            return
        cmd_n = drive(cmd.replace("\\", "/")).lower()
        cwd_n = norm(cwd)
        in_game = cwd_n + "/" == GAME or (cwd_n.startswith(GAME) and "/.claude/worktrees/" not in cwd_n)
        if not in_game and GAME not in cmd_n:
            return    # relative paths here can't reach the real repo's files
        if NAMES.search(cmd) and SHELL_WRITE.search(cmd):
            # reading is fine (cat, grep, git diff); only writes to those files are refused
            for m in re.finditer(r"(>\s*|sed\s+-[a-zA-Z]*i\S*\s+.*?|\btee\s+|\bmv\s+\S+\s+|\bcp\s+\S+\s+|perl\s+-\S+\s+.*?)(\S*(cards\.json|art\.js))", cmd):
                refuse()
            if re.search(r"(\.write|json\.dump|writeFile|set-content|out-file|add-content)", cmd, re.I) and NAMES.search(cmd):
                refuse()


if __name__ == "__main__":
    main()
