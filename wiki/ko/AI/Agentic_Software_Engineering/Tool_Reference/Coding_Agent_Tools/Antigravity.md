---
order: 3
title: Antigravity
---

# Antigravity

Antigravity는 데스크톱 앱, IDE 확장, 터미널 CLI(`agy`), 클라우드 실행 환경인 Remote Agents로 이루어진 coding agent 제품군이다. 이 문서는 지침 탐색, 권한 우선순위, 샌드박스, hook, 원격 실행의 설정 동작을 공식 문서 기준으로 정리한다. Gemini CLI와 Jules는 현재 제품 설명이 아니라 이관 맥락으로만 다룬다.

확인일 2026-12-22.

## 근거와 읽은 문서

| 문서                           | URL                                                           | 확인 범위                                 |
| ------------------------------ | ------------------------------------------------------------- | ----------------------------------------- |
| Antigravity 문서 목차          | https://antigravity.google/docs/                              | 제품 구성                                 |
| Rules                          | https://antigravity.google/docs/rules/                        | 탐색 경로, frontmatter, 활성화 모드       |
| Agent skills                   | https://antigravity.google/docs/skills/                       | SKILL.md, 점진적 공개, 예산               |
| Agent permissions              | https://antigravity.google/docs/permissions/                  | 규칙 형식, 프리셋, 우선순위               |
| Terminal sandbox               | https://antigravity.google/docs/sandbox/                      | 운영체제별 격리, 차단 경로                |
| Hooks                          | https://antigravity.google/docs/hooks/                        | hook 위치, CLI와 App 차이                 |
| Choose an execution mode (CLI) | https://antigravity.google/docs/cli/modes/                    | 실행 모드                                 |
| Headless mode (CLI)            | https://antigravity.google/docs/cli/headless/                 | `-p` 실행, 인증                           |
| Antigravity CLI 설정           | https://antigravity.google/docs/cli/using/                    | 설정 파일 위치 (일부)                     |
| Custom subagents               | https://antigravity.google/docs/subagents/                    | 호출, workspace 옵션                      |
| Remote Agents                  | https://antigravity.google/docs/remote-agents/                | 실행 환경, 권한 기본값, 비밀 값           |
| Migrate from Jules             | https://antigravity.google/docs/migration/jules/              | 종료 일정, 이관 경로                      |
| Migration - Antigravity CLI    | https://antigravity.google/docs/cli/gcli-migration/           | Gemini CLI 이관 (목차와 질문 목록만 확인) |
| Gemini CLI 전환 공지           | https://github.com/google-gemini/gemini-cli/discussions/27274 | 2026-05-19 게시, 2026-06-18 날짜          |

실행 여부: 제품을 설치하거나 실행하지 않았다. 문서 페이지만 HTTP로 읽었다. 문서에 적힌 버전 표기(App 2.39.0·2.40.0, CLI 1.5.14·1.5.28 등)는 그대로 인용했고, 해당 버전에서의 동작은 검증하지 않았다.

## 1. 지침 파일과 탐색 범위

