---
order: 6
---

# Long-Running and Parallel Work (장기 실행과 병렬 작업)

## 개요

한 세션에 끝나지 않는 작업, 여러 에이전트가 동시에 건드리는 저장소, 사람이 없는 시간에 도는 실행은 모두 같은 질문을 남긴다. 에이전트의 상태는 어디에 남고, 충돌은 어떻게 합쳐지며, 실행은 언제 멈추고, 누가 승인하는가. 이 챕터는 그 질문을 세 문서로 나눠 다룬다. 장기 작업의 인계 기록을 어떤 형식으로 남기는지, 병렬 작업을 어떻게 격리하고 병합하는지, 원격 실행의 권한을 어떻게 제한하는지가 주요 내용이다.

## 문서 구성

- [[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Session_Handoff_and_Long_Horizon_Tasks|Session_Handoff_and_Long_Horizon_Tasks]]: 초기화 산출물, 한 번에 한 기능, 재개 절차, 완료 판정, 중단 한도
- [[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Parallel_Worktrees_and_Integration|Parallel_Worktrees_and_Integration]]: 격리 단위, 공통 실패의 분할, 파일 분리 뒤의 계약 충돌, 병합 순서와 재검증, 동시 리뷰 한도, 공유 host 경로
- [[ko/AI/Agentic_Software_Engineering/Long_Running_and_Parallel_Work/Async_CI_and_Remote_Agents|Async_CI_and_Remote_Agents]]: 이슈에서 PR까지 이어지는 비동기 흐름, 트리거 제한, 원격 실행의 자동 실행 범위와 credential 점검, 계획 승인 대기

## 핵심 질문

> 세션을 넘고, 여러 갈래로 나뉘고, 사람 없이 도는 에이전트의 상태·충돌·중단·승인은 무엇으로 고정하는가?

세 문서는 상태를 파일과 기록으로 고정하고, 충돌을 공유 계약과 병합 순서로 관리하고, 실행 범위를 트리거와 권한으로 제한한다는 같은 원칙을 공유한다. 제품별 기본값과 설정 항목은 [[ko/AI/Agentic_Software_Engineering/Tool_Reference/Tool_Reference|Tool_Reference]]에서 확인한다.

## 관련 개념

[[ko/AI/Agentic_Software_Engineering/index|Agentic Software Engineering]] · [[ko/AI/Engineering/Harness_Engineering/Durable_Execution|Durable_Execution]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background_Agents]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi_Agent_Coordination]]

## 출처

- **[1]** Anthropic, "Effective harnesses for long-running agents", 2025-11-26 — https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents (확인일 2026-12-21)
- **[2]** OpenAI, "Harness engineering: leveraging Codex in an agent-first world", 2026-02-11 — https://openai.com/index/harness-engineering/ (확인일 2026-12-21)
- **[3]** Stripe, "Minions: Stripe's one-shot, end-to-end coding agents", 2026-02-09 — https://stripe.dev/blog/minions-stripes-one-shot-end-to-end-coding-agents (확인일 2026-12-21)
- **[4]** Anthropic, "Building a C compiler with a team of parallel Claudes", 2026-02-05 — https://www.anthropic.com/engineering/building-c-compiler (확인일 2026-12-21)
- **[5]** OpenHands Docs, "Run Each Conversation in Its Own Docker Container" — https://docs.openhands.dev/openhands/usage/agent-canvas/backend-setup/docker-execution (확인일 2026-12-21)
- **[6]** GitHub, "GitHub Copilot cloud agent", GitHub Docs — https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent (확인일 2026-12-21)
- **[7]** OpenHands, "Getting started with OpenHands Cloud", OpenHands Docs — https://docs.openhands.dev/openhands/usage/cloud/openhands-cloud (확인일 2026-12-21)
- **[8]** Google, "Remote Agents", Antigravity Docs — https://antigravity.google/docs/remote-agents/ (확인일 2026-12-21)
- **[9]** OpenAI, "An open-source spec for Codex orchestration: Symphony", 2026-04-27 — https://openai.com/index/open-source-codex-orchestration-symphony/ (확인일 2026-12-21)
- **[10]** openai/symphony, GitHub 저장소 (Apache-2.0 표기) — https://github.com/openai/symphony (확인일 2026-12-21)
