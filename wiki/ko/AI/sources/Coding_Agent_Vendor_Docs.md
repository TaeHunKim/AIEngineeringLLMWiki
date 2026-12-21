---
aliases:
  - ai/sources/coding_agent_vendor_docs
---

# Coding Agent Vendor Docs (코딩 에이전트 공식 문서 묶음)

## 메타데이터

- **파일명**: 해당 없음 (웹 문서)
- **저자**: 각 제품의 공식 문서 발행 주체 (Anthropic, OpenAI, Google, OpenCode, Aider, Cline, OpenHands, GitHub)
- **발행 시점**: 페이지가 날짜를 명시한 경우만 적었다. Anthropic 엔지니어링 글 2025-10-20, Gemini CLI 전환 공지 2026-05-19(게시). 나머지는 미기재
- **자료 유형**: 공식 문서·기술 블로그
- **관련 분야**: Agentic Software Engineering
- **확인일**: Claude Code·Codex 2026-12-21, Antigravity·OpenCode·기타 제품 2026-12-22
- **주제**: 다섯 제품 묶음의 제품 페이지가 근거로 인용한 1차 문서 목록과 확인 범위

## 요약

[[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Coding_Agent_Tools|Coding Agent Tools]]의 제품 페이지가 인용한 공식 문서와 기술 블로그를 제품별로 묶었다. 각 항목에 제품 페이지가 그 문서에서 기대는 주제를 적었다. 문서가 날짜나 버전을 명시하지 않으면 "미기재"로 표시했다. 페이지를 읽은 날짜는 제품 묶음마다 다르다. 항목별 한계와 실행 여부는 [[ko/AI/sources/Coding_Agent_Product_Docs|Coding Agent Product Docs]]에 있다.

## 자료 목록

### Claude Code (확인일 2026-12-21)

- 제품 페이지가 기록한 버전 표기: v2.1.277(AGENTS.md 직접 읽기), v2.1.283(터미널 내장 기본 auto), v2.1.302(`claude -p` 기본 manual), v2.1.349(동시 subagent 기본 한도). 어느 URL에서 확인했는지는 기록되지 않았고, 문서 자체의 발행 버전과 날짜는 미확인.
- **Memory**: https://code.claude.com/docs/en/memory. 날짜·버전: 미기재. 주제: CLAUDE.md, AGENTS.md, `.claude/rules/` 탐색 범위
- **Choose a permission mode**: https://code.claude.com/docs/en/permission-modes. 날짜·버전: 미기재. 주제: 권한 모드 표와 시작 모드 결정 순서
- **Configure permissions**: https://code.claude.com/docs/en/permissions. 날짜·버전: 미기재. 주제: 규칙 평가 순서 deny → ask → allow, 도구 제거 규칙
- **Hooks reference**: https://code.claude.com/docs/en/hooks. 날짜·버전: 미기재. 주제: hook 이벤트 목록과 `PreToolUse` 차단
- **Bash sandboxing**: https://code.claude.com/docs/en/sandboxing. 날짜·버전: 미기재. 주제: `/sandbox` 모드와 적용 범위
- **Choose a sandbox environment**: https://code.claude.com/docs/en/sandbox-environments. 날짜·버전: 미기재. 주제: 무인 실행 시 격리 환경 선택
- **Security**: https://code.claude.com/docs/en/security. 날짜·버전: 미기재. 주제: 제안 명령 검토, 신뢰할 수 없는 콘텐츠 처리 권고
- **Create custom subagents**: https://code.claude.com/docs/en/sub-agents. 날짜·버전: 미기재. 주제: subagent 정의 필드, 실행 방식, 중첩
- **Extend Claude with skills**: https://code.claude.com/docs/en/skills. 날짜·버전: 미기재. 주제: skill 디렉터리 구조와 프론트매터
- **Run parallel sessions with worktrees**: https://code.claude.com/docs/en/worktrees. 날짜·버전: 미기재. 주제: `--worktree`와 `.claude/worktrees/`
- **GitHub Actions**: https://code.claude.com/docs/en/github-actions. 날짜·버전: 미기재. 주제: `anthropics/claude-code-action`, 트리거 권한 검사, 인증 설정
- **Claude Code on the web**: https://code.claude.com/docs/en/claude-code-on-the-web. 날짜·버전: 미기재. 주제: 클라우드 세션과 environment 설정
- **Anthropic Engineering, Making Claude Code safer with sandboxing** (기술 블로그): https://www.anthropic.com/engineering/claude-code-sandboxing. 날짜: 2025-10-20. 주제: sandbox 설계 배경

### Codex (확인일 2026-12-21)

제품 페이지는 Codex CLI 버전을 확인하지 못했다고 기록했다(미확인). 클라우드 문서는 "Codex Cloud (Legacy)"와 현재 문서가 나뉘어 있다.

