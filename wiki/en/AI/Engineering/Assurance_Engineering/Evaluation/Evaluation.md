---
order: 0
aliases: ["en/ai/engineering/harness_engineering/harness_evaluation/harness_evaluation"]
---

# Evaluation & Observability

## Overview

**Evaluation** is a layer that measures the quality of AI systems and observes their behavior during operation. Offline evaluation consists of benchmarking, which compares capabilities using standard test sets, automated evaluation, which uses LLMs or agents as evaluators, and human evaluation, which is based on human judgment. Observability and tracing serve as online evaluation, where the same questions are posed in real-time in production. Since automated evaluation is fast and inexpensive but prone to bias, a structure that periodically corrects it with human evaluation is common.

## Sub-documents

| Document                                                                                                                          | Content                                                                         |
| --------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/LLM_as_a_Judge\|LLM_as_a_Judge]]                                             | Automated Quality Evaluation — MT-Bench, RAGAS, G-Eval, Prometheus              |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Agent_as_a_Judge\|Agent_as_a_Judge]]                                         | Agent Execution Trajectory Evaluation, Critic Agent, Agent Simulation           |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Benchmarking\|Benchmarking]]                                                 | MMLU/HumanEval/SWE-bench, pass@k                                                |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Driven_Development\|Eval-Driven Development]]                           | Writing evals inside the development loop, three evaluation layers, merge gates |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Eval_Validity_and_Benchmark_Auditing\|Eval Validity and Benchmark Auditing]] | Validity, contamination, saturation and task auditing                           |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Human_Evaluation\|Human_Evaluation]]                                         | Preference Annotation, IAA, Chatbot Arena                                       |
| [[en/AI/Engineering/Assurance_Engineering/Evaluation/Observability_and_Tracing\|Observability_and_Tracing]]                       | LangSmith/Langfuse/Arize Phoenix                                                |

## Related Concepts

[[en/AI/Engineering/Assurance_Engineering/Assurance_Engineering|Assurance Engineering]] · [[en/AI/Engineering/Assurance_Engineering/Safety/Safety|Safety]] · [[en/AI/Engineering/Assurance_Engineering/Alignment_and_Governance/Alignment_and_Governance|Alignment and Governance]]