- 탐색 범위: 워크스페이스 폴더와 저장소 루트까지의 상위 폴더, 전역 설정을 본다. 찾은 규칙은 교체되지 않고 **모두 결합**되어 프롬프트에 들어간다.
- 폴더마다 찾는 파일: `<dir>/AGENTS.md` 또는 `GEMINI.md`, `<dir>/.agents/AGENTS.md` 또는 `GEMINI.md`, `<dir>/.agents/rules/*.md`(레거시 `.agent/rules/*.md`).
- 하위 폴더 비탐색: 워크스페이스 아래 하위 폴더의 규칙은 agent가 그 파일을 읽어도 로드되지 않는다. `.agents/rules/`는 직계 `.md`만 스캔하며, 하위 폴더 파일(예: `frontend/react.md`)은 `.agents/rules.json`에 명시 등록해야 한다.
- 전역: `~/.gemini/AGENTS.md`, `~/.gemini/GEMINI.md`, `~/.gemini/config/AGENTS.md`, `~/.gemini/config/GEMINI.md`는 frontmatter 없이 항상 활성이다. `~/.gemini/config/rules/*.md`는 frontmatter가 필요하다.
- `.agents/rules/*.md`는 `trigger` frontmatter가 필수다. 허용 값은 `always_on`, `model_decision`, `glob`, `manual`이다. frontmatter가 없거나 값이 잘못되면(예: `alwaysOn`) 규칙이 **조용히 버려진다**.
- 규칙 예산은 20,000 토큰이다. 예산을 넘는 규칙은 `description`을 대체 문맥으로 쓴다.
- Remote Agents에서는 연결된 GitHub 저장소의 `AGENTS.md`·`GEMINI.md`와 원격 `~/.gemini`의 같은 파일이 자동 로드된다.
- 저장소 수준의 MCP 서버, hook, custom agent, plugin은 Workspace trust에 따라 달라진다. 신뢰하지 않은 워크스페이스의 `.agents/hooks.json`은 Restricted Mode에서 차단된다.

## 2. 계획 · 읽기 전용 모드

- CLI 실행 모드는 `default`, `accept-edits`, `auto`, `plan`이며 `Shift + Tab`으로 순환한다. `default`는 파일 쓰기 전에 diff를 보여주고 셸 명령 전에 묻는다. `auto`는 워크스페이스 편집과 안전한 명령을 자동 승인한다고 문서에 적혀 있으며, 사용할 수 있는 환경에서 기본값이다.
- `plan` 모드는 `/plan` 지시 접두어를 붙여 코드를 쓰기 전에 분석하고 단계를 세우게 하는 방식으로 설명된다. 문서는 이 모드가 파일이나 셸을 기계적으로 막는다고 하지 않는다.
- 명시적 allow·ask·deny 규칙은 모든 실행 모드에서 계속 우선한다.
- 미확인: `plan` 모드에서 셸 쓰기가 권한 엔진 수준에서 차단되는지 여부.

## 3. 권한 · 승인 · 샌드박스 기본값과 우선순위

- 권한 대상은 `action(target)` 형식이다. 예: `read_file`, `write_file`, `command`, `read_url`, `execute_url`, `download_url`, `mcp`. `command`는 토큰 접두사 또는 `regex:` 접두사로 맞춘다.
- 우선순위: **Deny > Ask > Allow**. 문서 예시는 `command(*)`를 Ask에, `command(git)`을 Allow에 두면 Ask가 이긴다고 설명한다.
- 프리셋은 규칙 아래 층에 깔리며, 설정한 allow·deny·ask 규칙이 프리셋보다 우선한다.
  - `Request Review`(기본): 샌드박스를 쓸 수 있으면 샌드박스 안에서 실행하고, 밖으로 나가는 명령은 묻는다. v2.39.0부터 `Default`와 `Request Review`가 이 항목으로 통합되었다.
  - `Auto`: 샌드박스 안은 허용하고, 밖의 명령은 안전하고 되돌릴 수 있는 것만 자동 통과시킨다. 샌드박스 문서는 기업·업무 계정에서는 현재 쓸 수 없다고 적는다.
  - `Turbo`: 샌드박스를 끄고 명령과 전체 파일시스템을 제한 없이 허용한다.
- 적용 범위: 전역 프리셋 → 프로젝트별 override(새 프로젝트 기본값 `Inherit Global`) → 대화별 선택기. 대화별 선택은 전역·프로젝트 기본값을 바꾸지 않는다.
- 샌드박스 구현: Linux는 namespace, macOS는 `sandbox-exec`(Seatbelt), Windows는 AppContainer를 쓴다. Windows는 Windows 11 24H2 이상과 2026년 8월 업데이트 이상이 필요하다. 기본으로 `~/.ssh`, `.env`, `~/.git-credentials`, 사용자 설정 폴더를 차단하고, 네트워크는 승인된 도메인으로 제한한다.
- 샌드박스 밖 실행: 네트워크나 시스템 서비스가 필요한 명령은 agent가 샌드박스 밖 실행을 요청한다. 이 명령은 호스트 권한으로 실행된다. `Request Review`에서는 `command(...)` allow 규칙이 없으면 승인을 받는다.
- Remote Agents는 로컬과 별도 설정을 쓰며 기본값은 `Always proceed (Turbo)`다.

