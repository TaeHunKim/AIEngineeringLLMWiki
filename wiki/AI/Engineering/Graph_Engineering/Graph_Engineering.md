---
order: 0
nav_order: 90
---

# Graph Engineering (그래프 엔지니어링)

## 개요

**Graph Engineering**은 2026년 7월 전후로 업계에서 부상한 용어로, [[AI/Engineering/Loop_Engineering/Loop_Engineering|Loop Engineering]]의 다음 단계를 가리킨다. Loop Engineering이 **에이전트 하나의 행동 사이클**(observe → reason → act → verify)을 프로그래밍 가능하게 만드는 것이었다면, Graph Engineering은 **여러 loop와 에이전트로 이뤄진 조직 전체**를 엔지니어링 대상으로 삼는다 — 누가 존재하고, 무엇을 소유하고, 어떤 전이(transition)가 허용되며, 서로 다른 루프들이 어떻게 서로를 감시·제약·교정하는가를 명시적으로 설계하는 작업이다.

```mermaid
flowchart LR
    A["Prompt Engineering<br/>(단일 응답 제어)"] --> B["Context Engineering<br/>(모델이 보는 것 제어)"]
    B --> C["Harness Engineering<br/>(도구/메모리/검증 전체)"]
    C --> D["Loop Engineering<br/>(에이전트 1개의 개선 사이클)"]
    D --> E["Graph Engineering<br/>(여러 loop/에이전트의 네트워크)"]
```

## 명명 계보

Carlos E. Perez(Intuition Machine)는 이를 `prompt → context → harness → loop → graph engineering`으로 이어지는 명명 계보의 최신 단계로 정리한다. LangChain(Sydney Runkle)은 "그래프로 에이전트를 구성하는 일 자체는 LangGraph가 3년째 해온 것"이라며 새로움을 반박하고, 멀티에이전트 조직 설계라는 문제의식은 Horling & Lesser(2005)의 조직 패러다임 서베이까지 거슬러 올라간다. 실질적으로 새로운 것은 두 가지다: **그래프의 각 노드에 스스로 추론·행동하는 완전한 에이전트가 들어간다는 점**, 그리고 그래서 설계 시점에 고정된 조직도가 아니라 **런타임에 형태가 바뀌는 조직을 거버넌스 단위로 다뤄야 한다는 점**이다.

## 세 가지 관점

같은 용어를 세 진영이 서로 다른 각도에서 정의한다. 하위 문서는 TrueFoundry·Eigent의 관점(조직 토폴로지, loop-of-loops)을 중심으로 다룬다.

| 관점 | 핵심 주장 | 초점 |
|------|-----------|------|
| **LangChain** | 그래프(노드/엣지/state)로 에이전트 행동에 구조적 제약을 부여. 새로운 것은 노드 안에 완전한 에이전트가 들어갈 수 있다는 점 | 구현 메커니즘 |
| **TrueFoundry** | 멀티에이전트 시스템의 **토폴로지**(누가 존재하고, 무엇을 소유하고, 어떤 전이가 허용되는가)를 명시적으로 설계 | 조직 구조 + 거버넌스 |
| **Eigent** | 여러 feedback loop(메트릭, eval, 감사, 정책, 워크플로)를 서로 감시·제약·교정하는 네트워크로 엮는 작업 | loop들의 네트워크 |

## 하위 문서

| 문서 | 내용 |
|------|------|
| [[AI/Engineering/Graph_Engineering/Multi_Agent_Topology\|Multi-Agent Topology]] | 노드/엣지 유형, 동적 라우팅(LangGraph `Send()`), 거버넌스(identity/budget/guardrail hook), Graph-of-Agents 학술 근거 |
| [[AI/Engineering/Graph_Engineering/Loop_Networks_and_Anchors\|Loop Networks and Anchors]] | Work Graph vs Improvement Graph, 4대 구조적 실패 모드(Goodhart's Law 등), Anchor(외부 고정 기준점) |

## 다른 그래프 개념과의 경계

| 개념 | 그래프의 의미 | 답하는 질문 |
|---|---|---|
| [[AI/Engineering/Flow_Engineering/Graph_Flow/Graph_Flow\|Graph Flow]] | 실행 흐름 그래프 (StateGraph, 조건부 엣지, 순환) | 그래프를 어떻게 코드로 짜는가 |
| [[AI/Engineering/Context_Engineering/Retrieval_Strategies/GraphRAG/GraphRAG\|GraphRAG]] / [[AI/Engineering/Context_Engineering/Retrieval_Strategies/GraphRAG/Knowledge_Graph/Knowledge_Graph\|Knowledge Graph]] | 데이터 그래프 (엔티티-관계) | 무엇을 검색하는가 |
| Graph Engineering | 조직 그래프 (노드의 권한·예산, loop 간 감시·거부권) | 누가 무엇을 할 수 있는가 |

## AI Engineering에서의 역할

Graph Engineering은 단일 에이전트·단일 루프 수준에서는 보이지 않던 실패 — 서로 다른 loop가 충돌하거나(Inter-loop Conflict), 한 에이전트의 최적화가 다른 에이전트의 목표를 훼손하는 것 — 를 드러내고 관리하는 최상위 계층이다. [[AI/Engineering/Loop_Engineering/Loop_Engineering|Loop Engineering]]이 "시스템 하나가 스스로 개선되는가"를 다뤘다면, Graph Engineering은 "여러 개선 시스템들이 서로를 방해하지 않고 함께 개선되는가"를 다룬다.

## 관련 개념
[[AI/Engineering/Loop_Engineering/Loop_Engineering|Loop_Engineering/Loop_Engineering]] · [[AI/Engineering/Flow_Engineering/Graph_Flow/Graph_Flow|Flow_Engineering/Graph_Flow/Graph_Flow]] · [[AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination|Agent_Engineering/Multi_Agent_Coordination]] · [[AI/Engineering/Harness_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance|Harness_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance]]

## 출처
- Horling, B. & Lesser, V. (2005) "A Survey of Multi-agent Organizational Paradigms" — Knowledge Engineering Review 19(4):281-316
- LangChain, ["3 Years of Graph Engineering with LangGraph"](https://www.langchain.com/blog/3-years-of-graph-engineering-with-langgraph) (2026)
- LangChain, ["The Art of Loop Engineering"](https://www.langchain.com/blog/the-art-of-loop-engineering) (2026)
- TrueFoundry, ["Graph Engineering for Multi-Agent Systems: Architecture, Governance, and Observability"](https://www.truefoundry.com/blog/graph-engineering-enterprise-guide) (2026)
- Eigent, ["Graph Engineering for AI Agents"](https://www.eigent.ai/blog/graph-engineering-ai-agents) (2026)
- Carlos E. Perez (Intuition Machine), ["Is Graph Engineering Here? LangChain Says It's Nothing New"](https://ai-engineering-trend.medium.com/is-graph-engineering-here-langchain-says-its-nothing-new-17a35a2bad37) (2026)