- **Sandbox**: https://developers.openai.com/codex/concepts/sandboxing. 날짜·버전: 미기재. 주제: sandbox mode와 OS별 구현
- **Agent approvals & security**: https://developers.openai.com/codex/agent-approvals-security. 날짜·버전: 미기재. 주제: approval policy, 승인 흐름, 보안 권고
- **Custom instructions with AGENTS.md**: https://developers.openai.com/codex/guides/agents-md. 날짜·버전: 미기재. 주제: AGENTS.override.md와 AGENTS.md 탐색, 상한
- **Config basics**: https://developers.openai.com/codex/config-basic. 날짜·버전: 미기재. 주제: 설정 파일 위치와 프로필
- **Configuration reference**: https://developers.openai.com/codex/config-reference. 날짜·버전: 미기재. 주제: 설정 키와 우선순위
- **Codex CLI**: https://developers.openai.com/codex/cli. 날짜·버전: 미기재. 주제: CLI 실행 방식
- **Slash commands in Codex CLI**: https://developers.openai.com/codex/cli/slash-commands. 날짜·버전: 미기재. 주제: `/plan`, `/permissions`, `/agents`, `/subagents`
- **Non-interactive mode**: https://developers.openai.com/codex/noninteractive. 날짜·버전: 미기재. 주제: `codex exec`의 기본 sandbox
- **Codex GitHub Action**: https://developers.openai.com/codex/github-action. 날짜·버전: 미기재. 주제: `openai/codex-action@v1` 입력값과 `drop-sudo`
- **Codex Cloud**: https://developers.openai.com/codex/cloud. 날짜·버전: 미기재. 주제: 현재 클라우드 작업 흐름
- **Codex Cloud (Legacy) environments**: https://developers.openai.com/codex/cloud/environments. 날짜·버전: 미기재. 주제: 설치 스크립트와 유지 스크립트(Legacy)
- **Codex Cloud (Legacy) internet access**: https://developers.openai.com/codex/cloud/internet-access. 날짜·버전: 미기재. 주제: 에이전트 인터넷 접근 설정(Legacy)
- **Hooks**: https://developers.openai.com/codex/hooks. 날짜·버전: 미기재. 주제: hook 위치, 이벤트, 실패 시 동작
- **Subagents**: https://developers.openai.com/codex/subagents. 날짜·버전: 미기재. 주제: `agents.*` 설정과 subagent 기본 상태
- **Agent Skills**: https://developers.openai.com/codex/skills. 날짜·버전: 미기재. 주제: `SKILL.md` 구조와 탐색 경로
- **Worktrees**: https://developers.openai.com/codex/app/worktrees. 날짜·버전: 미기재. 주제: 데스크톱 앱의 worktree 기능
- **Review GitHub pull requests with Codex**: https://developers.openai.com/codex/integrations/github. 날짜·버전: 미기재. 주제: PR 코드 리뷰와 `## Code Review Rules`
- **Auto-review**: https://developers.openai.com/codex/sandboxing/auto-review. 날짜·버전: 미기재. 주제: 승인 요청을 검토하는 AI reviewer(코드 리뷰가 아님)

### Antigravity (확인일 2026-12-22)

제품 페이지는 문서 본문에 적힌 버전 표기(App 2.39.0·2.40.0, CLI 1.5.14·1.5.28 등)를 인용했다. 각 표기가 어느 URL에 있는지는 기록하지 않았고, 해당 버전의 동작은 검증하지 않았다.

- **문서 목차**: https://antigravity.google/docs/. 날짜·버전: 미기재. 주제: 제품 구성
- **Rules**: https://antigravity.google/docs/rules/. 날짜·버전: 미기재. 주제: 탐색 경로, `trigger` frontmatter, 활성화 모드
- **Agent skills**: https://antigravity.google/docs/skills/. 날짜·버전: 미기재. 주제: `SKILL.md`, 점진적 공개, 예산
- **Agent permissions**: https://antigravity.google/docs/permissions/. 날짜·버전: 미기재. 주제: 규칙 형식, 프리셋, Deny > Ask > Allow
- **Terminal sandbox**: https://antigravity.google/docs/sandbox/. 날짜·버전: 미기재. 주제: OS별 격리, 차단 경로
- **Hooks**: https://antigravity.google/docs/hooks/. 날짜·버전: 미기재. 주제: hook 위치, CLI와 App의 차이
- **Choose an execution mode (CLI)**: https://antigravity.google/docs/cli/modes/. 날짜·버전: 미기재. 주제: CLI 실행 모드
- **Headless mode (CLI)**: https://antigravity.google/docs/cli/headless/. 날짜·버전: 미기재. 주제: `-p` 실행과 인증
- **Antigravity CLI 설정**: https://antigravity.google/docs/cli/using/. 날짜·버전: 미기재. 주제: 설정 파일 위치(일부만 확인)
- **Custom subagents**: https://antigravity.google/docs/subagents/. 날짜·버전: 미기재. 주제: subagent 호출과 workspace 옵션
- **Remote Agents**: https://antigravity.google/docs/remote-agents/. 날짜·버전: 미기재. 주제: 실행 환경, 권한 기본값, 비밀 값
- **Migrate from Jules**: https://antigravity.google/docs/migration/jules/. 날짜·버전: 페이지 날짜 표기 기준 Jules 읽기 전용 2026-11-11, 종료 2026-12-31. 주제: 종료 일정과 이관 경로
- **Migration - Antigravity CLI**: https://antigravity.google/docs/cli/gcli-migration/. 날짜·버전: 미기재. 주제: Gemini CLI 이관(목차와 질문 목록만 확인)
- **Gemini CLI 전환 공지** (GitHub Discussion): https://github.com/google-gemini/gemini-cli/discussions/27274. 날짜: 2026-05-19 게시, 2026-06-18 날짜 표기. 주제: terminal 경험을 Antigravity CLI로 옮긴다는 공지