## 4. 스킬 · hook · MCP 확장

- 스킬: `.agents/skills/<name>/SKILL.md`(레거시 `.agent/skills`). frontmatter는 `name`(없으면 폴더명), `description`, `disable-slash-command`를 쓴다. 매 턴 이름과 설명만 보여주고, 관련 있으면 본문을 읽는다.
- 스킬 예산: 파일 읽기 한 번에 800줄 또는 46,080바이트, 미리 넣는 본문 24,000바이트, 사용자 스킬·custom subagent·workflow·MCP 도구가 공유하는 20,000 토큰.
- Remote Agents: 저장소의 `.agents/skills`와 Customizations에 올린 개인 스킬이 로드된다. 로컬에만 설치한 스킬은 원격 세션에서 쓸 수 없다.
- hook: 도구 실행 직전·직후에 스크립트나 명령을 실행한다. 위치는 `.agents/hooks.json`(워크스페이스), `~/.gemini/config/hooks.json`(전역), 설치된 plugin의 `hooks.json`이다. CLI의 `~/.gemini/antigravity-cli/settings.json` 안의 hook은 로드되지 않는다. CLI에서는 `/hooks`로 로드된 hook을 확인한다.
- 이식형 hook: App v2.39.0 이상은 Agent Plugins 1.1.0 명세의 `SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PostToolUse`, `Stop`을 지원한다.
- MCP: 권한 대상은 `mcp(server/tool)`, `mcp(server/*)`, `mcp(*)`다. MCP 설정 형식은 이 조사에서 읽지 않았다(미확인). 확장 단위는 Gemini CLI의 extensions를 잇는 "Antigravity plugins"라고 공지되었다. plugin 세부는 미확인.

## 5. 서브에이전트 · 병렬 · worktree

- 부모 agent가 `invoke_subagent` 도구로 서브에이전트를 띄운다. 여러 개를 동시에 띄울 수 있다고 문서에 적혀 있다.
- 워크스페이스 옵션: `inherit`(부모와 같은 작업공간), `branch`(격리된 Git worktree 생성), `share`(디렉터리 저장소 공유).
- 서브에이전트는 부모의 대화 이력 없이 새 문맥에서 시작한다. 실행 중이거나 유휴 상태인 로컬 서브에이전트에는 직접 메시지를 보낼 수 있다(원격 대화와 종료된 서브에이전트는 제외). CLI에서는 `Alt + J`로 진행을 본다.
- 내장 서브에이전트: `research`(코드 탐색), `browser` 등. 전체 목록은 확인하지 않았다.
- 동시 실행 개수 한도와 서브에이전트의 권한 상속 방식은 미확인.

## 6. 원격 · 비동기 · CI 연동

