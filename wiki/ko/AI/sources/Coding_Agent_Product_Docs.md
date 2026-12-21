---
aliases:
  - ai/sources/coding_agent_product_docs
---

# Coding Agent Product Docs (코딩 에이전트 제품 문서 확인 기록)

## 메타데이터

- **파일명**: 해당 없음 (공식 문서 묶음)
- **저자**: 각 제품의 공식 문서 발행 주체 (Anthropic, OpenAI, Google, OpenCode, Aider, Cline, OpenHands, GitHub)
- **발행 시점**: 제품별 확인 문서의 발행일은 대부분 미기재. 제품 페이지가 기록한 날짜만 옮겼다
- **자료 유형**: 공식 문서 묶음
- **관련 분야**: Agentic Software Engineering
- **확인일**: 제품별로 다름 (아래 각 절)
- **주제**: 코딩 에이전트 제품 페이지가 근거로 삼은 사실, 확인일, 실행 여부, 한계

## 요약

[[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Coding_Agent_Tools|Coding Agent Tools]]의 제품 페이지가 실제로 기대는 사실을 제품마다 줄여 적었다. 각 절은 확인일, 읽은 범위, 버전 근거, 페이지가 기대는 사실, 실행 여부, 한계 한 줄로 이루어진다. 문서 URL은 [[ko/AI/sources/Coding_Agent_Vendor_Docs|Coding Agent Vendor Docs]]에 한 번씩만 적었다. 제품 사실의 정본은 제품 페이지다.

## 자료 목록

### Claude Code

- **확인일**: 2026-12-21
- **읽은 범위**: 공식 문서 12건과 Anthropic 엔지니어링 글 1건
- **버전 근거**: 기능별 버전 표기 4종(v2.1.277, v2.1.283, v2.1.302, v2.1.349). 문서 자체의 발행 버전은 미확인
- **페이지가 기대는 사실**: 권한 모드 6종과 시작 모드 결정 순서, 규칙 평가 deny → ask → allow, sandbox 기본 꺼짐과 셸 명령 한정, `claude -p`가 승인이 필요한 호출을 거부, subagent 동시 실행 기본 한도
- **실행 여부**: 제품을 설치하거나 실행하지 않았고 설정 파일도 바꾸지 않음. 공식 문서 기준
- **한계**: 기본 모드는 버전과 실행 방식에 따라 달라지므로 실제 기본값은 실행 환경에서 확인해야 한다

### Codex

- **확인일**: 2026-12-21
- **읽은 범위**: 공식 문서 18건. Cloud 문서는 Legacy와 현재 문서가 병존
- **버전 근거**: Codex CLI 버전은 읽은 문서에서 확인하지 못함(미확인)
- **페이지가 기대는 사실**: sandbox mode와 approval policy의 분리, 네트워크 기본 꺼짐, 설정 우선순위, `PreToolUse` hook, GitHub Action의 `drop-sudo` 기본값, `codex exec` 기본 read-only, auto-review는 승인 검토
- **실행 여부**: 제품을 설치하거나 실행하지 않았고 설정 파일도 바꾸지 않음. 공식 문서 기준
- **한계**: CLI의 기본 승인 정책, plan 모드가 샌드박스에 주는 효과, 로컬 MCP 서버의 샌드박스 적용 여부는 문서에서 확인하지 못함

### Antigravity

- **확인일**: 2026-12-22
- **읽은 범위**: 공식 문서 13건과 Gemini CLI 전환 공지(GitHub Discussion) 1건
- **버전 근거**: 문서 본문의 App 2.39.0·2.40.0, CLI 1.5.14·1.5.28 표기를 인용. 해당 버전의 동작은 검증하지 않음
- **페이지가 기대는 사실**: Rules의 `trigger` frontmatter 필수와 하위 폴더 규칙 비탐색, Deny > Ask > Allow와 프리셋 3종, OS별 sandbox 구현, hook 위치, Remote Agents 기본 Turbo, Jules 종료 예정 2026-12-31
- **실행 여부**: 제품을 설치하거나 실행하지 않음. 문서 페이지만 HTTP로 읽음
- **한계**: 검증·리뷰 기능 본문과 MCP 설정 형식을 읽지 않았고, 업무 계정 제약은 문서 기술 범위에 한정된다

### OpenCode

- **확인일**: 2026-12-22
- **읽은 범위**: V2 문서 8건. V1 문서와 웹 검색 결과는 사용하지 않음
- **버전 근거**: 문서에 제품 버전 표기 없음. `https://opencode.ai/docs/v2/`는 404였고 V2 목차는 `/docs/` 홈에서 확인
- **페이지가 기대는 사실**: AGENTS.md 탐색과 CLAUDE.md 폴백, permissions의 마지막 일치 우선, plan·explore·general의 기본 권한 설명, skills 소스 우선순위, `mcp.servers` 설정 형식, `subagent_depth` 기본 2
- **실행 여부**: 제품을 설치하거나 실행하지 않음. 문서 페이지만 HTTP로 읽음
- **한계**: `general`의 subagent 실행 권한에 대한 문서 설명이 충돌하고, 샌드박스 항목과 CI 자동화 문서는 확인하지 못함

### 기타 코딩 에이전트 (Aider·Cline·OpenHands·GitHub Copilot)

- **확인일**: 2026-12-22
- **읽은 범위**: 공식 문서 8건(Aider 2, Cline 2, OpenHands 3, GitHub Copilot 1)
- **버전 근거**: 대부분의 문서에 날짜와 버전이 없음. OpenHands Docker Sandbox 문서는 legacy로 표기됨
- **페이지가 기대는 사실**: Aider의 repo map과 자동 lint·test, Cline Plan 모드의 읽기 전용 제약과 모델 플래그 기반 자동 승인, OpenHands의 대화별 Docker 컨테이너, Copilot agent의 Git 명령과 merge 제한
- **실행 여부**: 제품을 설치하거나 실행하지 않음. 문서 페이지만 HTTP로 읽음
- **한계**: 네 제품 모두 확장 메커니즘과 권한 모델 대부분이 미확인이며, 제품마다 비교축 커버리지가 다르다

## 관련 개념

- [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Coding_Agent_Tools|Coding Agent Tools]]: 제품 비교 매트릭스와 선택 기준
- [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference|Tool Reference]]: 확인 규칙과 재확인 기준
- [[ko/AI/sources/Coding_Agent_Vendor_Docs|Coding Agent Vendor Docs]]: 문서 URL 목록
