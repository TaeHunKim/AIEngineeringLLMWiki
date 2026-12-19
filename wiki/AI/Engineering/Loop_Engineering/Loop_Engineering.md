---
order: 0
nav_order: 80
---

# Loop Engineering (루프 엔지니어링)

## 개요

**Loop Engineering**은 AI 시스템이 배포된 이후에도 **스스로 개선되는 사이클**을 설계하는 기술이다. "배포로 끝이 아니라 배포가 시작이다"라는 원칙 아래, 프로덕션 데이터를 다시 시스템 개선에 활용하는 피드백 루프를 구축한다.

```mermaid
flowchart TD
    A[프로덕션 운영] -->|Observability| B["데이터 수집 & 품질 평가"]
    B -->|"Data Flywheel / Self-Evolving Flywheel"| C["고품질 데이터 축적<br/>실제 + 합성"]
    C -->|Continuous Optimization| D["DSPy(SIMBA/GEPA) / RLVR<br/>Test-Time Compute"]
    D -->|"Runtime + Serving Optimization"| E["RouteLLM 라우팅 + Speculative Decoding 배포"]
    E --> A
```

## 하위 문서

| 문서 | 내용 |
|------|------|
| [[AI/Engineering/Loop_Engineering/Data_Flywheel\|Data_Flywheel]] | 자기 강화 데이터 사이클, Self-Evolving Flywheel, RLVR + 합성 데이터 |
| [[AI/Engineering/Loop_Engineering/Continuous_Optimization\|Continuous_Optimization]] | 실패 수집·held-out 평가·A/B·배포·rollback 운영 루프 |
| [[AI/Engineering/Operations_Engineering/Runtime_Optimization\|Runtime_Optimization]] | API 호출 측 최적화 — Semantic Cache, 모델 라우팅, 배칭, 스트리밍, 비용 제어 루프 |
| [[AI/Engineering/Operations_Engineering/Production_Operations\|Production_Operations]] | AI 게이트웨이, 배포 전략, A/B 테스트, SRE/카오스 엔지니어링, FinOps |
| [[AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments\|RL_Environments]] | RLVR 훈련을 위한 검증 가능한 보상 환경 — Gymnasium 계보, SWE-Gym/GEM/AgentGym, Verifier, 보상 설계 |
| [[AI/Engineering/Loop_Engineering/Self_Evolving_Harnesses\|Self_Evolving_Harnesses]] | 가중치 고정 harness 진화 루프 — AHE, HarnessEvolve, RRSI, MOSS, 과적합·held-out 검증 |
| [[AI/Engineering/Operations_Engineering/Cost_Engineering/Cost_Engineering\|Cost_Engineering]] | 비용 절감을 자율 판단·수행하는 워처 에이전트(Agentic FinOps) — 모델 라우팅, 작업 스크립트화, 컨텍스트 사용량 감사 (Loop Engineering의 특수화) |
| &nbsp;&nbsp;└ [[AI/Engineering/Operations_Engineering/Cost_Engineering/Complexity_Aware_Model_Routing\|Complexity_Aware_Model_Routing]] | FrugalGPT cascade, RouteLLM, UCCI, Budget-Aware Agentic Routing |
| &nbsp;&nbsp;└ [[AI/Engineering/Operations_Engineering/Cost_Engineering/Deterministic_Task_Scriptification\|Deterministic_Task_Scriptification]] | Agentic Compilation, Tool-Making, LOOP Skill Engine |
| &nbsp;&nbsp;└ [[AI/Engineering/Operations_Engineering/Cost_Engineering/Context_Usage_Auditing\|Context_Usage_Auditing]] | 검색됐지만 안 쓰인 RAG 컨텍스트 감사, retrieval-K 자동 조정 |
| [[AI/Engineering/Operations_Engineering/Serving_Engineering/Serving_Engineering\|Serving_Engineering]] | 서빙 엔진 내부 최적화 (Runtime_Optimization의 인프라 층위) — PagedAttention/RadixAttention, Speculative Decoding, 분산 서빙 |
| &nbsp;&nbsp;└ [[AI/Engineering/Operations_Engineering/Serving_Engineering/Inference_Internals\|Inference_Internals]] | KV Cache, PagedAttention, Continuous Batching, Chunked Prefill, RadixAttention, FlashAttention |
| &nbsp;&nbsp;└ [[AI/Engineering/Operations_Engineering/Serving_Engineering/Speculative_Decoding\|Speculative_Decoding]] | Draft 모델 기반 가속 — EAGLE-3, Medusa, n-gram/Prompt Lookup |
| &nbsp;&nbsp;└ [[AI/Engineering/Operations_Engineering/Serving_Engineering/Distributed_Serving\|Distributed_Serving]] | Disaggregated Prefill/Decode, KV Cache Transfer, TP/PP/EP, 콜드 스타트 |
| &nbsp;&nbsp;└ [[AI/Engineering/Operations_Engineering/Serving_Engineering/Constrained_Decoding\|Constrained_Decoding]] | FSM/PDA 로짓 마스킹, Jump-Forward, XGrammar·Outlines·llguidance |
| &nbsp;&nbsp;└ [[AI/Engineering/Operations_Engineering/Serving_Engineering/On_Device_Inference\|On_Device_Inference]] | LiteRT-LM·Apple Foundation Models·llama.cpp/MLX, 온디바이스 에이전트, 클라우드-엣지 분할 |

## 루프 없이는 무엇이 문제인가

```
정적 AI 시스템:
  1개월 후 — 사용자 불만 증가 (이유 모름)
  2개월 후 — 경쟁사 모델이 더 좋아짐
  3개월 후 — 시스템이 시대에 뒤처짐

Loop Engineering이 있으면:
  1개월 후 — 실패 패턴 자동 감지 → 프롬프트 개선
  2개월 후 — 축적된 데이터로 파인튜닝
  3개월 후 — 경쟁사보다 더 빠른 개선 속도
```

## AI Engineering에서의 역할

Loop Engineering은 **AI 시스템에 진화 능력을 부여하는 최상위 계층**이다. 데이터 플라이휠이 돌면 사용자 기반이 클수록 더 빠르게 개선되는 네트워크 효과가 발생한다. 이것이 AI 스타트업과 대형 플랫폼의 경쟁에서 핵심 해자(moat)가 된다.

## 관련 개념
[[AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Assurance_Engineering/Observability_and_Tracing]] · [[AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|Assurance_Engineering/LLM_as_a_Judge]] · [[AI/Engineering/Model_Engineering/Training_and_Tuning/PEFT_LoRA_QLoRA|Model_Engineering/PEFT_LoRA_QLoRA]] · [[AI/Engineering/Graph_Engineering/Graph_Engineering|Graph Engineering (여러 loop의 네트워크로 확장)]]
