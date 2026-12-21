---
order: 0
nav_order: 70
aliases:
  - ai/engineering/operations_engineering
---

# Operations Engineering (운영 엔지니어링)

## 개요

**Operations Engineering**은 모델과 에이전트를 싸고 빠르고 안정적으로 돌리는 서빙·배포·운영·비용 인프라를 다룬다. 업계에서는 이 영역을 흔히 **LLMOps**라고 부르며, 에이전트를 대상으로 할 때는 **AgentOps**라는 말도 쓴다.

계보는 MLOps → LLMOps → AgentOps로 이어진다. Google의 [[ko/AI/sources/22365_14_Operationalizing_Generative_AI_on_Vertex_AI_v7_(1)|Vertex AI]] whitepaper는 생성형 AI에서 MLOps의 개발 단위가 모델 단독에서 **prompted model component**(모델 + 프롬프트)로 바뀌고, 평가·버전 관리의 대상이 프롬프트 template과 chain 정의까지 넓어진다고 설명하며 이를 LLMOps로 구분한다. 에이전트는 여기에 tool registry, trajectory 관찰, 승인 같은 대상을 더한다([[ko/AI/Engineering/Operations_Engineering/AgentOps|AgentOps]]). 이 챕터는 LLMOps의 운영 절차뿐 아니라 서빙 엔진, 하드웨어 위의 추론, FinOps까지 포함하므로 범위가 더 넓은 "Operations"라는 이름을 쓴다.

## 층위

```mermaid
flowchart BT
    ENG["서빙 엔진<br/>vLLM · SGLang · TensorRT-LLM"] --> ORCH["서빙 orchestration<br/>Dynamo · llm-d"]
    ORCH --> GW["Gateway · 배포 플랫폼<br/>라우팅 · rollout · 관찰"]
    GW --> COST["비용<br/>FinOps · 라우팅 · 캐시 감사"]
```

아래층은 GPU 한 대(또는 한 풀)에서 요청을 처리하고, orchestration은 prefill/decode 분리와 여러 replica의 배치를 맡는다. 그 위의 gateway와 배포 플랫폼이 애플리케이션의 요청을 받아 라우팅·배포·관찰을 담당하며, 비용은 모든 층의 결정이 합쳐진 결과다.

## 하위 문서

| 문서                                                                                                      | 내용                                                                          |
| --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| [[ko/AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering\|Serving_Engineering]] | 서빙 엔진 내부 최적화 — KV cache, speculative decoding, 분산 서빙, 온디바이스 |
| [[ko/AI/Engineering/Operations_Engineering/Agent_Deployment\|Agent_Deployment]]                           | Agent Runtime, Memory Bank, Gateway, Registry, Identity                       |
| [[ko/AI/Engineering/Operations_Engineering/Production_Operations\|Production_Operations]]                 | AI gateway, 배포 전략, A/B, SRE, FinOps                                       |
| [[ko/AI/Engineering/Operations_Engineering/AgentOps\|AgentOps]]                                           | 에이전트 운영 방법론과 도구                                                   |
| [[ko/AI/Engineering/Operations_Engineering/Runtime_Optimization\|Runtime_Optimization]]                   | API 호출 측 최적화 — 캐시, 라우팅, 배칭, 스트리밍                             |
| [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Cost_Engineering\|Cost_Engineering]]          | 비용 절감을 자율 판단·수행하는 워처 패턴                                      |

## 경계 정리

| 인접 영역                                                                                | 그쪽이 다루는 것                                           |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| [[ko/AI/Engineering/Harness_Engineering/Harness_Engineering\|Harness Engineering]]       | 요청 하나를 처리하는 agent 실행 로직 — tool, sandbox, 승인 |
| [[ko/AI/Engineering/Assurance_Engineering/Assurance_Engineering\|Assurance Engineering]] | 안전·평가·거버넌스. 계측 표준과 tracing 플랫폼 포함        |
| [[ko/AI/Engineering/Loop_Engineering/Loop_Engineering\|Loop Engineering]]                | 운영에서 모은 신호로 시스템을 개선하는 루프                |

## 관련 개념

[[ko/AI/Engineering/Model_Engineering/Architecture_and_Efficiency/Quantization|Quantization]] · [[ko/AI/Engineering/Context_Engineering/Prompt_Caching|Prompt Caching]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability_and_Tracing]]

## 출처

- [[ko/AI/sources/22365_14_Operationalizing_Generative_AI_on_Vertex_AI_v7_(1)|Vertex AI]] — Google, "Operationalizing Generative AI on Vertex AI using MLOps" (2025-02)
