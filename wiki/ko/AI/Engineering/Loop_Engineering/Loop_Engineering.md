---
order: 0
nav_order: 80
aliases:
  - ai/engineering/loop_engineering
---

# Loop Engineering (루프 엔지니어링)

## 개요

**Loop Engineering**은 AI 시스템이 배포된 이후에도 **계속 개선되는 사이클**을 설계하는 기술이다. "배포로 끝이 아니라 배포가 시작이다"라는 원칙 아래, 프로덕션 신호를 데이터·프롬프트·harness 개선으로 되돌리는 피드백 루프를 구축한다.

```mermaid
flowchart TD
    A["프로덕션 운영<br/>(Operations)"] -->|Observability| B["데이터 수집 & 품질 평가"]
    B -->|"Data Flywheel"| C["고품질 데이터 축적<br/>실제 + 합성"]
    C -->|Continuous Optimization| D["프롬프트·모델·harness 후보"]
    D -->|"held-out 평가 · 배포 gate"| A
```

배포·서빙·비용 인프라는 [[ko/AI/Engineering/Operations_Engineering/Operations_Engineering|Operations Engineering]]이 다루며, 이 루프가 만든 후보는 그 배포 경로를 거쳐 프로덕션에 반영된다.

## 용어 주석: 두 가지 "loop"

"loop"는 두 가지를 가리킨다.

| 구분                   | 의미                                                 | 주기    | 다루는 곳                                                                                                                                                                  |
| ---------------------- | ---------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **에이전트 실행 루프** | 한 작업 안에서 모델이 추론 → tool 호출 → 관찰을 반복 | 초~시간 | [[ko/AI/Engineering/Agent_Engineering/Agent_Techniques/ReAct_Pattern\|ReAct_Pattern]] · [[ko/AI/Engineering/Harness_Engineering/Harness_Engineering\|Harness Engineering]] |
| **개선 루프**          | 여러 작업의 결과를 모아 시스템 자체를 바꿈           | 일~주   | 이 챕터                                                                                                                                                                    |

업계 글에서 "loop engineering"은 실행 루프를 가리키기도 하므로 문맥으로 구분해야 한다. 여기서는 개선 루프를 뜻한다.

## 하위 문서

| 문서                                                                                        | 내용                                                                                  |
| ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| [[ko/AI/Engineering/Loop_Engineering/Data_Flywheel\|Data_Flywheel]]                         | 자기 강화 데이터 사이클, Self-Evolving Flywheel, RLVR + 합성 데이터                   |
| [[ko/AI/Engineering/Loop_Engineering/Continuous_Optimization\|Continuous_Optimization]]     | 실패 수집·held-out 평가·A/B·배포·rollback 운영 루프                                   |
| [[ko/AI/Engineering/Loop_Engineering/Self_Evolving_Harnesses\|Self_Evolving_Harnesses]]     | 가중치 고정 harness 진화 루프 — AHE, HarnessEvolve, RRSI, MOSS, 과적합·held-out 검증  |
| [[ko/AI/Engineering/Loop_Engineering/Loop_Networks_and_Anchors\|Loop_Networks_and_Anchors]] | 여러 개선 루프의 네트워크 — Work Graph vs Improvement Graph, 구조적 실패 모드, Anchor |

개선 루프의 목표 지표를 비용으로 둔 자율 워처 패턴은 [[ko/AI/Engineering/Operations_Engineering/Cost_Engineering/Cost_Engineering|Cost_Engineering]]에 있다.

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

[[ko/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Assurance_Engineering/Observability_and_Tracing]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|Assurance_Engineering/LLM_as_a_Judge]] · [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments|Model_Engineering/RL_Environments]]
