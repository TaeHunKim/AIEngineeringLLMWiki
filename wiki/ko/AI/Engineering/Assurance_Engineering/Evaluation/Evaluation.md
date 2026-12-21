---
order: 0
aliases:
  - ai/engineering/harness_engineering/harness_evaluation/harness_evaluation
  - ai/engineering/assurance_engineering/evaluation
---

# Evaluation (평가·관찰)

## 개요

**Evaluation**은 AI 시스템의 품질을 측정하고 운영 중 동작을 관찰하는 계층이다. 표준 테스트셋으로 능력을 비교하는 benchmarking, LLM이나 에이전트를 평가자로 쓰는 자동 평가, 사람의 판단을 기준으로 삼는 human evaluation이 오프라인 평가를 이루고, observability와 tracing은 프로덕션에서 같은 질문을 실시간으로 던지는 온라인 평가 역할을 한다. 자동 평가는 빠르고 저렴하지만 편향이 있으므로, 사람 평가로 주기적으로 보정하는 구조가 일반적이다.

## 하위 문서

| 문서                                                                                                                              | 내용                                                     |
| --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge\|LLM_as_a_Judge]]                                             | 자동 품질 평가 — MT-Bench, RAGAS, G-Eval, Prometheus     |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Agent_as_a_Judge\|Agent_as_a_Judge]]                                         | 에이전트 실행 궤적 평가, Critic Agent, Agent Simulation  |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking\|Benchmarking]]                                                 | MMLU/HumanEval/SWE-bench, pass@k                         |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development\|Eval_Driven_Development]]                           | 개발 루프 안의 eval 작성, 3단계 평가 레이어, 머지 게이트 |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Validity_and_Benchmark_Auditing\|Eval Validity and Benchmark Auditing]] | 타당성, 오염, 포화와 태스크 감사                         |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Human_Evaluation\|Human_Evaluation]]                                         | Preference Annotation, IAA, Chatbot Arena                |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing\|Observability_and_Tracing]]                       | LangSmith/Langfuse/Arize Phoenix                         |

## 관련 개념

[[ko/AI/Engineering/Assurance_Engineering/Assurance_Engineering|Assurance Engineering]] · [[ko/AI/Engineering/Assurance_Engineering/Safety/Safety|Safety]] · [[ko/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_and_Governance|Alignment and Governance]]
