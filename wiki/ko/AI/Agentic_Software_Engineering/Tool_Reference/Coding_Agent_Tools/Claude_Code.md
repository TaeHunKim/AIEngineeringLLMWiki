---
order: 1
title: Claude Code
---

# Claude Code

Claude Code는 Anthropic의 coding agent 제품이다. 터미널, VS Code 등 IDE 확장, 데스크톱 앱, 웹(claude.ai/code)에서 같은 에이전트를 쓴다. 이 문서는 사용자가 설정과 권한으로 조정할 수 있는 동작을 공식 문서 기준으로 정리한다. 원칙과 판단 기준은 개념 장에 두고, 여기서는 제품이 실제로 무엇을 하는지만 다룬다.

- **확인일**: 2026-12-21
- **읽은 1차 자료**: 아래 `## 출처`의 Claude Code 공식 문서 페이지(마크다운 버전) 12건과 Anthropic 엔지니어링 글 1건(2025-10-20)
- **버전 표기**: 문서가 명시한 버전만 옮긴다. v2.1.277(AGENTS.md 직접 읽기), v2.1.283(터미널 내장 기본 auto), v2.1.302(`claude -p` 기본 manual), v2.1.349(동시 subagent 기본 한도). 문서 자체의 발행 버전과 날짜는 확인하지 못했다(미확인).
- **실행 여부**: 제품을 실행하지 않았고 설정 파일도 바꾸지 않았다. 아래 내용은 모두 공식 문서 기준이다.

## ① 지침 파일과 탐색 범위

- **CLAUDE.md**: 작업 디렉터리와 그 상위 디렉터리의 `CLAUDE.md`, `.claude/CLAUDE.md`, `CLAUDE.local.md`를 실행 시 읽는다. 하위 디렉터리의 CLAUDE.md는 Claude가 그 하위 디렉터리의 파일을 읽거나 편집할 때 로드된다. 여러 파일은 덮어쓰지 않고 이어 붙이며, 상위 디렉터리의 내용이 먼저 오고 작업 디렉터리에 가까운 내용이 나중에 온다.
- **AGENTS.md**: 작업 디렉터리와 상위 디렉터리에 CLAUDE.md, CLAUDE.local.md가 하나도 없을 때만 기본으로 읽는다. `/config`의 Project instructions 설정에서 `claude-md-or-agents-md`(기본), `claude-md-and-agents-md`, `claude-md`, `managed-only`를 고를 수 있다. `AGENTS.local.md`, `AGENTS.override.md`, `.agents/` 아래 파일은 읽지 않는다. CLAUDE.local.md가 하나라도 있으면 AGENTS.md를 읽지 않으므로, 두 파일을 함께 쓰려면 `claude-md-and-agents-md`를 설정한다.
- **`--add-dir` 디렉터리**: 추가 디렉터리의 CLAUDE.md는 기본적으로 로드되지 않는다. `CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD=1`을 설정하면 로드된다.
- **`.claude/rules/`**: 주제별 마크다운 규칙을 둔다. `paths` 필드가 없는 규칙은 실행 시 로드되고, 있는 규칙은 해당 경로의 파일을 다룰 때만 로드된다.
- **제외**: `claudeMdExcludes`로 모노레포에서 상위의 다른 팀 지침 파일을 경로나 glob으로 제외할 수 있다. 조직이 배포한 관리형 CLAUDE.md는 제외할 수 없다.
- **충돌**: 서로 모순되는 지침이 있으면 Claude가 임의로 하나를 고를 수 있다고 문서가 경고한다. `/doctor prompt-audit`은 CLAUDE.md, AGENTS.md, rules, skills 등을 감사한다.

## ② Plan·읽기 전용 모드

