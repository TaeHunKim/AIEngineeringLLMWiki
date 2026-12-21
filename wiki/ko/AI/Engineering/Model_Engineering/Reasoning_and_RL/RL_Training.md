---
order: 1
aliases:
  - ai/engineering/model_engineering/reasoning_and_rl/rl_training
---

# RL Training for Language Models

## 개요

언어 모델의 reinforcement learning은 모델이 생성한 **rollout**을 reward로 평가하고 정책을 업데이트한다. RLVR은 정답 검증기나 실행 테스트를 reward로 쓰는 설정이며, GRPO 같은 policy optimization 알고리즘과는 서로 다른 축이다. 학습 가능한 파라미터 범위도 전체 모델 또는 adapter로 별도로 결정한다.

## Rollout과 보상

```mermaid
flowchart LR
    P["Prompt · 환경"] --> R["정책으로 rollout 생성"]
    R --> V["Verifier 또는 reward model"]
    V --> U["Policy update"]
    U --> R
```

도구 사용 agent의 rollout에는 행동뿐 아니라 환경의 관찰과 종료 조건이 포함된다. 보상이 태스크 목표를 잘 대변하는지, 테스트를 속이는 reward hacking이 가능한지 별도로 평가해야 한다.

## GRPO, DAPO, GSPO

| 방법 | 핵심 아이디어                                                                                  | 주의점                                                                    |
| ---- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| GRPO | 같은 prompt의 여러 응답에 대한 reward를 비교해 advantage를 추정하고 별도 value model을 없앤다. | 그룹의 다양성과 reward 신뢰도가 중요하다.                                 |
| DAPO | clip 범위를 분리하고 동적 샘플링, token-level loss, 긴 출력에 대한 보상 조정을 사용한다.       | 기법 조합과 학습 설정에 따라 결과가 달라진다.                             |
| GSPO | sequence likelihood에 기반한 importance ratio와 sequence-level clipping을 사용한다.            | 연구진은 MoE 학습의 안정성 개선을 보고했으나 일반적인 성능 보장은 아니다. |

## 비동기 Rollout과 정책 Staleness

생성과 학습을 동기화하면 가장 긴 rollout이 끝날 때까지 학습이 기다릴 수 있다. AReaL은 생성 worker와 학습 worker를 분리해 병렬로 진행한다. 이때 오래된 정책에서 수집된 데이터와 현재 정책의 차이인 **staleness**를 추적하고, 작업량 균형과 정책 보정으로 학습 불안정을 관리한다. 성능은 모델·하드웨어·워크로드에 따라 측정한다.

## On-Policy Distillation

On-policy distillation은 student가 생성한 rollout에 teacher의 학습 신호를 제공한다. MOPD는 여러 도메인에 특화된 RL teacher를 각각 만든 후 student 자신의 rollout에서 이들의 능력을 통합한다. 연구진은 특정 모델과 평가에서 성능을 보고했으며, 모든 도메인에서 성능 손실이 없음을 뜻하지는 않는다.

## 경계 정리

| 인접 영역                                                                                                         | 구분                                                     |
| ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| [[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Full_Fine-Tuning\|Full Fine-Tuning]]                    | 학습 가능한 파라미터 범위와 objective의 차이를 다룬다.   |
| [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/Reward_Models_and_Verifiers\|Reward Models and Verifiers]] | 학습 신호와 검증기의 설계를 다룬다.                      |
| [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments\|RL Environments]]                         | agent가 행동하고 피드백을 받는 환경을 다룬다.            |
| [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/Test_Time_Compute_Scaling\|Test-Time Compute Scaling]]     | 모델 가중치를 업데이트하지 않는 추론 시점 연산을 다룬다. |

## 관련 개념

[[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Model_Distillation|Model Distillation]] · [[ko/AI/Engineering/Loop_Engineering/Data_Flywheel|Data Flywheel]]

## 출처

- Shao et al. (2024), "DeepSeekMath" — [arXiv:2402.03300](https://arxiv.org/abs/2402.03300)
- Yu et al. (2025), "DAPO" — [arXiv:2503.14476](https://arxiv.org/abs/2503.14476)
- Zheng et al. (2025), "Group Sequence Policy Optimization" — [arXiv:2507.18071](https://arxiv.org/abs/2507.18071)
- Fu et al. (2025), "AReaL" — [arXiv:2505.24298](https://arxiv.org/abs/2505.24298)
- Ma et al. (2026), "MOPD" — [arXiv:2606.30406](https://arxiv.org/abs/2606.30406)
