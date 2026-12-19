---
order: 0
nav_order: 80
---

# Loop Engineering

## Overview

**Loop Engineering** is the practice of designing **cycles that keep improving** an AI system after it has been deployed. Under the principle that "deployment is not the end but the beginning", it builds feedback loops that turn production signals back into improvements of data, prompts, and the harness.

```mermaid
flowchart TD
    A["Production operation<br/>(Operations)"] -->|Observability| B["Data collection and quality evaluation"]
    B -->|"Data Flywheel"| C["Accumulated high-quality data<br/>real + synthetic"]
    C -->|Continuous Optimization| D["Prompt, model, harness candidates"]
    D -->|"held-out evaluation · deployment gate"| A
```

Deployment, serving, and cost infrastructure belongs to [[en/AI/Engineering/Operations_Engineering/Operations_Engineering|Operations Engineering]]; candidates produced by this loop reach production through that deployment path.

## Terminology Note: Two Meanings of "Loop"

"Loop" refers to two different things.

| Kind                     | Meaning                                                                | Cadence          | Covered in                                                                                                                                                                 |
| ------------------------ | ---------------------------------------------------------------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Agent execution loop** | Within one task, the model repeats reasoning → tool call → observation | Seconds to hours | [[en/AI/Engineering/Agent_Engineering/Agent_Techniques/ReAct_Pattern\|ReAct Pattern]] · [[en/AI/Engineering/Harness_Engineering/Harness_Engineering\|Harness Engineering]] |
| **Improvement loop**     | Results from many tasks are gathered to change the system itself       | Days to weeks    | This chapter                                                                                                                                                               |

Industry writing also uses "loop engineering" for the execution loop, so tell them apart by context. Here it means the improvement loop.

## Documents

| Document                                                                                    | Contents                                                                                                          |
| ------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Loop_Engineering/Data_Flywheel\|Data Flywheel]]                         | Self-reinforcing data cycle, Self-Evolving Flywheel, RLVR + synthetic data                                        |
| [[en/AI/Engineering/Loop_Engineering/Continuous_Optimization\|Continuous Optimization]]     | Operating loop of failure collection, held-out evaluation, A/B, deployment, rollback                              |
| [[en/AI/Engineering/Loop_Engineering/Self_Evolving_Harnesses\|Self-Evolving Harnesses]]     | Harness evolution loops with frozen weights — AHE, HarnessEvolve, RRSI, MOSS, overfitting and held-out validation |
| [[en/AI/Engineering/Loop_Engineering/Loop_Networks_and_Anchors\|Loop Networks and Anchors]] | Networks of improvement loops — Work Graph vs Improvement Graph, structural failure modes, Anchor                 |

The autonomous watcher pattern that takes cost as the target metric of an improvement loop is in [[en/AI/Engineering/Operations_Engineering/Cost_Engineering/Cost_Engineering|Cost Engineering]].

## What Goes Wrong Without a Loop

```
Static AI system:
  After 1 month  — user complaints rise (reason unknown)
  After 2 months — competitors' models get better
  After 3 months — the system falls behind

With Loop Engineering:
  After 1 month  — failure patterns detected automatically → prompts improved
  After 2 months — fine-tuning on accumulated data
  After 3 months — faster improvement than competitors
```

## Role in AI Engineering

Loop Engineering is **the top layer that gives AI systems the ability to evolve**. When a data flywheel turns, a network effect appears in which a larger user base improves faster. This becomes a key moat in competition between AI startups and large platforms.

## Related Concepts

[[en/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing|Observability & Tracing]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]] · [[en/AI/Engineering/Model_Engineering/Reasoning_and_RL/RL_Environments|RL Environments]]