- **진입**: `claude --permission-mode plan`으로 시작하거나, 세션에서 `Shift+Tab`을 누르거나, 프롬프트 앞에 `/plan`을 붙인다.
- **동작**: Claude는 파일을 읽고 셸 명령으로 탐색한 뒤 계획을 쓴다. 파일 도구를 통한 편집은 보통 계획이나 편집이 승인되기 전까지 막힌다.
- **한계**: 계획 중 실행되는 셸 명령은 파일을 바꿀 수 있다. 따라서 plan 모드를 셸 수준의 쓰기 차단으로 보면 안 된다.
- **셸 명령의 처리**는 세션 상태에 따라 정해지며, 첫 번째로 맞는 경우가 적용된다. (a) 대화형 터미널에서 bypass permissions를 쓸 수 있으면 분류기도 프롬프트도 없이 실행될 수 있다. (b) auto mode를 쓸 수 있고 `useAutoModeDuringPlan` 설정이 켜져 있으면(문서상 기본값) 분류기가 셸 명령을 검토한다. 일부 critical-path 삭제는 제외된다. (c) 그 밖의 경우 내장 읽기 전용 명령 세트 밖의 명령이 승인을 요청한다.
- **계획 승인**: 승인 프롬프트에서 `Shift+Tab`을 누르면 계획이 승인되므로, 빠져나오려면 먼저 `Esc`를 누른다.
- 원칙은 [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows|Plan and Act Workflows]]에서 다룬다.

## ③ 권한·승인·sandbox 기본값과 우선순위

**권한 모드** (문서의 모드 표를 요약)

| 모드                          | 프롬프트 없이 실행되는 것                                      | 문서가 제시한 용도              |
| :---------------------------- | :------------------------------------------------------------- | :------------------------------ |
| `default` (CLI 별칭 `manual`) | 작업 디렉터리 안의 파일 읽기, subagent 시작 등                 | 민감한 작업, 익숙하지 않은 코드 |
| `acceptEdits`                 | 읽기, 파일 편집, `mkdir`·`touch`·`mv`·`cp` 같은 일반 파일 명령 | 검토하면서 반복 수정            |
| `plan`                        | 읽기, 그리고 auto mode 분류기가 검토·승인한 명령               | 변경 전 코드베이스 탐색         |
| `auto`                        | 모든 것. 백그라운드 안전 검사가 함께 돈다                      | 긴 작업, 프롬프트 피로 감소     |
| `dontAsk`                     | 읽기와 사전 승인된 도구. 묻게 될 호출은 모두 거부              | 잠긴 CI와 스크립트              |
| `bypassPermissions`           | 예외를 제외한 모든 것                                          | 격리된 컨테이너·VM 전용         |

