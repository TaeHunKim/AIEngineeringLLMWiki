---
order: 0
aliases:
  - ai/engineering/agent_engineering/agent_techniques
---

# Agent Techniques (에이전트 기법)

## 개요

**Agent Techniques**는 어떤 에이전트에든 재사용할 수 있는 설계 구성 요소와 패턴을 모은다. 워크플로 패턴, 계획·반성, 메모리, 다중 에이전트 조정, 스킬과 프로토콜이 여기에 속한다. 개별 도메인에 묶이지 않으므로 [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Agent_Applications|Agent Applications]]의 모든 사례가 이 기법들을 조합해 만들어진다.

## 하위 문서

| 문서                                                                                                            | 내용                                                                                                |
| --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Workflow_Patterns\|Workflow_Patterns]]                   | 5가지 워크플로 패턴(chaining/routing/parallelization/orchestrator-workers/evaluator-optimizer)      |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/ReAct_Pattern\|ReAct_Pattern]]                           | Thought-Action-Observation 루프 (Yao, 2022)                                                         |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Planning_and_Reflection\|Planning_and_Reflection]]       | Plan-and-Solve, Reflexion (NeurIPS 2023)                                                            |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Memory\|Agent_Memory]]                             | 기억 추출·갱신·충돌·삭제 lifecycle, provenance와 사용자 격리                                        |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Coordination\|Multi_Agent_Coordination]]     | 조정 패턴, 통신 프로토콜, 실패 모드(MASFT/MAST/Groupthink)                                          |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Multi_Agent_Topology\|Multi_Agent_Topology]]             | 노드·엣지 유형, 동적 라우팅, 조직 그래프 거버넌스                                                   |
| [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Skills_and_Protocols\|Agent_Skills_and_Protocols]] | Agent Skills(SKILL.md·progressive disclosure), MCP, A2A, AG-UI, A2UI, Agentic Commerce(ACP·UCP·AP2) |

## 관련 개념

[[ko/AI/Engineering/Agent_Engineering/Agent_Engineering|Agent Engineering]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Frameworks/Agent_Frameworks|Agent Frameworks]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Applications/Agent_Applications|Agent Applications]]
