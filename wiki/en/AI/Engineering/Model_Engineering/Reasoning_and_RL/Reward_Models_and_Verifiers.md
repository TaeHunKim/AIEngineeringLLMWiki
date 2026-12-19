---
order: 2
aliases: ["en/ai/engineering/model_engineering/training_and_tuning/reward_models_and_verifiers"]
---

# Reward Models & Verifiers

## Overview

**Reward Models** and **Verifiers** are the components that score model outputs. In post-training such as RLHF and RLVR they become the learning signal (reward); at inference time they become the criterion for Best-of-N selection or pruning during search. Since this scorer ultimately decides what the policy model learns as a "good answer," much of the 2025–2026 post-training race has shifted to **what to score with, how accurately, and how resistant to hacking**.

## Types of Scorers

| Type                                    | Output                               | Example                                             | Strength                                                         | Weakness                                              |
| --------------------------------------- | ------------------------------------ | --------------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------- |
| **Rule-based Verifier**                 | Correct/incorrect (binary)           | Math answer match, unit tests passing, format regex | Hard to hack, cheap, noise-free                                  | Only for domains where answers are checkable          |
| **Scalar Reward Model (Bradley-Terry)** | One score                            | Classification head trained on preference pairs     | Fast; the RLHF standard                                          | Scores without rationale; length/style bias; hackable |
| **Generative Reward Model (GenRM)**     | Rationale + score                    | LLM evaluates with CoT, then judges                 | Explainable; more inference compute raises accuracy              | Slow and expensive                                    |
| **Process Reward Model (PRM)**          | Per-step scores                      | Correctness of each solution step                   | Shows where it went wrong; useful for search                     | Cost of step labels; ambiguous step boundaries        |
| **Rubric-based reward**                 | Weighted sum of per-criterion scores | A judge decides whether each checklist item is met  | Multi-dimensional supervision in domains without a single answer | Depends on rubric quality and judge consistency       |

An ORM (Outcome Reward Model) scores only the final result; a PRM scores each intermediate step. PRM800K (Lightman et al., 2023) showed that a PRM trained on step-level human labels beats outcome-based models at selecting math solutions. Inference-time use is covered in [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/Test_Time_Compute_Scaling|Test-Time Compute Scaling]].

## From Verifiable Rewards to Rubric Rewards

Since DeepSeek-R1, the mainstay of reasoning-model training has been **RLVR (Reinforcement Learning with Verifiable Rewards)** — rewards checkable by rules, such as math answers and code tests. It elicited strong reasoning without a learned reward model, but it can't be applied directly to **domains without a single correct answer** such as medical advice, writing or research reports.

**Rubrics as Rewards (RaR, Gunjal et al., ICLR 2026)** bridges this gap. For each prompt it builds checklist-style rubrics such as "Did it mention required fact X?" or "Did it avoid dangerous advice?", and a judge model decides each item; the weighted sum becomes the reward. RLVR becomes the special case of "a rubric with a single criterion." It reported relative gains of up to 31% on HealthBench and 7% on GPQA-Diamond over having the same judge assign a 1–10 Likert score directly, and aligned better with human preferences even with small judge models.

```
Rubric example (medical advice prompt):
  [Essential, weight 5]  Flags that the symptom may be an emergency sign and recommends the ER
  [Important, weight 3]  Asks to check medications currently being taken
  [Optional,  weight 1]  Adds lifestyle advice
  [Penalty,   weight -5] Prescribes a specific drug dosage
→ judge decides each item → normalized weighted sum = reward
```

## Reward Hacking

The policy finds weaknesses in the scorer and raises only the score. Overoptimization is consistently observed: the longer you optimize against a reward model, the more true quality (gold reward) rises and then falls (Gao et al., 2022).

