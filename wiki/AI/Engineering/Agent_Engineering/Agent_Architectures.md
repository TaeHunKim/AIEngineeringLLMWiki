---
order: 2
aliases: ["ai/engineering/flow_engineering/flow_engineering", "ai/engineering/flow_engineering/linear_flow/linear_flow", "ai/engineering/flow_engineering/graph_flow/graph_flow"]
---

# Agent Architectures

## 개요

에이전트 시스템을 어떻게 구성하는가에 따라 성능, 비용, 안정성이 크게 달라진다. 이 문서는 **아키텍처 선택 가이드**다 — Single Agent, Orchestrator & Sub-Agents, Router, Multi-Agent, Long-running Agent의 구조와 선택 기준을 정리하고, 각 패턴의 세부 구현은 [[AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Workflow_Patterns]](워크플로 패턴), [[AI/Engineering/Agent_Engineering/Agent_Techniques/ReAct_Pattern|ReAct_Pattern]](단일 에이전트 루프), [[AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi_Agent_Coordination]](협업·실패 모드)에 맡긴다.

## Workflow vs Agent 선택

아키텍처를 고르기 전에 **다음 단계를 누가 정하는가**를 먼저 결정한다. 단계를 미리 나열할 수 있는 구간은 코드가 흐름을 소유하는 **결정론적 워크플로**(선형/DAG)로 고정하고, 실행 중에야 다음 단계를 알 수 있는 구간에만 조건부 그래프나 에이전트 루프를 둔다. 한 시스템 안에서 둘을 섞는 것이 일반적이다.

```mermaid
flowchart TD
    T{태스크 구간의 특성} -->|"단계와 순서가 고정"| WF["결정론적 워크플로<br/>선형 · DAG"]
    T -->|"결과에 따른 분기·재시도"| CG["조건부 그래프<br/>명시적 상태 전이"]
    T -->|"다음 단계를 실행 중에 결정"| AG["에이전트 루프"]
    CG --> R{추가 요구}
    AG --> R
    R -->|"중단 후 재개·장시간 대기"| DE["Checkpoint · Durable Execution"]
    R -->|"비가역 행동"| HITL["Human-in-the-Loop 승인"]
```

| 비교 | 결정론적 워크플로 | 그래프·에이전트 |
|------|------|------|
| 흐름 | 고정된 순서 | 분기·순환 가능 |
| 디버깅·비용 예측 | 쉬움 | 어려움 |
| 적합 사례 | RAG QA, 요약, 추출·변환 | 검증 후 재시도, 승인 단계, 동적 도구 선택 |

패턴의 어휘는 [[AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Workflow_Patterns]], 상태 전이를 코드로 표현하는 방법은 [[AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph|LangGraph]], 장애 복구와 장기 대기는 [[AI/Engineering/Harness_Engineering/Durable_Execution|Durable_Execution]]에서 다룬다.

## 1. Single Agent (단일 에이전트)

가장 단순한 형태. 하나의 LLM이 도구를 호출하며 모든 결정과 실행을 담당한다.

```mermaid
flowchart LR
    U[사용자] --> AG["단일 에이전트<br/>LLM + 도구들"] --> R[응답]
```

**적합 케이스**: 도메인이 명확하고 범위가 제한적인 태스크. 최신 모델은 수십 개 도구와 긴 컨텍스트를 감당하므로, 다른 패턴으로 넘어가기 전에 단일 에이전트 + 좋은 도구 설계로 충분한지부터 확인한다.
**한계**: 작업이 길어질수록 컨텍스트가 쌓여 품질이 떨어진다([[AI/Engineering/Context_Engineering/Agentic_Context_Management|Agentic_Context_Management]]).

## 2. Orchestrator & Sub-Agents

상위의 **Orchestrator**가 계획을 세우고, 전문화된 **Sub-Agents**에게 작업을 위임한다. 각 Sub-Agent는 깨끗한 컨텍스트에서 시작해 요약된 결과만 돌려주므로, Orchestrator의 컨텍스트가 오염되지 않는다.

