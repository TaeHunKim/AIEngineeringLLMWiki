#!/bin/sh
# Agent turn-end gate (Claude Code / Codex Stop hook, OpenCode wiki-lint plugin):
# checks changed files with lint:wiki, Prettier, and TypeScript, handing violations back to the agent.
# Exit codes: 0 = nothing to do or tooling could not run, 2 = violations (listed on stderr).
# Stdout stays empty: Codex rejects plain text on stdout for Stop hooks.
root="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null)}"
[ -n "$root" ] && cd "$root" 2>/dev/null || exit 0
# Already continuing because of this hook once — don't loop forever.
if [ ! -t 0 ] && grep -q '"stop_hook_active": *true'; then exit 0; fi

status=$(git status --porcelain --untracked-files=no)
[ -n "$status" ] || exit 0

changed=$(git diff --name-only --diff-filter=ACMR HEAD)
has_wiki=0
has_ts=0
if printf '%s\n' "$status" | grep -qE '^.. wiki/|^.. "wiki/'; then has_wiki=1; fi
if printf '%s\n' "$changed" | grep -qE '(\.tsx?$|(^|/)tsconfig\.json$)'; then has_ts=1; fi

errors=""
hints=""

if [ "$has_wiki" -eq 1 ]; then
  if ! out=$(npm run --silent lint:wiki 2>&1); then
    case "$out" in
      *lint-wiki:*)
        errors="${errors}${out}
"
        hints="${hints}npm run lint:wiki, "
        ;;
      *)
        printf 'agent-stop-lint: lint:wiki could not run\n%s\n' "$out" >&2
        ;;
    esac
  fi
fi

if [ -n "$changed" ]; then
  if ! out=$(printf '%s\n' "$changed" | tr '\n' '\0' | xargs -0 npx --no-install prettier --check --ignore-unknown 2>&1); then
    case "$out" in
      *"Checking formatting"*|*"[warn]"*)
        errors="${errors}${out}
"
        hints="${hints}npm run format, "
        ;;
      *)
        printf 'agent-stop-lint: prettier could not run\n%s\n' "$out" >&2
        ;;
    esac
  fi
fi

if [ "$has_ts" -eq 1 ]; then
  if ! out=$(npx --no-install tsc --noEmit 2>&1); then
    case "$out" in
      *"error TS"*)
        errors="${errors}${out}
"
        hints="${hints}npm run check, "
        ;;
      *)
        printf 'agent-stop-lint: tsc could not run\n%s\n' "$out" >&2
        ;;
    esac
  fi
fi

[ -n "$errors" ] || exit 0
printf '%s\n' "$errors" >&2
echo "검증 위반이 있습니다(${hints%, }). 위 항목을 고친 뒤 해당 검사 명령이 통과하는지 확인하세요." >&2
exit 2