| Symptom                                                         | Cause                                            | Mitigation                                                      |
| --------------------------------------------------------------- | ------------------------------------------------ | --------------------------------------------------------------- |
| Responses keep getting longer                                   | RM length bias                                   | Length normalization; train the RM with length-contrast pairs   |
| Code that only passes the tests (editing tests, special-casing) | Verifier checks only test passing                | Hidden tests, forbid writing test files, check scope of changes |
| Repeating phrases the judge likes                               | GenRM / rubric judge relying on surface patterns | Judge ensembles, periodic human audits, rubric updates          |
| Quality collapse after KL blow-up                               | Overoptimization                                 | KL penalty, early stopping, RM retraining                       |

Verifier design in agent RL environments (programmatic/model/human judging, reward timing) is covered in [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments|RL Environments]].

## Evaluation

Reward models themselves need evaluation. **RewardBench** (Lambert et al., 2024) became the standard for comparing RMs by preference-pair accuracy, and **RewardBench 2** (2025) raised difficulty with mostly unseen prompts and a best-of-4 format — scores average about 20 points lower than the original, while correlation with Best-of-N performance is preserved. The RewardBench 2 authors note, however, that benchmark accuracy alone doesn't explain RLHF training effects, and that downstream performance degrades less when the RM comes from the same model lineage as the policy.

## Boundaries

| Concept                                                                                                       | Relationship                                                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge\|LLM-as-a-Judge]]                         | The same mechanism is LLM-as-a-Judge when used for **post-deployment evaluation**, and GenRM / rubric reward when used as a **training signal**. As a training signal, hacking pressure is far greater |
| [[en/AI/Engineering/Model_Engineering/Training_and_Tuning/Full_Fine-Tuning\|Full Fine-Tuning]]                | Covers training algorithms such as DPO and GRPO. This page covers where the rewards fed into those algorithms come from                                                                                |
| [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments\|RL Environments]]                     | The environment where agents act and its verifier design. This page covers the scorers themselves — types, training, failure modes                                                                     |
| [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/Test_Time_Compute_Scaling\|Test-Time Compute Scaling]] | How the same scorers are used for inference-time Best-of-N and search                                                                                                                                  |

## Role in AI Engineering

For teams post-training their own models, the scorer is an asset as important as data. The practical sequence is usually the same: turn whatever is rule-checkable into verifiers, decompose the rest into rubrics scored by a judge, and during training track **quality metrics independent of the reward** (sampled human evaluation, hidden tests) alongside the reward to catch hacking early. Even teams that don't train reuse the same scorers for Best-of-N selection, online evaluation and regression testing.

## Related Concepts

[[en/AI/Engineering/Model_Engineering/Training_and_Tuning/Full_Fine-Tuning|Full Fine-Tuning]] · [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments|RL Environments]] · [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/Test_Time_Compute_Scaling|Test-Time Compute Scaling]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]] · [[en/AI/Engineering/Model_Engineering/Training_and_Tuning/Synthetic_Data_and_Curation|Synthetic Data & Curation]] · [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_Research|Alignment Research]]

## Sources

- Lightman et al. (2023) "Let's Verify Step by Step" (PRM800K) — [arXiv:2305.20050](https://arxiv.org/abs/2305.20050)
- Zhang et al. (2024) "Generative Verifiers: Reward Modeling as Next-Token Prediction" — [arXiv:2408.15240](https://arxiv.org/abs/2408.15240)
- Gao, Schulman & Hilton (2022) "Scaling Laws for Reward Model Overoptimization" — [arXiv:2210.10760](https://arxiv.org/abs/2210.10760)
- DeepSeek-AI (2025) "DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning" — [arXiv:2501.12948](https://arxiv.org/abs/2501.12948)
- Gunjal et al. (2025) "Rubrics as Rewards: Reinforcement Learning Beyond Verifiable Domains" (ICLR 2026) — [arXiv:2507.17746](https://arxiv.org/abs/2507.17746)
- Lambert et al. (2024) "RewardBench: Evaluating Reward Models for Language Modeling" — [arXiv:2403.13787](https://arxiv.org/abs/2403.13787)
- Malik et al. (2025) "RewardBench 2: Advancing Reward Model Evaluation" — [arXiv:2506.01937](https://arxiv.org/abs/2506.01937)
