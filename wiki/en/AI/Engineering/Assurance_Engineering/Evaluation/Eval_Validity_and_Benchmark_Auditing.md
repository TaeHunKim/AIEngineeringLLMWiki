---
order: 7
---

# Eval Validity and Benchmark Auditing

## Overview

Evaluation **validity** concerns whether a score actually measures the intended capability and supports the decision at hand. A high score or reproducible execution alone does not guarantee validity. Examine the relationship between the measurement objective, tasks, scoring criteria and operating environment.

## Common Failure Modes

| Problem              | Signals                                                                       | Response                                                                   |
| -------------------- | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Contamination        | Evaluation problems or answers were exposed in training or tuning             | Track data provenance; use private evaluation and separate probes          |
| Saturation           | Scores cluster near the ceiling, making model differences hard to distinguish | Combine evaluations of different difficulty and scope                      |
| Broken task          | Tests reject correct implementations or pass incomplete answers               | Independently review specification, reference answer and tests             |
| Environment mismatch | Results depend on tool versions, permissions or time limits                   | Pin the environment and harness version; reproduce and analyze sensitivity |
| Scoring bias         | A judge favors length, format or model family                                 | Cross-check against human evaluation and audit errors                      |

## SWE-bench Audit Cases

OpenAI's 2026 audit selected **138 tasks** from SWE-bench Verified that models frequently failed, and reported test or specification issues in 59.4% of them. This fraction is not a random-sample estimate for the entire set of 500. The audit also reported evidence of training-data exposure.

In a subsequent audit of the SWE-bench Pro public split, OpenAI combined automated filtering, agent investigations and independent review by multiple developers, estimating that roughly 30% of all tasks were broken. OpenAI withdrew its earlier recommendation to adopt Pro. Both figures are OpenAI's own analysis and should be interpreted with the sampling and methods.

## Audit Procedure

1. Define the evaluation purpose and intended operating environment; record data provenance and versions of the model, harness and tools.
2. Sample successful and failed traces to examine agreement between specification, environment, tests and reference answers.
3. Use agents to flag suspicious cases, but follow up with independent expert review and resolution of disagreements.
4. Report contamination risk, score uncertainty, failure categories and exclusion criteria, and retain a change history.
5. Protect security and privacy in production data while periodically refreshing evaluation for distribution shifts and new failures. Manage public and private sets because repeated use can contaminate new tasks too.

## Boundaries

| Adjacent area                                                                                           | Distinction                                                             |
| ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking\|Benchmarking]]                       | Compares what public benchmarks measure.                                |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development\|Eval-Driven Development]] | Covers evaluation loops that detect regressions in development changes. |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Human_Evaluation\|Human Evaluation]]               | Covers rater selection, agreement and human judgment.                   |
| [[en/AI/Engineering/Loop_Engineering/Continuous_Optimization\|Continuous Optimization]]                 | Connects post-deployment signals to improvement.                        |

## Related Concepts

[[en/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge|LLM-as-a-Judge]] · [[en/AI/Engineering/Assurance_Engineering/Evaluation/Agent_as_a_Judge|Agent-as-a-Judge]]

## Sources

- OpenAI, "Why SWE-bench Verified no longer measures frontier coding capabilities" (2026-02-23) — [openai.com](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/)
- OpenAI, "Separating signal from noise in coding evaluations" (2026-07-08) — [openai.com](https://openai.com/index/separating-signal-from-noise-coding-evaluations/)
