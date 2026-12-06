#!/usr/bin/env python3
"""PreToolUse hook (Bash): slow test runs must go in the background, never blocking Martin.

Refuses a foreground Bash command that runs a slow suite: any *.slow.mjs, `npm run test:full`, `node --test` over the
slow files, or the whole Python suite (`pytest -q` without a test path). Fast runs (plain `node --test`, pytest on
named test files) pass. Martin, 2026-09-30: foreground runs locked him out for 5-10 minutes, again and again.
"""
import json, re, sys

data = json.load(sys.stdin)
inp = data.get("tool_input", {})
cmd = inp.get("command", "")
if inp.get("run_in_background"):
    sys.exit(0)
slow = (re.search(r"\bnode\s+--test\b[^|;&\n]*\.slow\.mjs|\bnpm\s+run\s+test:full", cmd)   # running a slow suite, not editing or checking one
        or re.search(r"pytest\s+-q\s*(?:$|[;&|)2>])", cmd))   # the whole Python suite: no test file named
if slow:
    print(json.dumps({"hookSpecificOutput": {"hookEventName": "PreToolUse", "permissionDecision": "deny",
        "permissionDecisionReason": "Slow tests run with run_in_background: true, never in the foreground (Martin waits "
                                    "otherwise). Run the fast suite (node --test) in the foreground if needed, the slow "
                                    "one in the background, and keep talking to Martin."}}))
sys.exit(0)
