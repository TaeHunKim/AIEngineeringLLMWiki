---
order: 4
title: OpenCode
---

# OpenCode

OpenCode는 오픈소스 coding agent로, 터미널 TUI, 데스크톱 앱, 웹 앱, Docker 이미지로 제공된다. 이 문서는 **V2 문서만** 근거로 한다. V1 문서와 웹 검색 결과는 사용하지 않았다.

확인일 2026-12-22.

## 근거와 읽은 문서

| 문서              | URL                                    | 확인 범위                                                                           |
| ----------------- | -------------------------------------- | ----------------------------------------------------------------------------------- |
| 문서 홈 (V2 목차) | https://opencode.ai/docs/              | 목차, 설치 경로. "Migrate from V1"과 "V1 Docs" 링크가 있음                          |
| Instructions      | https://opencode.ai/docs/instructions/ | AGENTS.md, CLAUDE.md 폴백, 탐색, 순서, 설정 (`/docs/rules/`는 이 페이지로 리디렉션) |
| Permissions       | https://opencode.ai/docs/permissions/  | 규칙 형식, 평가 순서, 기본 정책, 승인, 셸 스캐너                                    |
| Agents            | https://opencode.ai/docs/agents/       | 위치, 모드, 내장 agent, 병합                                                        |
| Config            | https://opencode.ai/docs/config/       | 설정 위치와 우선순위, worktree, subagent depth                                      |
| Skills            | https://opencode.ai/docs/skills/       | 탐색 경로, ID, 우선순위, 권한                                                       |
| Plugins           | https://opencode.ai/docs/plugins/      | 로드 경로, 비활성화, CLI                                                            |
| MCP servers       | https://opencode.ai/docs/mcp-servers/  | 로컬·원격 서버, OAuth, 설정 형식                                                    |

확인 날짜는 모두 2026-12-22다. 문서에 제품 버전 표기는 없었다.

실행 여부: OpenCode를 설치하거나 실행하지 않았다. 문서 페이지만 HTTP로 읽었다. `https://opencode.ai/docs/v2/` 경로는 404였으므로 V2 목차는 `/docs/` 홈에서 확인했다.

## 1. 지침 파일과 탐색 범위

- 로드 순서: 선택된 agent 또는 provider 시스템 프롬프트 → Code Mode 안내(사용 시) → MCP·reference·skill 안내 → 전역과 프로젝트의 `AGENTS.md`, 그리고 `instructions` 설정 → 날짜·환경 정보 → API로 주입된 세션 지침. 소스들은 덮어쓰지 않고 **결합**되며, 문서는 충돌을 해결하지 않는다고 적는다.
- `AGENTS.md` 탐색: 전역 `~/.config/opencode/AGENTS.md`와, 현재 작업 디렉터리에서 홈 디렉터리 방향으로 올라가며 만나는 모든 `AGENTS.md`. 홈 밖 작업공간은 프로젝트 루트까지만 본다. 문서 예시의 결합 순서는 전역, `packages/web`, `packages`, 루트 순이다(하위가 먼저).
- 하위 지침: 에이전트가 해당 영역의 파일을 읽거나 디렉터리를 나열할 때 상위 경로의 `AGENTS.md`가 로드된다. 로드된 뒤 파일을 고쳐도 자동 감지되지 않으며, 새 세션에서 반영된다. 반면 전역과 상위에서 발견된 `AGENTS.md`의 수정은 다음 모델 요청 전에 감지된다.
- `CLAUDE.md` 폴백: `AGENTS.md`가 없는 디렉터리에서는 `CLAUDE.md`를 읽는다. 전역 `~/.config/opencode/AGENTS.md`가 없으면 `~/.claude/CLAUDE.md`를 읽는다. 같은 디렉터리에 둘 다 있으면 `AGENTS.md`가 이긴다.
- 끄는 환경 변수: `OPENCODE_DISABLE_PROJECT_CONFIG=1`은 프로젝트 `AGENTS.md` 탐색만 끈다. `OPENCODE_DISABLE_CLAUDE_CODE_PROMPT=1`은 모든 `CLAUDE.md`를 끈다. `OPENCODE_DISABLE_CLAUDE_CODE=1`은 `CLAUDE.md`와 `.claude` 스킬을 함께 끈다. 서버는 시작할 때 이 값을 읽는다.
- `instructions` 배열: 파일, glob, `~/` 경로, `http(s)` URL을 넣을 수 있다. URL은 설정 로드 시 5초 제한으로 가져오며, 설정 순서대로 `AGENTS.md` 뒤에 로드된다.

## 2. 계획 · 읽기 전용 모드

- 기본 primary agent는 `build`다. `default_agent`를 지정하지 않으면 `build`를 쓰고, 그것도 없으면 표시 가능한 첫 primary agent를 쓴다.
- `plan`(primary): 일반 프로젝트 파일 편집을 거부하고, 요청이 있을 때 OpenCode 계획 파일만 쓸 수 있다. 문서는 **셸 명령은 권한 규칙으로 계속 통제된다**고 명시한다. 즉 `plan`이라는 이름만으로 셸 쓰기가 막히지 않는다.
- `explore`(subagent): 셸, 읽기, glob, grep, 웹 조회, 외부 디렉터리를 허용하고 나머지는 거부한다. 셸이 허용 목록에 있으므로 읽기 전용으로 간주하면 안 된다.
- `general`(subagent): 넓은 도구 접근을 허용하지만 질문과 subagent 실행은 기본 정책에서 거부한다.

