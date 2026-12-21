---
order: 2
title: Codex
---

# Codex

OpenAI Codex는 CLI, IDE 확장, 데스크톱 앱, 클라우드 작업으로 제공된다. 이 문서는 로컬 Codex CLI를 중심으로 정리하고, 데스크톱 앱이나 클라우드에만 해당하는 동작은 그 표면을 밝힌다. 원칙과 판단 기준은 개념 장에 두고, 여기서는 제품이 실제로 무엇을 하는지만 다룬다.

- **확인일**: 2026-12-21
- **읽은 1차 자료**: 아래 `## 출처`의 OpenAI Codex 공식 문서 페이지 18건(마크다운 버전). 문서는 developers.openai.com/codex 경로로 읽었으며 문서 내부 링크는 learn.chatgpt.com/docs 도메인을 쓴다.
- **버전 표기**: 읽은 문서에서 Codex CLI 버전을 확인하지 못했다(미확인). 클라우드 문서는 "Codex Cloud (Legacy)"와 현재 문서로 나뉘어 있어, 해당 항목마다 표기한다.
- **실행 여부**: 제품을 실행하지 않았고 설정 파일도 바꾸지 않았다. 아래 내용은 모두 공식 문서 기준이다.

## ① 지침 파일과 탐색 범위

- **전역 지침**: `CODEX_HOME`(기본값 `~/.codex`)에 `AGENTS.override.md`가 있으면 그것을, 없으면 `AGENTS.md`를 읽는다. 이 위치에서는 비어 있지 않은 첫 파일만 쓴다.
- **프로젝트 지침**: 프로젝트 루트(보통 Git 루트)에서 현재 디렉터리까지 내려오면서, 각 디렉터리마다 `AGENTS.override.md` → `AGENTS.md` → `project_doc_fallback_filenames`에 적은 대체 이름 순으로 확인한다. 디렉터리당 최대 한 파일만 취한다.
- **합치기**: 루트에서 아래 방향으로 빈 줄을 사이에 두고 이어 붙이며, 현재 디렉터리에 가까운 파일이 나중에 와서 우선한다.
- **상한**: `project_doc_max_bytes`가 읽는 총량을 제한한다. 문서 기본값은 32 KiB이며, 합계가 상한에 이르면 나머지 파일은 읽지 않는다.
- **시점**: 지침 체인은 실행 시 한 번 만든다. 현재 디렉터리의 하위 디렉터리에 있는 AGENTS.md는 시작 시 로드되지 않는다. 가이드는 "현재 디렉터리에 도달하면 탐색을 멈춘다"고 설명한다.
- **루트를 못 찾을 때**: 프로젝트 루트를 찾지 못하면 현재 디렉터리만 확인한다.
- **신뢰**: 프로젝트의 `.codex/` 설정 레이어는 신뢰된 프로젝트에서만 로드된다.
- **미확인**: CLAUDE.md를 읽는지 여부는 읽은 문서에 기재가 없다.

## ② Plan·읽기 전용 모드

- **읽기 전용 샌드박스**: `read-only` 모드에서 에이전트는 파일을 읽을 수 있지만, 승인 없이는 편집하거나 명령을 실행할 수 없다.
- **전환**: `/permissions`로 읽기 전용으로 바꿔 "변경 없이 대화하거나 계획"할 수 있다고 보안 문서가 안내한다.
- **`/plan`**: 세션을 plan 모드로 바꿔 구현 전에 실행 계획을 제안하게 한다. 계획이 끝나면 "Yes, clear context and implement"를 골라 새 채팅에서 구현을 시작할 수 있다. 계획을 옮길 수 없으면 현재 채팅이 열린 채로 남는다.
- **미확인**: plan 모드가 샌드박스나 승인 정책을 어떻게 바꾸는지는 읽은 페이지에 명시되어 있지 않다. 읽기 전용 강제 여부로 해석하지 않는다.
- **비대화형 실행**: `codex exec`는 기본적으로 read-only 샌드박스에서 실행된다.
- 원칙은 [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows|Plan and Act Workflows]]에서 다룬다.

## ③ 권한·승인·sandbox 기본값과 우선순위

