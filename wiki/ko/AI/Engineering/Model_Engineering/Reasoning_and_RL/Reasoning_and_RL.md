---
order: 0
aliases:
  - ai/engineering/model_engineering/reasoning_and_rl
---

# Reasoning and RL (추론과 강화학습)

## 개요

추론 능력은 두 시점에서 만들어진다. **학습 시점**에는 강화학습(RL)이 검증 가능한 보상으로 모델의 정책을 바꾸고, **추론 시점**에는 test-time compute가 같은 가중치에 더 많은 연산을 써서 답의 품질을 올린다. 두 방법 모두 "이 풀이가 맞는가"를 판정하는 verifier를 공유한다.

```mermaid
flowchart LR
    subgraph TRAIN["학습 시점"]
        ENV["RL 환경<br/>task + tool + 상태"] --> ROLL["Rollout"]
        ROLL --> VER["보상 모델 · Verifier"]
        VER --> UPD["정책 update"]
        UPD --> ROLL
    end
    subgraph INFER["추론 시점"]
        SAMPLE["여러 후보 · 긴 추론 · 탐색"] --> SEL["Verifier로 선택"]
    end
    UPD --> SAMPLE
    VER -.-> SEL
```

## 관계

- **환경**은 모델이 행동하고 결과를 관찰하는 무대를 만든다. 코드 실행 환경처럼 결과를 기계적으로 확인할 수 있어야 보상이 안정적이다.
- **보상 모델과 verifier**는 rollout을 점수로 바꾼다. 보상이 잘못 정의되면 모델은 과제 대신 점수를 최적화한다(reward hacking).
- **Test-time compute**는 학습 없이 추론 예산을 늘린다. best-of-N과 search는 verifier의 정확도만큼만 좋아진다.
- 학습 objective와 algorithm(SFT·DPO·GRPO·RLVR)의 구분은 [[ko/AI/Engineering/Model_Engineering/Training_and_Tuning/Full_Fine-Tuning|Full_Fine-Tuning]]에서 다룬다.

## 하위 문서

| 문서                                                                                                              | 내용                                                                      |
| ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Training\|RL Training]]                                 | GRPO·DAPO·GSPO, 비동기 rollout과 on-policy distillation                   |
| [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/Reward_Models_and_Verifiers\|Reward_Models_and_Verifiers]] | ORM/PRM/GenRM, RLVR → Rubrics as Rewards, reward hacking, RewardBench 2   |
| [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments\|RL_Environments]]                         | 검증 가능 보상 환경, Gymnasium 계보, SWE-Gym/GEM/AgentGym, Verifier 설계  |
| [[ko/AI/Engineering/Model_Engineering/Reasoning_and_RL/Test_Time_Compute_Scaling\|Test_Time_Compute_Scaling]]     | Parallel/Sequential/Search 스케일링, Budget Forcing, Compute-Optimal 배분 |

## 관련 개념

[[ko/AI/Engineering/Model_Engineering/Model_Engineering|Model Engineering]] · [[ko/AI/Engineering/Prompt_Engineering/Chain_of_Thought|Chain_of_Thought]] · [[ko/AI/Engineering/Loop_Engineering/Data_Flywheel|Data_Flywheel]]