## 3. 권한 · 승인 · 샌드박스 기본값과 우선순위

- 규칙은 `action`, `resource`, `effect` 세 필드로 쓰며, `effect`는 `allow`, `deny`, `ask` 중 하나다. 규칙은 **순서대로** 평가되고, **마지막으로 일치한 규칙**이 이긴다. 넓은 규칙을 먼저 두고 예외를 뒤에 둔다.
- 일치하는 규칙이 없으면 `ask`다. 다만 모든 agent 앞에 `*` → `allow` 기본 규칙이 있으므로 기본 상태에서 대부분의 작업은 묻지 않는다. 기본 정책은 `*.env`와 `*.env.*` 읽기를 `ask`로, `*.env.example`은 `allow`로 둔다.
- 한 작업이 여러 리소스를 확인하는 경우(예: 여러 파일 패치)에는 deny가 하나라도 있으면 거부하고, 없으면 ask가 하나라도 있으면 묻고, 아니면 허용한다.
- 적용 순서: 낮은 우선순위 설정의 규칙이 먼저 오고, 전역 규칙이 이어지며, agent 규칙이 마지막에 붙는다. agent 규칙은 전역 배열을 대체하지 않고 **뒤에 추가**된다. 커스텀 subagent는 부모 권한의 부분집합이 아니라 자기 권한을 쓴다.
- 승인 응답: `once`는 이번 요청만, `always`는 제안된 패턴을 프로젝트 범위 allow 규칙으로 저장, `reject`는 세션의 대기 중 요청을 모두 거부한다. 저장된 승인은 명시적 `deny`를 넘지 못한다.
- 셸: 내장 스캐너가 Bash, Zsh, POSIX sh, PowerShell을 분석한다. `eval`처럼 분석할 수 없는 명령은 셸 deny 규칙이 적용될 때 스캐너 오류로 실패하고, 그렇지 않으면 명령 전체에 승인을 요구한다.
- `external_directory`: 기본 정책은 허용한다. 프로젝트 밖 접근을 묻게 하려면 `external_directory`에 `*` → `ask` 규칙을 추가한다.
- `policies`: 허용을 주지 않으며, 권한 검사 결과를 강제로 `deny`로 바꾼다. 전역과 Console 관리 정책이 프로젝트 설정을 이긴다. 시스템 정책은 전부보다 우선한다.
- 샌드박스: 확인한 V2 목차에는 샌드박스 항목이 없다. 문서는 `shell`이 **호스트 사용자의 파일시스템·프로세스·네트워크 권한**으로 실행된다고 경고하고, 디렉터리 추론은 best effort라고 밝힌다.

## 4. 스킬 · hook · MCP 확장

- 스킬: `.opencode/skills/<id>/SKILL.md` 또는 소스 루트의 `<id>.md`. 호환 소스로 `.claude/skills`, `.agents/skills`를 읽고, 전역은 `~/.config/opencode/skills`를 쓴다. 프로젝트 소스는 현재 디렉터리에서 파일시스템 루트까지 상위를 탐색한다. 스킬 ID는 파일 경로로 정해지고 frontmatter의 `name`은 표시 이름이다.
- 스킬 우선순위: 같은 ID가 여럿이면 나중에 등록된 소스가 이긴다. 등록 순서는 내장 → 호환 경로 → 전역 → 프로젝트 → 설정 `skills` 배열 순이다.
- 모델에는 허용된 스킬 중 설명이 있는 것의 ID·이름·설명만 매 단계 보여 준다. 모델이 `skill` 도구로 ID를 지정하면 본문이 대화에 추가된다. `metadata.opencode/autoinvoke: false` 또는 `disable-model-invocation: true`는 목록에서만 숨기며, ID로 로드하는 것은 가능하다.
- 스킬 권한: `action`은 `skill`, `resource`는 스킬 ID다.
- 플러그인: 설정의 `plugins` 배열에 npm 패키지, 버전 지정 패키지, 로컬 디렉터리를 넣거나, `.opencode/plugins/`의 `.ts`·`.js` 파일과 패키지 디렉터리를 자동 로드한다. 전역은 `~/.config/opencode/plugins/`다. 플러그인은 도구, hook, 통합, 명령, agent를 추가할 수 있다고 문서에 적혀 있다. `-<id>`로 비활성화하며, `opencode plugin add`, `list`, `check`, `update`, `remove`를 쓴다.
- hook: 플러그인을 통해 제공된다. 설정 파일에 hook을 선언하는 방식은 확인하지 못했다(미확인).
- MCP: 서버는 `mcp.servers` 아래 이름으로 둔다. V2에서는 `mcp` 바로 아래에 서버 이름을 두지 않는다. `local`은 stdio로 `command` 배열을 실행하고, `remote`는 Streamable HTTP의 `url`에 연결한다. 원격 서버는 OAuth가 기본이며 `oauth: false`로 끈다. `disabled: true`는 연결만 막는다. 상위 설정이 같은 이름의 서버를 정의하면 서버 객체 전체를 교체한다. 명령은 `opencode mcp add`, `opencode mcp list`다.

