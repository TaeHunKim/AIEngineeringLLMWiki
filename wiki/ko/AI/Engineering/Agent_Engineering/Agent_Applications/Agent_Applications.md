---
order: 0
aliases:
  - ai/engineering/agent_engineering/agent_applications
---

# Agent Applications (에이전트 적용 사례)

## 개요

**Agent Applications**는 [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Techniques|Agent Techniques]]와 [[ko/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]]이 특정 도메인에서 조합된 에이전트 유형을 다룬다. 코딩, 심층 리서치, 컴퓨터 사용·음성, 장기 실행 자율 시스템, 백그라운드 실행, 결제·커머스, 보안이 여기에 속한다. 각 문서는 해당 도메인에 고유한 제약(권한 모델, 인용 검증, 지연시간 등)과 그에 맞춘 기법 조합에 초점을 둔다.

## 하위 문서

| 문서                                                                                                  | 내용                                                                                                   |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents\|Coding_Agents]]               | 컨텍스트 파일(AGENTS.md), spec-driven 개발, Plan→Edit→Verify 루프, worktree 병렬, ACI                  |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Deep_Research_Agents\|Deep_Research_Agents]] | Planner/Researcher/Synthesizer 구조, bounded sub-agent, 인용 검증, BrowseComp                          |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents\|Computer Use Agents]]   | Claude/OpenAI CUA/Gemini 화면·브라우저 조작, Vision vs DOM 하이브리드, 샌드박스 안전 설계              |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Voice_Agents\|Voice Agents]]                 | Pipecat/LiveKit WebRTC, 턴 테이킹·VAD, Cascaded vs Native S2S 초저지연 음성 에이전트                   |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems\|Autonomous_Systems]]     | METR Time Horizon, STaR/AlphaEvolve/Darwin Gödel Machine, kill switch/HITL, 정지·인터럽트 준수         |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents\|Background_Agents]]       | 위임형·병렬형·선제형, 트리거·승인 게이트·알림, GPT-6 Pro parallel agents·Claude Duet                   |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce\|Agentic_Commerce]]         | UCP·ACP(checkout), AP2(Mandate), x402·MPP(정산) 계층, AgentCore Payments, 인프라 강제 지출 한도        |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Security_Agents\|Security_Agents]]           | AIxCC·Big Sleep·Codex Security 자율 취약점 발견·패치, GTIG 2026-11 자동화 공격 보고, 듀얼유즈 거버넌스 |

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Engineering|Agent Engineering]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Techniques|Agent Techniques]] · [[ko/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]]