- Remote Agents는 Google이 관리하는 격리된 클라우드 환경에서 실행된다. 브라우저를 닫거나 노트북이 잠들어도 장기 작업이 이어진다고 문서에 적혀 있다. 웹, App, Mobile, CLI(`--remote-agent`)에서 시작한다.
- 업무 계정은 관리자가 Gemini Admin Console에서 `Hosted remote agents`를 켜야 하며 기본값은 꺼짐이다. 업무 계정에서는 GitHub 저장소 연결과 OAuth 마켓플레이스 플러그인이 Remote Agents에서 제공되지 않는다고 적혀 있다.
- 비밀 값: `Network secrets`는 원격 환경 안에서 보이지 않고, 프록시가 허용된 호스트로 가는 HTTP 요청에만 붙인다(Bearer, 커스텀 헤더, Basic, cookie, query). `Environment variables`는 원격 셸에서 그대로 읽힌다. 문서는 API 키에는 Network secrets를 쓰고, `.agents/environment.json`이나 setup 스크립트에 비밀을 하드코딩하지 말라고 권한다. CLI에서는 `/credentials`로 관리한다.
- 원격 권한 기본값은 `Always proceed (Turbo)`다. 원격에서는 Auto 프리셋을 아직 지원하지 않는다.
- Headless: `agy -p`(또는 `--print`, `--prompt`)로 프롬프트 하나를 실행하고 종료한다. 응답은 stdout, 진단은 stderr로 나간다. 캐시된 인증을 쓰므로 먼저 대화형으로 인증해야 하며, 터미널이 없는 CI에서 인증이 없으면 멈추지 않고 인증 오류로 끝난다. 헤드리스 실행에서 승인을 받을 수 없는 작업은 soft denial로 거부되고 실행은 계속될 수 있다. stderr의 거부와 실제 산출물을 확인해야 하며 종료 코드 0을 요청한 작업의 완료로 간주하지 않는다.
- Jules 이관: 문서에 따르면 Jules는 2026-11-11 이후 읽기 전용이고 2026-12-31에 종료될 예정이다. 자동 가져오기 도구는 없으며, 공식 export 스크립트로 데이터를 저장한 뒤 Remote Agents에서 프로젝트를 다시 설정하도록 안내한다.

## 7. 검증 · 리뷰 기능

- 목차에는 Review changes, Artifacts, Implementation plan, Walkthrough 항목이 있으나 본문을 읽지 않았다. 해당 기능의 세부는 미확인.
- 확인된 내용: CLI `default` 모드는 파일을 쓰기 전에 인라인 diff를 보여주고 승인을 요구한다. hook으로 파일 쓰기 후 formatter를 실행하는 것이 문서 예시(prettier)로 나온다.

## 8. 알려진 한계

- Gemini CLI 전환: 2026-05-19 메인테이너 공지에서 terminal 경험을 Antigravity CLI로 옮긴다고 발표했다. 2026-06-18은 Gemini CLI가 Google AI Pro·Ultra 및 무료 사용자 요청을 더 이상 처리하지 않는 날짜이며, CLI 전환일 자체가 아니다. 기업 라이선스 등 일부 접근은 유지된다고 공지되었다.
- Jules: 2026-12-31 종료 예정이다(6장). 2026-12-22 기준으로 종료까지 9일 남았다.
- 샌드박스: Windows는 특정 빌드가 필요하고, Auto 프리셋은 기업·업무 계정에서 쓸 수 없다.
- 원격: Auto 프리셋 미지원, 업무 계정 제한이 있다.
- 버전 민감성: 프리셋 이름과 구성은 v2.39.0에서 바뀌었다. 문서에 적힌 버전 기준으로만 인용했다.
- 지침: 하위 폴더 규칙은 로드되지 않고, 잘못된 frontmatter는 경고 없이 버려진다.

## 관련 개념

- [[ko/AI/Agentic_Software_Engineering/Repository_Context_and_Harness/Instruction_Architecture|Instruction Architecture]]: 지침 계층과 탐색 범위 설계
- [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows|Plan and Act Workflows]]: 계획과 실행의 분리
- [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Change_Security_and_Zero_Trust|Change Security and Zero Trust]]: 권한과 비신뢰 변경 심사
- [[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Async_CI_and_Remote_Agents|Async CI and Remote Agents]]: 원격 실행과 CI 연동

## 출처

- https://antigravity.google/docs/
- https://antigravity.google/docs/rules/
- https://antigravity.google/docs/skills/
- https://antigravity.google/docs/permissions/
- https://antigravity.google/docs/sandbox/
- https://antigravity.google/docs/hooks/
- https://antigravity.google/docs/cli/modes/
- https://antigravity.google/docs/cli/headless/
- https://antigravity.google/docs/cli/using/
- https://antigravity.google/docs/subagents/
- https://antigravity.google/docs/remote-agents/
- https://antigravity.google/docs/migration/jules/
- https://antigravity.google/docs/cli/gcli-migration/
- https://github.com/google-gemini/gemini-cli/discussions/27274