- **시작 모드 결정 순서**: `--permission-mode` 플래그나 `--dangerously-skip-permissions` → 설정 파일의 `permissions.defaultMode` → 내장 기본값. 프로젝트나 로컬 설정 파일에 넣은 `"auto"`·`"bypassPermissions"`는 적용되지 않는다.
- **내장 기본값**은 실행 방식과 버전에 따라 다르다. `claude -p`와 Agent SDK는 v2.1.302 이상에서 권한 모드를 지정하지 않으면 `default`(manual)로 시작하고, 그 호출에서 승인이 필요하면 거부된다. 터미널과 VS Code는 v2.1.283 이상에서 `auto`로 시작하며, 그 이전 버전은 조건부다. 기본값을 가정하지 말고 실행 버전과 설정을 확인한다.
- **규칙 평가 순서**: deny → ask → allow. 처음 맞는 규칙이 결과를 정하며, 구체성은 순서를 바꾸지 않는다. 넓은 `Bash(aws *)` deny는 더 구체적인 `Bash(aws s3 ls)` allow보다 우선한다.
- **도구 제거**: `Bash`처럼 도구 이름만 쓴 deny는 도구를 Claude의 컨텍스트에서 아예 제거한다. 패턴을 쓴 deny는 해당 호출만 막는다.
- **모드와 규칙**: deny는 `bypassPermissions`를 포함한 모든 모드에서 적용된다. `bypassPermissions`에서는 allow 규칙이 효과가 없다.
- **hook과 규칙**: PreToolUse hook이 `allow`를 반환해도 deny·ask 규칙은 그대로 평가된다. 반대로 exit code 2로 끝나는 hook은 allow 규칙보다 먼저 호출을 막는다.
- **sandbox**: 기본적으로 꺼져 있으며 `/sandbox`로 켠다. 모드는 두 가지다. "Sandbox commands, with regular permissions"는 권한 규칙과 모드에 따라 승인을 받고, "Sandbox commands, with auto-allow"는 대부분의 샌드박스 Bash 명령을 자동 승인한다. 적용 대상은 Bash, PowerShell, Monitor 도구와 그 하위 프로그램, subagent다. Read·Edit·Write 파일 도구, command hook, 로컬 MCP 서버는 샌드박스 밖에서 실행된다. 쓰기는 시작 폴더와 임시 폴더로 제한되며, 허용되지 않은 호스트에 연결하면 manual 모드에서 묻는다. 지원 환경은 macOS, Linux, WSL2이며 네이티브 Windows는 WSL2에서 실행해야 한다.
- **샌드박스의 위치**: 공식 문서는 Bash 샌드박스가 보안 경계가 아니라고 경고한다. 명령을 고를 수 있는 주체(예: 악성 저장소)는 우회할 수 있다. auto mode에서 샌드박스가 쓰기를 막으면 Claude는 승인 없이 샌드박스 밖에서 같은 명령을 다시 실행할 수 있다. Claude Code 자체의 접근 범위를 제한하려면 컨테이너나 VM에서 실행하라고 문서는 권장한다.
- **작업 디렉터리**: 실행한 디렉터리가 기본 작업 영역이다. `--add-dir`, `/add-dir`, 설정의 `additionalDirectories`로 넓힐 수 있다. 추가 디렉터리는 파일 접근 권한만 주며 설정까지 주지는 않는다.
- **신뢰**: 대화형 세션에서 신뢰하지 않은 폴더를 열면 workspace trust 대화상자가 나온다. 프로젝트 설정의 allow 규칙과 로컬 설정은 이 신뢰와 연결된다.
- **신뢰하지 않은 콘텐츠**: 보안 문서는 제안된 명령을 승인 전에 검토하고, 신뢰할 수 없는 콘텐츠를 Claude에 직접 파이프하지 말고, 중요한 파일 변경을 검증하며, 외부 웹 서비스와 상호작용하는 스크립트와 도구 호출은 VM에서 실행하라고 권한다. 샌드박스 환경 문서는 `--dangerously-skip-permissions`나 auto mode로 무인 실행할 때 dev container, 임의의 컨테이너, VM, sandbox runtime 중 하나를 쓰라고 안내한다.

## ④ Skills·hooks·MCP 확장

- **Skills**: `SKILL.md`를 담은 디렉터리(`.claude/skills/<name>/`, `~/.claude/skills/<name>/` 등)로 정의하며, 폴더 이름이 명령 이름이 된다. 보조 파일(스크립트, 참고 문서)은 필요할 때 로드된다. 프론트매터로 `context: fork`(격리된 subagent에서 실행), `disable-model-invocation: true`(모델의 자동 호출 끄기), `disallowed-tools`를 지정할 수 있다. Claude는 관련이 있을 때 skill을 쓰고, `/skill-name`으로 직접 호출할 수도 있다.
- **Hooks**: 세션 시작(`SessionStart`), 프롬프트 제출(`UserPromptSubmit`), 도구 호출 전후(`PreToolUse`, `PostToolUse`, `PostToolUseFailure`), 권한 요청(`PermissionRequest`), 턴 종료(`Stop`), subagent 종료(`SubagentStop`), 컨텍스트 압축 전후(`PreCompact`, `PostCompact`) 등의 이벤트가 있다. `PreToolUse`는 호출을 차단할 수 있다. 설정 파일과 플러그인의 hooks 파일 모두에 정의할 수 있다.
- **MCP**: 프로젝트 범위 서버는 `.mcp.json`에 두며, 서버마다 승인 프롬프트가 뜬다. `requiresUserInteraction`이 표시된 MCP 도구는 hook이 `allow`를 반환해도 프롬프트가 뜬다. 권한 규칙 문서에는 MCP 도구별 규칙 항목이 있다.
- **플러그인 subagent**: 플러그인이 제공하는 subagent는 보안상 이유로 `hooks`, `mcpServers`, `permissionMode` 필드를 무시한다. 이 필드가 필요하면 파일을 `.claude/agents/` 또는 `~/.claude/agents/`로 복사하라고 문서는 안내한다.

