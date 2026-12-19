---
order: 0
---

# Reasoning and RL

## Overview

Reasoning ability is built at two points in time. At **training time**, reinforcement learning (RL) changes the model's policy using verifiable rewards; at **inference time**, test-time compute spends more computation on the same weights to raise answer quality. Both share a verifier that judges whether a solution is correct.

```mermaid
flowchart LR
    subgraph TRAIN["Training time"]
        ENV["RL environment<br/>task + tools + state"] --> ROLL["Rollout"]
        ROLL --> VER["Reward model · Verifier"]
        VER --> UPD["Policy update"]
        UPD --> ROLL
    end
    subgraph INFER["Inference time"]
        SAMPLE["Multiple candidates · long reasoning · search"] --> SEL["Select with verifier"]
    end
    UPD --> SAMPLE
    VER -.-> SEL
```

## Relationships

- An **environment** provides the stage on which the model acts and observes results. Rewards are stable when results can be checked mechanically, as in a code execution environment.
- **Reward models and verifiers** turn rollouts into scores. If the reward is mis-specified, the model optimizes the score instead of the task (reward hacking).
- **Test-time compute** raises the inference budget without training. Best-of-N and search improve only as far as the verifier is accurate.
- The distinction between training objectives and algorithms (SFT, DPO, GRPO, RLVR) is covered in [[en/AI/Engineering/Model_Engineering/Training_and_Tuning/Full_Fine-Tuning|Full Fine-Tuning]].

## Documents

| Document                                                                                                        | Contents                                                                                 |
| --------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Training\|RL Training]]                               | GRPO, DAPO, GSPO, asynchronous rollouts and on-policy distillation                       |
| [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/Reward_Models_and_Verifiers\|Reward Models & Verifiers]] | ORM/PRM/GenRM, RLVR → Rubrics as Rewards, reward hacking, RewardBench 2                  |
| [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments\|RL Environments]]                       | Verifiable reward environments, Gymnasium lineage, SWE-Gym/GEM/AgentGym, verifier design |
| [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/Test_Time_Compute_Scaling\|Test-Time Compute Scaling]]   | Parallel/Sequential/Search scaling, Budget Forcing, compute-optimal allocation           |

## Related Concepts

[[en/AI/Engineering/Model_Engineering/Model_Engineering|Model Engineering]] · [[en/AI/Engineering/Prompt_Engineering/Chain_of_Thought|Chain of Thought]] · [[en/AI/Engineering/Loop_Engineering/Data_Flywheel|Data Flywheel]]
