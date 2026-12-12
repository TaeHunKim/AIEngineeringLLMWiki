---
order: 0
---

# Agent Infrastructure (에이전트 인프라·운영)

## 개요

**Agent Infrastructure**는 에이전트를 만들고, 프로덕션에 배포하고, 관측·평가하는 기반을 다룬다. 프레임워크, 배포 런타임, AgentOps, Eval-Driven Development가 여기에 속한다. [[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Techniques|Agent Techniques]]가 에이전트 안에서 무엇을 설계할지를 다룬다면, 이 카테고리는 그 에이전트를 어떻게 돌리고 검증할지를 다룬다.

## 하위 문서

| 문서 | 내용 |
|------|------|
| [[AI/Engineering/Agent_Engineering/Agent_Infrastructure/Agent_Frameworks\|Agent_Frameworks]] | LangGraph, Deep Agents, Microsoft Agent Framework, CrewAI, OpenAI/Claude Agent SDK, Pydantic AI, Agno/Mastra, Spring AI/Dapr |
| [[AI/Engineering/Agent_Engineering/Agent_Infrastructure/Agent_Deployment\|Agent_Deployment]] | Agent Runtime, Memory Bank, Gateway, Registry, Identity·인가(JIT, NIST NCCoE), Simulation |
| [[AI/Engineering/Agent_Engineering/Agent_Infrastructure/AgentOps\|AgentOps]] | AgentOps 방법론 3 Pillars, agentops.ai 플랫폼, 도구 비교 (LangSmith/Langfuse/Braintrust 등) |
| [[AI/Engineering/Agent_Engineering/Agent_Infrastructure/Eval_Driven_Development_and_Agent_Workbench\|Eval_Driven_Development_and_Agent_Workbench]] | 3단계 평가 레이어, Agent Workbench 7가지 표면 |
| [[AI/Engineering/Agent_Engineering/Agent_Infrastructure/Agent_Sandboxes\|Agent_Sandboxes]] | 격리 스펙트럼(container/gVisor/microVM), E2B·Kubernetes agent-sandbox, egress 통제, 자격 증명 주입 proxy |
| [[AI/Engineering/Agent_Engineering/Agent_Infrastructure/Durable_Execution\|Durable_Execution]] | 실행 저널링·메모이제이션·zero-resource 대기, Temporal·Restate·DBOS·Inngest |

## 관련 개념
[[AI/Engineering/Agent_Engineering/Agent_Engineering|Agent Engineering]] · [[AI/Engineering/Agent_Engineering/Agent_Techniques/Agent_Techniques|Agent Techniques]] · [[AI/Engineering/Harness_Engineering/Harness_Evaluation/Observability_and_Tracing|Observability_and_Tracing]]
