---
order: 0
nav_order: 60
aliases:
  - ai/engineering/assurance_engineering
---

# Assurance Engineering (보증 엔지니어링)

## 개요

**Assurance Engineering**은 AI 시스템을 **믿어도 되는지를 근거로 보이는** 기술이다. 유해하거나 근거 없는 동작을 막고(Safety), 품질과 실제 동작을 측정·관찰하며(Evaluation), 모델 수준의 위험을 연구하고 제도로 관리한다(Alignment·Governance). 시스템은 이 계층 없이도 동작하지만, 신뢰할 수 있는지는 알 수 없다.

```
Assurance = Safety (방어) + Evaluation & Observability (측정·관찰) + Alignment & Governance (정렬·제도)
```

## 하위 문서

하위 문서는 세 갈래로 나뉜다. **안전**은 유해하거나 근거 없는 출력을 막는 방어 계층이고, **평가·관찰**은 품질을 측정하고 프로덕션 동작을 추적하는 계층이며, **정렬·거버넌스**는 모델 수준의 위험을 연구하고 제도로 관리하는 영역이다.

### 안전

| 문서                                                                                                        | 내용                                                                          |
| ----------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| [[ko/AI/Engineering/Assurance_Engineering/Safety/Safety\|Safety]]                                           | 카테고리 개요                                                                 |
| [[ko/AI/Engineering/Assurance_Engineering/Safety/Guardrail_Engineering\|Guardrail_Engineering]]             | NeMo Guardrails, Guardrails AI, LlamaGuard                                    |
| [[ko/AI/Engineering/Assurance_Engineering/Safety/Prompt_Injection_Defense\|Prompt_Injection_Defense]]       | Lethal Trifecta, Rule of Two, CaMeL, Dual-LLM, Spotlighting                   |
| [[ko/AI/Engineering/Assurance_Engineering/Safety/Red_Teaming\|Red_Teaming]]                                 | HarmBench, PAIR, Jailbreaking 탐지, OWASP LLM Top 10, Garak/PyRIT             |
| [[ko/AI/Engineering/Assurance_Engineering/Safety/Hallucination_and_Grounding\|Hallucination_and_Grounding]] | 환각 탐지·근거 검증, Semantic Entropy, claim 단위 groundedness, 프로덕션 스택 |

### 평가·관찰

| 문서                                                                                                        | 내용                                                     |
| ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Evaluation\|Evaluation]]                               | 카테고리 개요                                            |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge\|LLM_as_a_Judge]]                       | 자동 품질 평가 — MT-Bench, RAGAS, G-Eval, Prometheus     |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Agent_as_a_Judge\|Agent_as_a_Judge]]                   | 에이전트 실행 궤적 평가, Critic Agent, Agent Simulation  |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking\|Benchmarking]]                           | MMLU/HumanEval/SWE-bench, pass@k                         |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development\|Eval_Driven_Development]]     | 개발 루프 안의 eval 작성, 3단계 평가 레이어, 머지 게이트 |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Human_Evaluation\|Human_Evaluation]]                   | Preference Annotation, IAA, Chatbot Arena                |
| [[ko/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing\|Observability_and_Tracing]] | LangSmith/Langfuse/Arize Phoenix                         |

### 정렬·거버넌스

| 문서                                                                                                                            | 내용                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [[ko/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_and_Governance\|Alignment_and_Governance]]         | 카테고리 개요                                                                      |
| [[ko/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_Research\|Alignment_Research]]                     | Reward Hacking, Sleeper Agents, Agentic Misalignment, Alignment Faking, AI Control |
| [[ko/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Mechanistic_Interpretability\|Mechanistic_Interpretability]] | Sparse Autoencoders, Circuit Tracing, 모델 내부 회로 분석                          |
| [[ko/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/AI_Governance_and_Compliance\|AI_Governance_and_Compliance]] | RSP/Preparedness/FSF, NIST AI RMF, ISO 42001, EU AI Act, 모델 카드                 |

## 용어 주석

**"harness"와의 관계.** 2025년까지는 안전·평가 장치를 묶어 "harness"라고 부르는 용법이 있었다(평가 실행 도구를 evaluation harness라고 부르는 것이 대표적이다). 2025년 11월 무렵부터 업계에서 "agent harness"는 모델을 감싸는 실행 스캐폴드를 뜻하는 말로 굳었고, 그 의미의 설계는 [[ko/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]]이 다룬다. 외부 자료에서 "harness"를 만나면 실행 스캐폴드인지 평가 도구인지 문맥으로 구분해야 한다.

**인접 용어.**

- **Trustworthy AI**: NIST AI RMF 1.0은 신뢰할 수 있는 AI의 특성으로 valid and reliable, safe, secure and resilient, accountable and transparent, explainable and interpretable, privacy-enhanced, fair with harmful bias managed를 든다. 시스템이 갖춰야 할 **속성**을 가리키는 말이다.
- **AI Assurance**: 영국 과학혁신기술부(DSIT)의 "Introduction to AI assurance"(2024-02)는 assurance를 시스템·프로세스 등에 대해 측정·평가하고 알리는 과정으로, AI assurance를 AI 시스템의 trustworthiness를 측정·평가·전달하는 활동으로 설명한다. 속성을 **확인하고 보여 주는 활동**을 가리킨다.

## 평가 계층 구조

```mermaid
flowchart TD
    subgraph auto["자동화 (빠름, 저비용)"]
        A1["LLM-as-a-Judge<br/>수천 건/분"]
        A2["Benchmarking<br/>표준 테스트셋"]
        A3["Observability<br/>실시간 프로덕션"]
    end
    subgraph manual["수동화 (느림, 고비용)"]
        M1["Human Evaluation<br/>전문가 평가"]
        M2["Red Teaming<br/>적대적 테스트"]
    end
    auto --> manual
```

## Assurance 없는 배포의 위험

```
가드레일 없음 → 유해 출력이 사용자에게 전달
평가 없음    → 모델 업데이트 후 품질 회귀 감지 못함
관찰 없음    → "왜 사용자가 떠났나?" 알 수 없음
Red Team 없음 → 악의적 사용자가 시스템 오용
```

## AI Engineering에서의 역할

Assurance Engineering은 **AI 시스템을 실험에서 프로덕션으로 전환하는 관문**이다. 규제 산업(금융, 의료, 법률)에서는 이 계층이 컴플라이언스 요건의 핵심이며, B2C 서비스에서는 브랜드 신뢰의 기반이다.

## 관련 개념

[[ko/AI/Engineering/Harness_Engineering/Harness_Engineering|Harness Engineering]] · [[ko/AI/Engineering/Agent_Engineering/Agent_Engineering|Agent Engineering]] · [[ko/AI/Engineering/Loop_Engineering/Data_Flywheel|Loop_Engineering/Data_Flywheel]]

## 출처

- NIST "AI Risk Management Framework — AI Risks and Trustworthiness" — [airc.nist.gov](https://airc.nist.gov/airmf-resources/airmf/3-sec-characteristics/)
- UK DSIT "Introduction to AI assurance" (2024-02-12) — [gov.uk](https://www.gov.uk/government/publications/introduction-to-ai-assurance/introduction-to-ai-assurance)
- Anthropic "Effective harnesses for long-running agents" (2025-11-26) — [anthropic.com](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