## ⑤ Subagent·병렬·worktree

- **정의**: `.claude/agents/` 등에 subagent 파일을 두고 프론트매터로 `tools`, `disallowedTools`, `model`, `permissionMode`, `mcpServers`, `hooks`, `maxTurns`, `isolation`, `background` 등을 설정한다. Claude가 자동으로 위임하거나 사용자가 명시적으로 호출한다.
- **작업 디렉터리**: subagent는 기본적으로 메인 대화의 현재 작업 디렉터리에서 시작한다. `isolation: worktree`를 쓰면 저장소의 격리된 worktree에서 Bash·PowerShell 명령을 실행한다.
- **실행 방식**: foreground subagent는 메인 대화를 막고 권한 프롬프트를 그대로 전달한다. background subagent는 병렬로 돌고, 권한이 필요하면 메인 세션에 프롬프트가 떠 어느 subagent가 묻는지 표시된다.
- **중첩**: 기본적으로 subagent는 자신의 subagent를 만들 수 있으며, 메인 대화 아래 세 단계까지 허용된다. 깊이 한도에 이르면 fork를 제외한 subagent에서 Agent 도구가 제거된다.
- **동시 실행 한도**: v2.1.349 이상의 기본값은 메모리가 4GB를 넘으면 64개, 그 이하이면 32개다. `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS`로 바꾼다.
- **Worktree**: `claude --worktree <name>`(또는 `-w`)은 기본적으로 `.claude/worktrees/<name>/`에 새 브랜치 `worktree-<name>`을 만든다. 문서는 `.claude/worktrees/`를 `.gitignore`에 넣으라고 권한다. 신뢰하지 않은 폴더에서 `--worktree`를 쓰려면 먼저 trust 대화상자를 수락해야 한다.
- **Fork**: 현재 대화를 이어받아 실행하는 fork 모드가 별도로 있다. 세부 동작은 subagent 문서를 본다.

## ⑥ 원격·비동기·CI 연동

- **GitHub Actions**: 워크플로에 `anthropics/claude-code-action`을 넣는다. PR·이슈 댓글의 `@claude` 멘션으로 실행하거나, 스케줄과 skill 실행 모드를 쓸 수 있다. 실행 전에 두 가지 검사가 있다. 트리거한 사용자는 저장소 write 권한이 있어야 하며(`allowed_non_write_users`로 예외 지정), bot actor는 `allowed_bots`에 넣지 않으면 거부된다. 인증 정보는 GitHub Secrets에 두고, 워크플로에 `id-token: write` 권한을 준다. GitHub App은 Contents, Issues, Pull requests 권한을 요구한다. 문서는 Claude가 만든 변경을 병합 전에 검토하라고 권한다.
- **Headless 실행**: `claude -p`와 Agent SDK의 기본 manual 모드에서는 대화식 승인을 받을 수 없는 호출을 거부한다. 선택한 권한 모드와 승인 수단에 따라 동작이 다르다. 승인하려면 allow 규칙, hook, `canUseTool` 콜백, `--permission-prompt-tool` 중 하나를 쓰거나 auto mode로 시작해야 한다.
- **클라우드 세션**: Anthropic이 관리하는 클라우드 VM(또는 조직의 self-hosted environment)에서 실행된다. 노트북을 닫아도 계속 돌며 다른 기기에서 확인하거나 조종할 수 있다. cloud environment가 네트워크 접근, 환경 변수, setup script를 정의한다. Anthropic 호스팅 환경에서 GitHub 자격 증명은 VM에 들어가지 않고 GitHub proxy를 거친다고 문서는 설명한다. 온보딩이 만드는 Default environment의 네트워크 접근 수준은 Limited로 설명된다.
- **미확인**: 네트워크 접근 수준별로 허용되는 호스트의 세부 목록.

