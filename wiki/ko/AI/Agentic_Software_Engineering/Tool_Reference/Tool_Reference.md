---
order: 8
title: Tool Reference
---

# Tool Reference (도구 레퍼런스)

Agentic Software Engineering 트랙의 개념 장이 원칙과 판단 기준을 다룬다면, 이 영역은 그 원칙이 실제 도구에서 어떻게 구현되어 있는지를 기록한다. 제품의 산출물 구조, 명령 이름, 기본 동작처럼 자주 바뀌는 사실은 이곳에만 쓰고, 개념 장에서는 링크로 연결한다.

## 확인 규칙

모든 도구 문서는 상단에 다음 정보를 둔다.

- **확인일**: `2026-12-21 확인` 형식. 이 날짜 이후 공식 문서가 바뀌었을 수 있다.
- **근거**: 읽은 공식 문서 URL과 버전 또는 commit SHA. 오픈소스 프로젝트는 commit을, 웹 문서만 있는 제품은 페이지 갱신 표시를 적는다.
- **실행 여부**: 다음 세 표기 중 하나를 쓴다.
  - `직접 실행`: 명령을 실행해 결과를 확인했다. 실행 환경과 종료 코드를 함께 적는다.
  - `공식 문서 기준, 직접 미실행`: 설명은 공식 문서에 근거하지만 실행하지 못했다(IDE 전용 제품, LLM이나 로그인이 필요한 명령 등).
  - `미확인`: 공식 문서에서 해당 사실을 찾지 못했다.

가격, 모델 이름, 플랜 한도, 요금 차이는 쓰지 않는다. 이 값은 자주 바뀌고 도구 선택의 판단 기준과 무관하다.

## 다시 확인할 때

다음 중 하나가 생기면 해당 문서를 다시 확인한다.

- 도구의 메이저 또는 마이너 버전이 바뀜. 명령 이름, 산출물 경로, slash command 표기가 함께 바뀌는 경우가 많다.
- 근거로 적은 commit이나 release가 바뀜.
- 공식 changelog나 페이지 갱신 표시에 해당 기능의 변경이 나타남.
- 문서의 `미확인` 항목이 공식 문서에서 확인됨.

## 문서 목록

- [[ko/AI/Agentic_Software_Engineering/Tool_Reference/SDD_Tools/SDD_Tools|SDD Tools]]: Spec-Driven Development 도구의 공통 산출물 모델, 비교표, 선택 기준. 개별 문서는 GitHub Spec Kit, Kiro, OpenSpec을 다루고, 1차 자료가 확인된 기타 접근법은 별도 문서에 둔다.
- [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Coding_Agent_Tools|Coding Agent Tools]]: 코딩 에이전트 제품의 지침, 권한, 확장, 병렬·원격 실행, 검증 기능을 같은 여덟 축으로 비교한 매트릭스와 선택 기준. 제품별 문서는 다음과 같다.
  - [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Claude_Code|Claude Code]]: 지침 탐색, 권한 모드, hooks, sandbox, subagent, GitHub Actions
  - [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Codex|Codex]]: AGENTS.md, sandbox와 승인 정책, hooks, subagent, GitHub Action, 클라우드 작업
  - [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Antigravity|Antigravity]]: Rules, 권한 프리셋, sandbox, Remote Agents, Jules 이관
  - [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/OpenCode|OpenCode]]: V2 문서 기준 지침 계층, permissions, agents, skills, plugins, MCP
  - [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Coding_Agent_Tools/Other_Coding_Agents|기타 코딩 에이전트]]: Aider, Cline, OpenHands, GitHub Copilot coding agent

SDD의 개념과 원칙은 [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec-Driven Development]]에서 다룬다. 트랙 전체 구성은 [[ko/AI/Agentic_Software_Engineering/index|Agentic Software Engineering]]을 본다.

## 관련 개념

- [[ko/AI/Agentic_Software_Engineering/Spec_and_Architecture_Management/Spec_Driven_Development|Spec-Driven Development]]
- [[ko/AI/Agentic_Software_Engineering/index|Agentic Software Engineering]]