### OpenCode (확인일 2026-12-22)

제품 페이지는 V2 문서만 근거로 삼았다. `https://opencode.ai/docs/v2/` 경로는 404였으므로 V2 목차는 `/docs/` 홈에서 확인했다. `/docs/rules/`는 instructions 페이지로 리디렉션된다. 문서에 제품 버전 표기는 없었다.

- **문서 홈 (V2 목차)**: https://opencode.ai/docs/. 날짜·버전: 미기재. 주제: 목차, 설치 경로, V1 이관 링크
- **Instructions**: https://opencode.ai/docs/instructions/. 날짜·버전: 미기재. 주제: AGENTS.md 탐색, CLAUDE.md 폴백, `instructions` 배열
- **Permissions**: https://opencode.ai/docs/permissions/. 날짜·버전: 미기재. 주제: 규칙 형식, 마지막 일치 우선, 기본 정책, 셸 스캐너
- **Agents**: https://opencode.ai/docs/agents/. 날짜·버전: 미기재. 주제: agent 위치, 모드, 내장 agent, 병합
- **Config**: https://opencode.ai/docs/config/. 날짜·버전: 미기재. 주제: 설정 위치와 우선순위, worktree, subagent depth
- **Skills**: https://opencode.ai/docs/skills/. 날짜·버전: 미기재. 주제: 탐색 경로, ID, 우선순위, 권한
- **Plugins**: https://opencode.ai/docs/plugins/. 날짜·버전: 미기재. 주제: 로드 경로, 비활성화, CLI
- **MCP servers**: https://opencode.ai/docs/mcp-servers/. 날짜·버전: 미기재. 주제: local·remote 서버, OAuth, 설정 형식

### 기타 코딩 에이전트 (확인일 2026-12-22)

제품 페이지는 대부분의 문서에 날짜나 버전이 없어, 페이지를 연 날짜를 재확인 시점으로 대신했다. OpenHands Docker Sandbox 문서는 "legacy documentation" 표기가 붙어 있다.

- **Aider, Repository map**: https://aider.chat/docs/repomap. 날짜·버전: 미기재. 주제: repo map 생성 방식과 문맥 전달
- **Aider, Linting and testing**: https://aider.chat/docs/usage/lint-test.html. 날짜·버전: 미기재. 주제: `--lint-cmd`, `--test-cmd`, `--auto-test`
- **Cline, Auto Approve & YOLO Mode**: https://docs.cline.bot/features/auto-approve. 날짜·버전: 미기재. 주제: 자동 승인 범주와 `requires_approval` 플래그
- **Cline, Plan & Act Mode**: https://docs.cline.bot/core-workflows/plan-and-act. 날짜·버전: 미기재. 주제: Plan 모드의 읽기 전용 제약
- **OpenHands, Docker Sandbox**: https://docs.openhands.dev/openhands/usage/sandboxes/docker. 날짜·버전: 미기재(legacy 표기). 주제: 원래의 Docker 샌드박스 설명
- **OpenHands, Run Each Conversation in Its Own Docker Container (Agent Canvas)**: https://docs.openhands.dev/openhands/usage/agent-canvas/backend-setup/docker-execution. 날짜·버전: 미기재. 주제: 대화별 Docker 컨테이너와 bind mount
- **OpenHands, GitHub Integration (OpenHands Cloud)**: https://docs.openhands.dev/openhands/usage/cloud/github-installation. 날짜·버전: 미기재. 주제: 저장소 권한, 단기 토큰, 이슈 라벨과 댓글 트리거
- **GitHub Copilot, Risks and mitigations for GitHub Copilot cloud agent**: https://docs.github.com/en/copilot/concepts/agents/coding-agent/risks-and-mitigations. 날짜·버전: 미기재. 주제: Git 명령 제한, 승인과 merge 제한, Actions 실행 승인