## ⑦ 검증·리뷰 기능

- **계획 승인**: plan 모드는 계획을 제시하고 승인받은 뒤 구현으로 넘어간다. 승인 흐름의 세부는 Plan 모드 문서에 있다.
- **hook을 이용한 검증**: `PostToolUse`, `Stop` 같은 이벤트에 검사 명령을 연결할 수 있다. 권한 문서는 보호된 파일의 편집을 차단하는 hook 예를 제공한다.
- **번들 skill**: skills 문서 목차에 "Run your checks before each commit", "Run and verify your app" 같은 항목이 있다. 내용은 확인하지 않아 세부는 미확인.
- **GitHub 리뷰 워크플로**: 빠른 설정에서 리뷰 워크플로를 고르면 `claude-code-review.yml`이 추가된다.
- **지침 감사**: `/doctor prompt-audit`으로 지침 파일과 `.claude/` 설정을 점검한다.
- **구분**: auto mode의 분류기는 명령 실행 전 안전 검사이며 코드 리뷰가 아니다. 코드 리뷰 전용 명령의 세부 동작은 미확인.
- 리뷰·승인의 원칙은 [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code Review and Approval Workflows]]에서 다룬다.

## ⑧ 알려진 제약

- Bash 샌드박스는 보안 경계가 아니다. 네이티브 Windows에서는 WSL2가 필요하다.
- `/sandbox`는 Bash 계열 명령에만 적용된다. Edit·Write 같은 파일 도구의 쓰기는 권한 규칙과 모드로만 통제된다.
- plan 모드에서도 셸 명령은 파일을 바꿀 수 있다.
- Bash 패턴 deny는 같은 프로그램을 경로로 호출하거나 `sh -c` 안에서 실행하면 맞지 않는다. 네트워크 차단은 샌드박스의 네트워크 허용 목록과 함께 써야 한다.
- 모순되는 지침은 임의로 하나가 선택될 수 있다.
- 동시 subagent 수에는 상한이 있다.
- 기본 모드와 기능 가용성은 버전, 실행 방식, 설정, 서버 측 상태에 따라 달라진다. auto mode는 모델과 설정 조건을 만족해야 쓸 수 있고, 조건이 안 맞으면 manual로 시작한다.

## 관련 개념

- [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows|Plan and Act Workflows]]: plan 모드의 일반 원칙
- [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code Review and Approval Workflows]]: 리뷰와 승인 원칙
- [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference|Tool Reference]]: 제품별 동작을 모아 둔 참조 영역

## 출처

- Claude Code 공식 문서, Memory: https://code.claude.com/docs/en/memory
- Claude Code 공식 문서, Choose a permission mode: https://code.claude.com/docs/en/permission-modes
- Claude Code 공식 문서, Configure permissions: https://code.claude.com/docs/en/permissions
- Claude Code 공식 문서, Hooks reference: https://code.claude.com/docs/en/hooks
- Claude Code 공식 문서, Bash sandboxing: https://code.claude.com/docs/en/sandboxing
- Claude Code 공식 문서, Choose a sandbox environment: https://code.claude.com/docs/en/sandbox-environments
- Claude Code 공식 문서, Security: https://code.claude.com/docs/en/security
- Claude Code 공식 문서, Create custom subagents: https://code.claude.com/docs/en/sub-agents
- Claude Code 공식 문서, Extend Claude with skills: https://code.claude.com/docs/en/skills
- Claude Code 공식 문서, Run parallel sessions with worktrees: https://code.claude.com/docs/en/worktrees
- Claude Code 공식 문서, GitHub Actions: https://code.claude.com/docs/en/github-actions
- Claude Code 공식 문서, Claude Code on the web: https://code.claude.com/docs/en/claude-code-on-the-web
- Anthropic Engineering, Making Claude Code safer with sandboxing (2025-10-20): https://www.anthropic.com/engineering/claude-code-sandboxing