- **두 층의 구분**: sandbox mode는 명령이 기술적으로 할 수 있는 범위(쓰기 위치, 네트워크)를 정하고, approval policy는 언제 승인을 요청할지를 정한다.
- **sandbox mode**: `read-only`, `workspace-write`, `danger-full-access`.
- **approval policy**: `on-request`(샌드박스 안의 작업은 자동 실행하고, 경계를 넘을 때 묻는다), `never`(승인 프롬프트를 띄우지 않는다), `granular`(범주별로 묻기를 켜고 끈다). `untrusted`는 더 이상 지원되지 않으며, 설정에 남아 있으면 클라이언트가 시작되지 않을 수 있다. `on-failure`는 deprecated다.
- **기본값(CLI·IDE 기준)**: 문서는 기본값으로 네트워크 접근이 꺼져 있고, 쓰기는 활성 워크스페이스로 제한된다고 설명한다. 샌드박스는 기본 permissions mode에서 자동으로 적용된다.
- **승인 정책 기본값**: 읽은 페이지에서 CLI가 승인 정책을 지정하지 않을 때의 값은 명시되지 않았다(미확인). 문서는 예시로 `--sandbox workspace-write --ask-for-approval on-request` 조합을 "Auto" 프리셋이라고 부른다.
- **Full access**: `sandbox_mode = "danger-full-access"`와 `approval_policy = "never"`의 조합이다.
- **승인 검토자**: `approvals_reviewer`가 `user`(CLI 기본, 설정이 바꾸지 않을 때)이면 사용자가 검토한다. `auto_review`이면 별도의 AI reviewer가 요청을 검토한다. 데스크톱 앱은 기본값이 "Approve for me"(auto_review)로 설명된다.
- **적용 범위**: 샌드박스는 셸 명령이 띄운 프로그램(git, 패키지 관리자, 테스트 러너)에도 상속된다. 파일 작업만 막는 구조가 아니다.
- **OS별 구현**: macOS는 Seatbelt, Linux와 WSL2는 bubblewrap(`bwrap`을 설치해야 함), 네이티브 Windows는 PowerShell에서 Windows 샌드박스, WSL2에서는 Linux 구현을 쓴다.
- **우선순위**(높은 순): CLI 플래그와 `--config` → 프로젝트 `.codex/config.toml`(신뢰된 프로젝트, 가까운 파일 우선) → `--profile` 파일 → `~/.codex/config.toml` → 클라우드 관리 `config.toml` 기본값 → `/etc/codex/config.toml` → 내장 기본값. 관리 requirements는 이 값을 제약한다.
- **네트워크**: `sandbox_workspace_write.network_access`(boolean)로 workspace-write 안의 아웃바운드 접근을 켠다. 샌드박스 명령의 네트워크 프록시와 도메인 allowlist는 experimental이며 기본값은 꺼짐이다.
- **이름 있는 프로필**: `default_permissions`로 프로필을 고를 수 있다. 내장 프로필은 `:read-only`, `:workspace`, `:danger-full-access`다. 이 키는 `sandbox_mode`나 `[sandbox_workspace_write]`와 함께 쓰지 않는다.

## ④ Skills·hooks·MCP 확장

- **Skills**: `SKILL.md`(필수 필드 `name`, `description`)와 선택적 스크립트·참고 자료로 구성된 디렉터리다. 점진 공개 방식이어서, 시작 시에는 목록만 읽고 skill을 고를 때 전체 `SKILL.md`를 읽는다. 프롬프트에 직접 넣어 명시 호출하거나, 모델이 설명을 보고 암묵적으로 고를 수 있다(끌 수 있음). 저장소에서는 CWD부터 저장소 루트까지 각 디렉터리의 `.agents/skills`를 찾는다. 사용자 위치는 `$HOME/.agents/skills`다.
- **Hooks**: `features.hooks`가 켜져 있어야 한다. 위치는 `/etc/codex/hooks.json`(Unix), `$CODEX_HOME/hooks.json`, 신뢰된 프로젝트의 `.codex/hooks.json`이다. 관리되지 않는 hook은 실행 전에 검토와 신뢰가 필요하다. 이벤트는 `SessionStart`, `PreToolUse`, `PermissionRequest`, `PostToolUse`, `UserPromptSubmit`, `PreCompact`, `PostCompact`, `SubagentStart`, `SubagentStop`, `Stop`이다. `PreToolUse`는 명시적 거부로 도구 호출을 막을 수 있다. 백그라운드 hook은 차단이나 승인을 제어할 수 없다.
- **MCP**: `mcp_servers.<id>`로 설정하며, `default_tools_approval_mode`와 도구별 재정의로 승인 동작을 정한다. 앱(커넥터) 트래픽은 샌드박스 명령의 네트워크 프록시와 도메인 allowlist의 통제를 받지 않는다고 설정 문서가 밝힌다.
- **미확인**: 로컬 MCP 서버 프로세스가 샌드박스 안에서 실행되는지 여부.

## ⑤ Subagent·병렬·worktree