```mermaid
flowchart TD
    U[사용자] --> ORC["Orchestrator<br/>계획 수립 + 분배"]
    ORC --> RS[리서치 Sub-Agent]
    ORC --> CD[코딩 Sub-Agent]
    ORC --> WR[글쓰기 Sub-Agent]
    RS & CD & WR --> RES[결과 취합 → 최종 응답]
```

가장 단순한 구현은 **Sub-Agent를 도구로 감싸** Orchestrator에게 주는 것이다.

```python
import os
from langchain.agents import create_agent
from langchain.tools import tool

model = os.environ["LANGCHAIN_MODEL"]  # "provider:model"
research_agent = create_agent(model, tools=[web_search])

@tool
def research(question: str) -> str:
    """Delegate a research question to the research sub-agent."""
    result = research_agent.invoke({"messages": [{"role": "user", "content": question}]})
    return result["messages"][-1].content  # 최종 요약만 반환

orchestrator = create_agent(
    model,
    tools=[research, run_code, write_file],
    system_prompt="목표를 달성하기 위해 필요한 작업을 적절한 도구(하위 에이전트)에 위임하세요.",
)
```

**장점**: 전문화, 컨텍스트 격리, 독립 작업의 병렬화.
**단점**: Orchestrator가 병목, 위임 지시가 모호하면 Sub-Agent가 중복·누락 작업을 한다. Anthropic의 multi-agent 리서치 시스템 보고에 따르면 이 구조는 단일 에이전트보다 토큰을 수 배 더 쓰므로 가치가 높은 넓은 탐색 작업에 한정한다.

## 3. Router (라우터)

입력을 분류해 적절한 전문 에이전트 또는 파이프라인으로 보낸다.

```mermaid
flowchart TD
    Q[사용자 쿼리] --> R[Router]
    R --> FA[FAQ]
    R --> SR[검색]
    R --> DB[DB 조회]
    R --> EX[전문가 에이전트]
    FA & SR & DB & EX --> RES[통합 응답]
```

분류는 작은 LLM, [[AI/Engineering/Model_Engineering/Model_Types/Decision_Models|Decision_Models]], 임베딩 유사도 중 하나로 구현하고, 분류 결과는 [[AI/Engineering/Prompt_Engineering/Structured_Output|Structured_Output]]의 enum으로 받는다. 비용 관점의 라우팅(모델 크기 선택)은 [[AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing|Complexity_Aware_Model_Routing]]에서 다룬다.

**장점**: 간단하고 빠름, 낮은 비용.
**단점**: 라우팅 오류 시 잘못된 파이프라인 실행 — 분류 confidence가 낮으면 기본 경로로 보내는 fallback이 필요하다.

## 4. Multi-Agent (병렬/협력 에이전트)

여러 에이전트가 **병렬로 작업**하거나 **서로 협력**한다.

```mermaid
flowchart TD
    G["목표: 종합 분석 보고서"] --> A["에이전트A<br/>시장 분석"] & B["에이전트B<br/>경쟁사 분석"] & C["에이전트C<br/>재무 분석"]
    A & B & C -->|모두 완료 후| D["에이전트D<br/>종합 보고서 작성"]
```

```python
import asyncio

async def parallel_research(topic: str):
    results = await asyncio.gather(
        market_agent.ainvoke({"messages": [{"role": "user", "content": f"시장 분석: {topic}"}]}),
        competitor_agent.ainvoke({"messages": [{"role": "user", "content": f"경쟁사 분석: {topic}"}]}),
        financial_agent.ainvoke({"messages": [{"role": "user", "content": f"재무 분석: {topic}"}]}),
    )
    return await synthesis_agent.ainvoke({"messages": [{"role": "user", "content": str(results)}]})
```

Debate·Voting·Blackboard 같은 협력 프로토콜과 multi-agent 시스템의 대표 실패 모드는 [[AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi_Agent_Coordination]], 조직 구조 관점의 토폴로지는 [[AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Topology|Multi_Agent_Topology]]에서 다룬다.

