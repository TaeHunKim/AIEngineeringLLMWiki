---
order: 7
aliases:
  - ai/engineering/assurance_engineering/evaluation/eval_validity_and_benchmark_auditing
---

# Eval Validity and Benchmark Auditing

## 개요

평가의 **타당성(validity)**은 점수가 의도한 능력을 실제로 측정하고 해당 결정에 적합한지에 관한 문제다. 높은 점수나 반복 가능한 실행만으로 타당성이 보장되지는 않는다. 측정 대상, 태스크와 채점 기준, 운영 환경 간의 관계를 함께 살펴야 한다.

## 대표적인 실패 원인

| 문제          | 관찰할 신호                                            | 대응                                          |
| ------------- | ------------------------------------------------------ | --------------------------------------------- |
| Contamination | 학습 또는 튜닝에 평가 문제·정답이 노출                 | 데이터 출처 추적, 비공개 평가와 별도 probe    |
| Saturation    | 점수가 상한에 몰려 모델 간 차이를 구분하기 어려움      | 난이도·범위가 다른 평가를 병행                |
| Broken task   | 정답 구현을 거부하거나 불완전한 답을 통과시키는 테스트 | 명세·참조 답안·테스트의 독립 검토             |
| 환경 불일치   | 도구 버전·권한·시간 제한에 따라 결과가 달라짐          | 환경과 harness 버전 고정, 재현 및 민감도 분석 |
| 채점 편향     | judge가 길이·형식·모델 계열에 치우침                   | 사람 평가와 교차 검증, 오류 사례 감사         |

## SWE-bench 감사 사례

OpenAI의 2026년 감사는 SWE-bench Verified에서 모델이 자주 실패한 **138개 문제**를 선별해 검토했고, 그 중 59.4%에 테스트 또는 명세 문제가 있다고 보고했다. 이 비율은 전체 500개에 대한 무작위 표본 추정치가 아니다. 학습 데이터 노출의 증거도 보고했다.

같은 해 SWE-bench Pro의 public split에 대한 후속 감사에서는 자동 필터와 agent 조사, 다수 개발자의 독립 검토를 결합해 전체 태스크의 약 30%가 broken이라고 추정했다. OpenAI는 앞서 제시한 Pro 채택 권고를 철회했다. 두 수치 모두 OpenAI 자체 분석이며 표본 선택과 방법론을 함께 해석해야 한다.

## 감사 절차

1. 평가 목적과 실제 사용 환경을 명시하고 데이터 출처·모델·harness·도구 버전을 기록한다.
2. 통과와 실패 trace를 표본 추출해 명세, 환경, 테스트와 참조 답안의 일치 여부를 검토한다.
3. agent를 이용해 의심 사례를 탐지하되 독립적인 전문가 검토와 이견 해결을 거친다.
4. 오염 가능성, 점수 불확실성, 실패 유형과 제외 기준을 공개하고 변경 이력을 남긴다.
5. 운영 데이터의 보안·개인정보를 보호하면서 분포 변화와 신규 실패를 반영해 평가를 정기적으로 갱신한다. 반복 사용으로 새 문제도 오염될 수 있으므로 공개·비공개 세트를 관리한다.

## 경계 정리

| 인접 영역                                                                                               | 구분                                             |
| ------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking\|Benchmarking]]                       | 어떤 공개 벤치마크가 무엇을 측정하는지 비교한다. |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development\|Eval-Driven Development]] | 개발 변경의 회귀를 탐지하는 평가 루프를 다룬다.  |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Human_Evaluation\|Human Evaluation]]               | 평가자 선정, 일치도와 사람의 판단을 다룬다.      |
| [[ko/AI/Engineering/Loop_Engineering/Continuous_Optimization\|Continuous Optimization]]                 | 배포 후 신호를 개선으로 연결한다.                |

## 관련 개념

[[ko/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]] · [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Agent_as_a_Judge|Agent-as-a-Judge]]

## 출처

- OpenAI, "Why SWE-bench Verified no longer measures frontier coding capabilities" (2026-02-23) — [openai.com](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/)
- OpenAI, "Separating signal from noise in coding evaluations" (2026-07-08) — [openai.com](https://openai.com/index/separating-signal-from-noise-coding-evaluations/)