## 5. 서브에이전트 · 병렬 · worktree

- 서브에이전트는 `mode: subagent` agent 또는 내장 `general`·`explore`다. 부모가 어떤 agent를 띄울 수 있는지는 `subagent` 권한 action으로 정한다. 서브에이전트는 새 문맥의 자식 세션에서 실행되며 **항상 백그라운드**다. 자식이 유휴 상태가 되면 부모가 보고를 받는다.
- 중첩 깊이: `subagent_depth`의 기본값은 2다. 문서는 내장 `general`이 이 한도까지 subagent를 띄울 수 있고 `explore`는 띄울 수 없다고 적는다. 그러나 Agents와 Permissions 문서는 `general`이 subagent 실행을 기본 거부한다고 적는다. 두 설명이 충돌하므로 실제 동작은 **확인되지 않았다**.
- worktree: 설정 `worktree.directory`가 새 로컬 worktree의 상위 디렉터리를 정한다. 상대 경로는 프로젝트의 정규 checkout을 기준으로 한다. 기본 전략은 Git이며, 플러그인이 전략을 등록하면 그 플러그인의 전략이 기본이 된다.
- 동시에 띄울 수 있는 개수 한도는 미확인.

## 6. 원격 · 비동기 · CI 연동

- 실행 형태: 문서 홈은 CLI, 데스크톱 앱, 웹 앱, Docker 이미지를 제공한다고 명시한다. CLI 명령 문서는 `opencode run --standalone`을 쓰는 비대화형 GitHub Actions 예제도 제공한다. 이 위키에서는 직접 실행하지 않았다.
- 백그라운드 서비스: `opencode service`로 관리하며, 환경 변수는 `opencode service set env`로 저장하고 `opencode service restart`로 반영한다(Instructions 문서 기준).
- 관리형 설정: 시스템 설정 디렉터리(`/etc/opencode`, macOS `/Library/Application Support/opencode`, Windows `%ProgramData%\opencode`), macOS MDM 프로필, Windows 레지스트리 `Config` 값이 사용자와 프로젝트 설정보다 우선한다. 문서는 관리형 설정만으로는 MCP 서버, agent, plugin 추가를 막을 수 없으므로 정책으로 제한해야 한다고 적는다.
- CI 자동화 문서는 이 조사에서 읽지 않았다(미확인).

## 7. 검증 · 리뷰 기능

- formatter: `write`, `edit`, `patch` 도구가 파일을 바꾼 뒤 포매터를 실행한다(설정 `formatter`).
- snapshots: 파일시스템 스냅샷으로 undo와 revert를 지원하며, 설정 `snapshots: false`로 끌 수 있다.
- 리뷰 전용 기능: 목차에 별도 항목이 있는지는 확인했지만 본문은 읽지 않았다. 리뷰 agent는 문서 예시에서 `mode: subagent`와 `edit` 거부 규칙으로 만든다. 이는 예시이지 내장 기능이 아니다.

## 8. 알려진 한계

- 지원되는 V1 설정은 V2에서 호환된다. 새 V2 설정에는 V2 필드명을 사용한다. `permission`은 `permissions`, `bash`는 `shell`, `task`는 `subagent`로 바뀌었다. `temperature`, `top_p`, `prompt`, `tools`, `disable`, `maxSteps` 같은 레거시 필드도 새 V2 agent 설정에 쓰지 않는다.
- agent의 `request` 헤더·본문 덮어쓰기: V2 세션 러너가 값을 보존하지만 아직 모델 요청에 보내지 않는다. 활성 요청 설정은 provider, model, variant에 둬야 한다.
- `doom_loop`, `lsp`는 V2 core permission action이 아니다. V2에는 `scout` 내장 agent가 없다.
- 세션 중 중첩 `AGENTS.md`의 수정은 자동 감지되지 않는다.
- `general`의 subagent 실행 권한은 문서 간 설명이 충돌한다(5장).

## 관련 개념

- [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Instruction_Architecture|Instruction Architecture]]: 지침 계층과 탐색 범위 설계
- [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows|Plan and Act Workflows]]: 계획과 실행의 분리
- [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Change_Security_and_Zero_Trust|Change Security and Zero Trust]]: 권한 규칙과 비신뢰 변경 심사
- [[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Parallel_Worktrees_and_Integration|Parallel Worktrees and Integration]]: 병렬 subagent와 worktree 통합

## 출처

- https://opencode.ai/docs/
- https://opencode.ai/docs/instructions/
- https://opencode.ai/docs/permissions/
- https://opencode.ai/docs/agents/
- https://opencode.ai/docs/config/
- https://opencode.ai/docs/skills/
- https://opencode.ai/docs/plugins/
- https://opencode.ai/docs/mcp-servers/
- https://opencode.ai/docs/migrate-v1/
- https://opencode.ai/docs/cli/commands/