- **기본 상태**: 현재 릴리스는 subagent 워크플로를 기본으로 켠다. 각 subagent가 모델과 도구 작업을 따로 하므로 토큰 소비가 단일 에이전트 실행보다 많다. Subagent 활동은 데스크톱 앱, CLI, IDE 확장에 표시된다.
- **설정 키**: `agents.enabled`, 세션별 동시 실행 한도 `agents.max_concurrent_threads_per_session`(`agents.max_threads`는 legacy 별칭), 기본 subagent 모델과 추론 강도(`agents.default_subagent_model`, `agents.default_subagent_reasoning_effort`), 사용자 정의 역할 `agents.<name>.description`과 `agents.<name>.config_file`.
- **CLI 명령**: `/agents`는 agent 명령 센터를 열고, `/subagents`는 현재 세션에서 subagent 스레드를 전환한다.
- **Worktree**: 공식 문서에서 worktree는 데스크톱 앱 기능으로 설명된다. 로컬 checkout에서 worktree를 만들고 기준 브랜치를 고른다. 같은 프로젝트에서 독립된 채팅을 나눠 실행하기 위한 기능이며, Git 저장소에서만 동작한다. 예약 작업은 Git 저장소에서 전용 백그라운드 worktree로 실행된다.
- **미확인**: subagent 중첩 깊이의 상한, CLI에서 worktree를 만드는 방법.

## ⑥ 원격·비동기·CI 연동

- **클라우드 작업**: 현재 문서는 웹이나 데스크톱 앱에서 Work를 Cloud로 골라 시작하는 흐름을 설명한다. 각 작업은 자체 workspace를 갖고, 컴퓨터가 잠들어 있어도 계속 진행된다. 변경 파일을 검토하고, 필요하면 커밋하거나 PR을 연다.
- **클라우드 환경(Legacy 문서)**: 환경은 설치 스크립트와 재개 시 유지 스크립트를 정의한다. 설정 스크립트는 인터넷 접근이 가능하고, 에이전트의 인터넷 접근은 기본적으로 꺼져 있으며 제한 또는 무제한으로 켤 수 있다. 저장소의 AGENTS.md가 있으면 에이전트가 프로젝트의 lint·test 명령을 찾는 데 쓴다.
- **현재 클라우드 설정**: 현재 문서는 Work 네트워크 접근 설정에서 "Allow public internet access"를 켜지 않으면 명령이 관리되는 허용 호스트 목록에만 접근한다고 설명한다. 이 설정은 Legacy 환경 문서와 적용 방식이 다르므로 표면별로 확인한다.
- **GitHub Action**: `openai/codex-action@v1`이 Actions 작업에서 Codex CLI를 설치하고, 지정한 권한으로 `codex exec`를 실행한다. 주요 입력은 `prompt` 또는 `prompt-file`, `codex-args`, `sandbox`(`workspace-write`, `read-only`, `danger-full-access`), `output-file`, `codex-version`(고정 가능, 비우면 최신), `codex-home`이다. `safety-strategy`의 기본값은 `drop-sudo`로, Codex 실행 전에 sudo를 제거한다. 이 조치는 해당 작업 안에서 되돌릴 수 없다. Windows에서는 `unsafe`가 필요하며, 문서는 멀티테넌트 러너에서 `unsafe` 모드를 두지 말라고 권한다. Action은 Linux나 macOS 러너를 전제한다.
- **비대화형 `codex exec`**: 기본은 read-only 샌드박스다. 편집을 허용하려면 `--sandbox workspace-write`를 준다. 프로젝트 설정과 프로젝트 정의 MCP 서버는 신뢰된 프로젝트에서만 로드되며, `--trust`로 신뢰를 저장할 수 있다. 저장된 CLI 인증을 재사용하고, CI에서는 자격 증명을 명시적으로 주는 것이 일반적이다.

## ⑦ 검증·리뷰 기능

