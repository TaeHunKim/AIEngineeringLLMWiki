#!/bin/sh
# Agent turn-end gate (Claude Code / Codex Stop hook, OpenCode wiki-lint plugin):
# if wiki/ has uncommitted changes, run lint:wiki and hand violations back to the agent.
# Exit codes: 0 = nothing to do or lint could not run, 2 = violations (listed on stderr).
# Stdout stays empty: Codex rejects plain text on stdout for Stop hooks.
root="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null)}"
[ -n "$root" ] && cd "$root" 2>/dev/null || exit 0
# Already continuing because of this hook once — don't loop forever.
if [ ! -t 0 ] && grep -q '"stop_hook_active": *true'; then exit 0; fi
[ -n "$(git status --porcelain -- wiki/)" ] || exit 0
out=$(npm run --silent lint:wiki 2>&1) && exit 0
# A broken toolchain must not trap the agent: only a real lint report blocks.
case "$out" in
  *lint-wiki:*) ;;
  *)
    printf 'agent-stop-lint: lint:wiki could not run\n%s\n' "$out" >&2
    exit 0
    ;;
esac
printf '%s\n' "$out" >&2
echo "wiki lint 위반이 있습니다. 위 항목을 고친 뒤 npm run lint:wiki가 통과하는지 확인하세요." >&2
exit 2