## 5. Long-running Agent (장기 실행 에이전트)

수 분~수 일에 걸쳐 실행되며, 웹훅·사람 승인·외부 작업 완료 같은 이벤트를 기다렸다가 재개하는 패턴. 대규모 리팩토링, 승인 단계가 있는 규정 준수 검토, 여러 날에 걸친 리서치가 대표 사례다.

구현의 핵심은 모델이 아니라 런타임이다 — **상태 영속화(checkpoint)**, 중단 후 재개(durable execution), 장기 세션의 컨텍스트 압축이 필요하다. LangGraph의 checkpointer + `interrupt()`, 관리형 Agent Runtime([[AI/Engineering/Operations_Engineering/Agent_Deployment|Agent_Deployment]]), 계획·하위 에이전트·파일 기반 컨텍스트 오프로딩을 내장한 LangChain Deep Agents([[AI/Engineering/Agent_Engineering/Agent_Frameworks/Agent_Frameworks#LangChain Deep Agents — Agent Harness|Agent_Frameworks]])가 대표적인 선택지다. 사용자가 작업을 맡기고 떠나는 사용 형태는 [[AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background_Agents]]에서 다룬다.

## 아키텍처 선택 가이드

```mermaid
flowchart TD
    T{태스크 유형} -->|단순 FAQ/분류| RT[Router]
    T -->|단일 전문 태스크| SA[Single Agent]
    T -->|복잡한 멀티스텝| OS["Orchestrator + Sub-Agents"]
    T -->|병렬 처리 광범위 분석| MA[Multi-Agent]
    T -->|고신뢰 필요| HITL["모든 패턴 + HITL"]
    T -->|외부 이벤트·장기 태스크| LRA[Long-running Agent]
```

| 아키텍처 | LLM 호출 수 | 비용 | 속도 | 실행 시간 |
|---------|-----------|------|------|---------|
| Single | 낮음 | 낮음 | 빠름 | 초~분 |
| Router | 낮음 | 낮음 | 빠름 | 초~분 |
| Orchestrator+Sub | 중간~높음 | 중간~높음 | 중간 | 분 |
| Multi-Agent 병렬 | 높음 | 높음 | 빠름 (병렬) | 분 |
| Long-running | 가변 | 가변 | 비동기 | 시간~일 |

## AI Engineering에서의 역할

에이전트 아키텍처 선택은 AI 시스템 설계의 **핵심 아키텍처 결정**이다. 단순함에서 시작하고(Single Agent), 평가로 한계가 확인된 경우에만 Orchestrator·Multi-Agent로 확장하는 것이 모범 사례다. 복잡한 아키텍처는 성능을 높일 수 있지만 디버깅·비용·실패 모드도 함께 늘어난다.

## 관련 개념
[[AI/Engineering/Agent_Engineering/Agent_Core_Pillars|Agent_Core_Pillars]] · [[AI/Engineering/Agent_Engineering/Agent_Frameworks/LangGraph|LangGraph]] · [[AI/Engineering/Harness_Engineering/Human_in_the_Loop|Human_in_the_Loop]] · [[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols|Agent_Skills_and_Protocols]] · [[AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns|Workflow_Patterns]] · [[AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Multi_Agent_Coordination]] · [[AI/Engineering/Agent_Engineering/Agent_Applications/Background_Agents|Background_Agents]]

## 출처
- Anthropic "Building Effective Agents" — [anthropic.com](https://www.anthropic.com/engineering/building-effective-agents)
- Anthropic "How we built our multi-agent research system" — [anthropic.com](https://www.anthropic.com/engineering/multi-agent-research-system)
- LangChain Multi-agent 문서 — [docs.langchain.com](https://docs.langchain.com/oss/python/langchain/multi-agent)
- [[AI/sources/Introduction_to_Agents|Introduction_to_Agents]] (이 위키의 기존 소스, 2025년 11월 최초 발행 → 2026년 5월 업데이트)
