---
order: 0
nav_order: 40
aliases:
  - ai/engineering/agent_engineering
---

# Agent Engineering (에이전트 엔지니어링)

## 개요

**Agent Engineering**은 LLM을 단순한 텍스트 생성기가 아닌 **자율적으로 목표를 추구하는 시스템**으로 설계하는 기술이다. Lilian Weng(OpenAI, 2023)은 에이전트를 Planning·Memory·Tools 3기둥으로 정의했고, Google의 [[ko/AI/sources/Introduction_to_Agents|Introduction_to_Agents]] 백서는 **Deployment**를 4번째 요소로 더해 설명한다. 이 계층은 에이전트가 어떻게 생각하고 협업하는가를 다룬다.

```mermaid
flowchart LR
    subgraph simple["단순 LLM — 1회 호출"]
        Q[질문] --> A[답변]
    end
    subgraph agent["LLM Agent"]
        G[목표] --> P[계획] --> T[도구 실행] --> O[관찰] --> RP[재계획]
        RP -->|반복| T
        RP --> DA[목표 달성]
    end
    DEPLOY["Deployment 인프라가<br/>전체 사이클을 프로덕션에서 지탱"] -.-> agent
```

## 하위 문서

에이전트 설계 지식은 네 갈래로 나뉜다. **기초**는 에이전트의 구성 요소와 아키텍처 선택, **기법·패턴**은 어떤 에이전트에도 재사용되는 구성 요소, **프레임워크**는 이를 구현하는 라이브러리와 SDK, **적용 사례**는 특정 도메인에서 조합된 시스템 유형이다. 에이전트를 실행하는 스캐폴드는 [[ko/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]], 배포·운영 인프라는 [[ko/AI/Engineering/Operations_Engineering/Operations_Engineering|Operations Engineering]]이 다룬다.

### 기초

| 문서                                                                             | 내용                                                                |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Core_Pillars\|Agent_Core_Pillars]]   | Planning/Memory/Tools/**Deployment** 4기둥 (Weng 2023 + Deployment) |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Architectures\|Agent_Architectures]] | Single/Orchestrator/Router/Multi-Agent/**Long-running**             |

### 기법·패턴

| 문서                                                                                                            | 내용                                                                                                |
| --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Techniques\|Agent_Techniques]]                     | 카테고리 개요                                                                                       |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns\|Workflow_Patterns]]                   | 5가지 워크플로 패턴(chaining/routing/parallelization/orchestrator-workers/evaluator-optimizer)      |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/ReAct_Pattern\|ReAct_Pattern]]                           | Thought-Action-Observation 루프 (Yao, 2022)                                                         |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Planning_and_Reflection\|Planning_and_Reflection]]       | Plan-and-Solve, Reflexion (NeurIPS 2023)                                                            |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory\|Agent_Memory]]                             | 기억 추출·갱신·충돌·삭제 lifecycle, provenance와 사용자 격리                                        |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination\|Multi_Agent_Coordination]]     | 조정 패턴, 통신 프로토콜, 실패 모드(MASFT/MAST/Groupthink)                                          |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Topology\|Multi_Agent_Topology]]             | 노드·엣지 유형, 동적 라우팅, 조직 그래프 거버넌스                                                   |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols\|Agent_Skills_and_Protocols]] | Agent Skills(SKILL.md·progressive disclosure), MCP, A2A, AG-UI, A2UI, Agentic Commerce(ACP·UCP·AP2) |

### 프레임워크

| 문서                                                                                        | 내용                                                                                                                  |
| ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/Agent_Frameworks\|Agent_Frameworks]] | 프레임워크 비교와 선택 기준 — Deep Agents, Microsoft Agent Framework, CrewAI, OpenAI/Claude Agent SDK, Pydantic AI 등 |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangChain\|LangChain]]               | LCEL, v1 create_agent·Middleware                                                                                      |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph\|LangGraph]]               | StateGraph, checkpoint·재개                                                                                           |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/LlamaIndex\|LlamaIndex]]             | 인덱싱-질의 파이프라인, Workflows                                                                                     |

### 적용 사례

| 문서                                                                                                  | 내용                                                                                                   |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Agent_Applications\|Agent_Applications]]     | 카테고리 개요                                                                                          |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Coding_Agents\|Coding_Agents]]               | 컨텍스트 파일(AGENTS.md), spec-driven 개발, Plan→Edit→Verify 루프, worktree 병렬, ACI                  |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Deep_Research_Agents\|Deep_Research_Agents]] | Planner/Researcher/Synthesizer 구조, bounded sub-agent, 인용 검증, BrowseComp                          |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Computer_Use_Agents\|Computer Use Agents]]   | Claude/OpenAI CUA/Gemini 화면·브라우저 조작, Vision vs DOM 하이브리드, 샌드박스 안전 설계              |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Voice_Agents\|Voice Agents]]                 | Pipecat/LiveKit WebRTC, 턴 테이킹·VAD, Cascaded vs Native S2S 초저지연 음성 에이전트                   |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Autonomous_Systems\|Autonomous_Systems]]     | METR Time Horizon, STaR/AlphaEvolve/Darwin Gödel Machine, kill switch/HITL, 정지·인터럽트 준수         |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents\|Background_Agents]]       | 위임형·병렬형·선제형, 트리거·승인 게이트·알림, GPT-6 Pro parallel agents·Claude Duet                   |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Agentic_Commerce\|Agentic_Commerce]]         | UCP·ACP(checkout), AP2(Mandate), x402·MPP(정산) 계층, AgentCore Payments, 인프라 강제 지출 한도        |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Security_Agents\|Security_Agents]]           | AIxCC·Big Sleep·Codex Security 자율 취약점 발견·패치, GTIG 2026-11 자동화 공격 보고, 듀얼유즈 거버넌스 |

## 에이전트 적용 기준

```mermaid
flowchart LR
    subgraph no["에이전트 불필요"]
        N1["단순 Q&A<br/>RAG로 충분"]
        N2["고정된 변환 태스크<br/>Linear Flow로 충분"]
    end
    subgraph yes["에이전트 필요"]
        Y1["태스크 완료까지 여러 단계"]
        Y2["도구를 언제 쓸지 동적으로 결정"]
        Y3["중간 결과에 따라 계획 수정"]
        Y4["여러 시스템 연동<br/>코드 실행, 검색, 이메일 등"]
    end
```

## 복잡성과 신뢰도 트레이드오프

```mermaid
flowchart LR
    subgraph reliability["신뢰성 높음 →"]
        LF1[Linear Flow] --> SA1[Single Agent] --> MA1[Multi-Agent]
    end
    subgraph capability["능력 강함 →"]
        MA2[Multi-Agent] --> SA2[Single Agent] --> LF2[Linear Flow]
    end
    reliability & capability --> RULE["필요한 최소한의 복잡도를 선택하라"]
```

## AI Engineering에서의 역할

Agent Engineering은 **AI 자동화의 최전선**이다. 반복적인 지식 노동(리서치, 코드 작성, 데이터 분석)을 자율적으로 처리하는 시스템을 만들며, AI Engineering 스택의 "두뇌" 역할을 한다.

## 관련 개념

[[ko/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering|Assurance_Engineering/Guardrail_Engineering]] · [[ko/AI/Engineering/Loop_Engineering/Data_Flywheel|Loop_Engineering/Data_Flywheel]] · [[ko/AI/Engineering/Operations_Engineering/Agent_Deployment|Agent Deployment]]