- **`/review`**: 작업 트리(working tree)의 변경을 검토한다. 작업 후 두 번째 시선이 필요할 때 쓰도록 안내된다.
- **GitHub PR 코드 리뷰**: Codex code review가 PR diff를 검토하고 저장소 지침을 따르며, GitHub 리뷰를 게시한다. 더 깊은 검토인 Security Review는 research preview로 제공된다. 설정은 Codex code review settings에서 한다.
- **리뷰 규칙**: `AGENTS.md`에 `## Code Review Rules` 섹션을 두면 리뷰 지침으로 쓰인다. 가까운 디렉터리의 AGENTS.md에 둘수록 해당 코드에 맞는다. 문서는 규칙을 짧게 쓰고, 포맷과 린트 검사는 CI에 맡기라고 권한다.
- **Auto-review**: 승인 요청을 별도 AI reviewer가 요청 내용과 워크스페이스 정책에 비추어 검토한다. 승인되면 계속 진행하고, 거부되면 더 안전한 방법을 찾거나 사용자에게 묻는다. 이는 승인 검토이며 코드 리뷰가 아니다.
- **Stop hook**: 턴이 끝날 때 사용자 정의 검증을 실행하는 예가 hooks 문서에 있다.
- **미확인**: `/review`가 검토하는 범위의 세부 규칙.
- 리뷰와 승인의 원칙은 [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code Review and Approval Workflows]]에서 다룬다.

## ⑧ 알려진 제약

- `untrusted` 승인 정책은 제거되었다. 오래된 설정에 남아 있으면 클라이언트가 시작되지 않을 수 있으므로 마이그레이션이 필요하다.
- **Hook은 실패 시 열린다**: `PreToolUse`에서 오류, 타임아웃, 잘못된 응답이 나면 도구가 실행될 수 있다고 hooks 문서가 명시한다. 반드시 막아야 하는 규칙은 샌드박스와 승인 정책으로도 보완해야 한다.
- **Codex Security와 구분**: 보안 문서는 Codex Security를 연결된 GitHub 저장소를 스캔하는 별도 제품으로 설명한다. 이 문서의 CLI 샌드박스와 승인 정책과는 다른 제품이다.
- **안전 모니터링**: 일부 모델 표면에서 안전 모니터링이 작업을 일시정지할 수 있다. 문서는 Codex CLI에서는 전체 findings와 재개 흐름이 제공되지 않아 작업이 끝난다고 설명한다.
- **표면별 차이**: 클라우드 문서가 Legacy와 현재 문서로 나뉘어 있고, 데스크톱 앱의 기본 승인 설정은 CLI와 다르다. 설정 값은 사용하는 표면에서 확인한다.
- **미확인**: CLI에서 승인 정책을 지정하지 않을 때의 기본값, plan 모드가 샌드박스에 주는 효과, subagent 중첩 깊이의 상한, CLI의 worktree 생성 방식.

## 관련 개념

- [[ko/AI/Agentic_Software_Engineering/Foundations_and_Delegation/Plan_and_Act_Workflows|Plan and Act Workflows]]: plan 모드의 일반 원칙
- [[ko/AI/Agentic_Software_Engineering/Review_Security_and_Merge/Code_Review_and_Approval_Workflows|Code Review and Approval Workflows]]: 리뷰와 승인 원칙
- [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference|Tool Reference]]: 제품별 동작을 모아 둔 참조 영역

## 출처

- OpenAI Codex 문서, Sandbox: https://developers.openai.com/codex/concepts/sandboxing
- OpenAI Codex 문서, Agent approvals & security: https://developers.openai.com/codex/agent-approvals-security
- OpenAI Codex 문서, Custom instructions with AGENTS.md: https://developers.openai.com/codex/guides/agents-md
- OpenAI Codex 문서, Config basics: https://developers.openai.com/codex/config-basic
- OpenAI Codex 문서, Configuration reference: https://developers.openai.com/codex/config-reference
- OpenAI Codex 문서, Codex CLI: https://developers.openai.com/codex/cli
- OpenAI Codex 문서, Slash commands in Codex CLI: https://developers.openai.com/codex/cli/slash-commands
- OpenAI Codex 문서, Non-interactive mode: https://developers.openai.com/codex/noninteractive
- OpenAI Codex 문서, Codex GitHub Action: https://developers.openai.com/codex/github-action
- OpenAI Codex 문서, Codex Cloud: https://developers.openai.com/codex/cloud
- OpenAI Codex 문서, Codex Cloud (Legacy) environments: https://developers.openai.com/codex/cloud/environments
- OpenAI Codex 문서, Codex Cloud (Legacy) internet access: https://developers.openai.com/codex/cloud/internet-access
- OpenAI Codex 문서, Hooks: https://developers.openai.com/codex/hooks
- OpenAI Codex 문서, Subagents: https://developers.openai.com/codex/subagents
- OpenAI Codex 문서, Agent Skills: https://developers.openai.com/codex/skills
- OpenAI Codex 문서, Worktrees: https://developers.openai.com/codex/app/worktrees
- OpenAI Codex 문서, Review GitHub pull requests with Codex: https://developers.openai.com/codex/integrations/github
- OpenAI Codex 문서, Auto-review: https://developers.openai.com/codex/sandboxing/auto-review
